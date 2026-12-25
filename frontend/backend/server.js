require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const crypto = require("crypto");
const connectDB = require("./db");

// Models
const Agreement = require("./models/agreement");
const Client = require("./models/client");
const aiGenerateRoutes = require("./routes/aiGenerate");

// --- LIGHTWEIGHT WHATSAPP IMPORTS (BAILEYS) ---
const {
  makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers,
} = require("@whiskeysockets/baileys");
const qrcode = require("qrcode-terminal");
const pino = require("pino");

// --- DOCUMENT EXTRACTION IMPORTS ---
const mammoth = require("mammoth");
const {
  DocumentAnalysisClient,
  AzureKeyCredential,
} = require("@azure/ai-form-recognizer");
const OpenAI = require("openai");

// Import modular files
const autofillRoutes = require("./routes/autofill");
const historyRoutes = require("./routes/history");

const app = express();

// ==========================================
// 1. UNIVERSAL CORS POLICY (PATCH INCLUDED)
// ==========================================
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "50mb" }));

// Connect to MongoDB
connectDB();

// Ensure uploads directory exists
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

app.use(autofillRoutes);
app.use(historyRoutes);
app.use(aiGenerateRoutes);

// ==========================================
// 2. LIGHTWEIGHT WHATSAPP CLIENT INITIALIZATION
// ==========================================
let sock;
let isWhatsAppReady = false;

async function connectToWhatsApp() {
  try {
    const { state, saveCreds } =
      await useMultiFileAuthState("baileys_auth_info");
    const { version } = await fetchLatestBaileysVersion();

    sock = makeWASocket({
      version,
      auth: state,
      browser: Browsers.ubuntu("Chrome"),
      printQRInTerminal: false,
      logger: pino({ level: "silent" }),
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        console.log("\n==================================================");
        console.log("Scan this QR code in WhatsApp to log in:");
        qrcode.generate(qr, { small: true });
        console.log("==================================================\n");
      }

      if (connection === "close") {
        isWhatsAppReady = false;
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
        console.log(
          `Connection closed (code: ${statusCode}), reconnecting:`,
          shouldReconnect,
        );
        if (shouldReconnect) {
          setTimeout(connectToWhatsApp, 3000);
        }
      } else if (connection === "open") {
        isWhatsAppReady = true;
        console.log("✅ WhatsApp Client is ready and connected!");
      }
    });
  } catch (err) {
    console.error("WhatsApp Init Error:", err.message);
    setTimeout(connectToWhatsApp, 5000);
  }
}

connectToWhatsApp();

// Safe Baileys WhatsApp Sender Helper
async function sendWhatsAppMessage(rawPhone, text) {
  if (!sock || !isWhatsAppReady || !rawPhone) {
    console.warn(
      "⚠️ WhatsApp not connected or phone missing. Skipping message.",
    );
    return false;
  }

  try {
    const digits = String(rawPhone).replace(/\D/g, "");
    const formattedPhone =
      digits.startsWith("91") && digits.length === 12
        ? digits
        : `91${digits.slice(-10)}`;
    const chatId = `${formattedPhone}@s.whatsapp.net`;

    await sock.sendMessage(chatId, { text });
    return true;
  } catch (err) {
    console.error("WhatsApp Send Error:", err.message);
    return false;
  }
}

// ==========================================
// 3. AZURE & OPENAI EXTRACTION CLIENTS
// ==========================================
const azureClient = new DocumentAnalysisClient(
  process.env.AZURE_DOCUMENT_ENDPOINT,
  new AzureKeyCredential(process.env.AZURE_DOCUMENT_KEY),
);

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const uploadMemory = multer({ storage: multer.memoryStorage() });

async function extractInfoWithGPT(text) {
  const prompt = `
    You are an expert bilingual (Marathi & English) legal document data extractor. Analyze the following sale deed / receipt text and extract the information into a strict JSON object. 
    If a specific value is not found, leave it as an empty string (""). 
    For dates, format them strictly as "YYYY-MM-DD" if possible.
    
    CRITICAL EXTRACTION RULES:
1. SOCIETY REGISTRATION: For "societyRegNo", extract the EXACT string with all slashes and brackets.
2. STRICT PAYMENT SEPARATION: 
  - Token/Earnest money goes into "tokenAmount".
  - BANK LOANS (e.g., Home Loan) MUST go into "loanBalanceAmount", "loanBankName", "loanBranch", etc. DO NOT put bank loans into the "partPayments" array.
  - Only self-funded installments go into the "partPayments" array.
3. PART PAYMENTS ARRAY RULES:
  - DO NOT include the overall "Total Consideration" amount as a separate payment row.
  - "paymentType" MUST be EXACTLY "Part Payment" or "Full & Final Payment".
  - For "mode", strictly use ONLY: "Cheque", "RTGS", "NEFT", "UPI", "Cash", or "Demand Draft".
4. ADDRESS: For "fullPropertyAddress", include the admeasuring area (e.g., Carpet area details) if mentioned.
5. 🚨 "पावती" (MAHARASHTRA RECEIPT) MAPPING RULE 🚨: 
       If you detect a "पावती" (Receipt) document or section, you MUST extract the latest newest agreement details explicitly from it using this translation mapping:
- "previousRegistrationNo": Extract from "दस्तऐवजाचा अनुक्रमांक".
- "previousAgreementDate": Extract from "दिनांक" or the Date printed at the top.
- "subRegistrarOffice": Extract from "Joint Sub Registrar" or "सह दुय्यम निबंधक".

    Expected JSON format:
    {
      "sellers": [{ "title": "", "fullName": "", "age": "", "panCard": "" }],
      "purchasers": [{ "title": "", "fullName": "", "age": "", "panCard": "" }],
      "sellerAddress": "",
      "purchaserAddress": "",
      "property": {
        "fullPropertyAddress": "",
        "societyName": "",
        "societyRegNo": "",
        "societyRegDate": "",
        "shareCertificateNo": "",
        "distinctiveFrom": "",
        "distinctiveTo": "",
        "previousAgreementDate": "",
        "subRegistrarOffice": "",
        "previousRegistrationNo": ""
      },
      "financials": {
        "totalConsideration": "",
        "tokenAmount": "",
        "tokenMode": "Cheque", 
        "chequeNo": "",
        "chequeDate": "",
        "bankName": "",
        "loanBalanceAmount": "",
        "loanBankName": "",
        "loanBranch": "",
        "loanRefNo": "",
        "loanDate": "",
        "loanTimeframeDays": ""
      },
      "partPayments": [
        {
          "paymentType": "Part Payment", 
          "amount": "",
          "mode": "Cheque",
          "refNo": "",
          "bank": "",
          "date": ""
        }
      ]
    }

    Document Text:
    ${text}
  `;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
  });

  return JSON.parse(response.choices[0].message.content);
}

// ==========================================
// 4. SERVER STATUS & DRAFT ROUTES
// ==========================================
app.get("/", (req, res) => {
  res.send("Backend Running - Clean Modular Setup!");
});

app.post("/api/drafts", async (req, res) => {
  try {
    const newDraftData = {
      ...req.body,
      userId: req.body.uid || req.body.userId,
    };
    const agreement = await Agreement.create(newDraftData);
    res.status(201).json({ success: true, agreement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post("/api/save-draft", async (req, res) => {
  try {
    const draftPayload = {
      ...req.body,
      userId: req.body.userId || req.body.uid,
    };
    const agreement = await Agreement.create(draftPayload);
    res.json({ success: true, agreement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get("/api/drafts/:uid", async (req, res) => {
  try {
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");

    const drafts = await Agreement.find({ userId: req.params.uid }).sort({
      updatedAt: -1,
    });
    res.json({ success: true, drafts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get("/api/draft/:id", async (req, res) => {
  try {
    const draft = await Agreement.findById(req.params.id);
    res.json({ success: true, draft });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put("/api/draft/:id", async (req, res) => {
  try {
    const draft = await Agreement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json({ success: true, draft });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete("/api/drafts/:id", async (req, res) => {
  try {
    const deletedDraft = await Agreement.findByIdAndDelete(req.params.id);
    if (!deletedDraft)
      return res
        .status(404)
        .json({ success: false, message: "Draft not found" });
    res.json({ success: true, message: "Draft deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==========================================
// 5. CLIENT MANAGEMENT ROUTES
// ==========================================
app.get("/api/clients", async (req, res) => {
  try {
    const userId = req.query.userId || req.query.uid;

    if (!userId || userId === "undefined" || userId === "null") {
      return res
        .status(400)
        .json({ success: false, error: "User ID is required" });
    }

    const clients = await Client.find({ userId: userId }).sort({
      createdAt: -1,
    });
    res.json({ success: true, clients });
  } catch (error) {
    console.error("Error fetching clients:", error);
    res.status(500).json({ success: false, error: "Failed to fetch clients" });
  }
});

app.post("/api/clients", async (req, res) => {
  try {
    const clientData = req.body;
    const userId = clientData.userId || clientData.uid;

    if (!userId || userId === "undefined" || userId === "null") {
      return res
        .status(400)
        .json({ success: false, error: "User ID is required" });
    }

    clientData.userId = userId;
    if (!clientData.shareToken) {
      clientData.shareToken = crypto.randomBytes(10).toString("hex");
    }

    const newClient = await Client.create(clientData);
    res.status(201).json({ success: true, client: newClient });
  } catch (error) {
    console.error("Error creating client:", error);
    res.status(500).json({ success: false, error: "Failed to create client" });
  }
});

// Update client details (email, occupation, address), charges breakup & editable deal amount
app.patch("/api/clients/:id", async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "workName",
      "phone",
      "email",
      "occupation",
      "address",
      "charges",
      "chargeTemplateId",
      "total",
      "balance",
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const client = await Client.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });

    if (!client) {
      return res
        .status(404)
        .json({ success: false, error: "Client not found" });
    }

    res.json({ success: true, client });
  } catch (error) {
    console.error("Error updating client:", error);
    res.status(500).json({ success: false, error: "Failed to update client" });
  }
});

app.delete("/api/clients/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deletedClient = await Client.findByIdAndDelete(id);

    if (!deletedClient) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found" });
    }

    res.json({ success: true, message: "Client deleted successfully" });
  } catch (error) {
    console.error("Error deleting client:", error);
    res.status(500).json({ success: false, error: "Failed to delete client" });
  }
});

// ==========================================
// 6. PAYMENT, STATUS & WHATSAPP ROUTES
// ==========================================
app.post("/api/update-payment", async (req, res) => {
  const {
    clientId,
    clientName,
    phone,
    balanceAmountPaid,
    paymentDate,
    date,
    paymentMode,
    mode,
    referenceNumber,
    senderName,
    sendWhatsApp,
    skipWhatsApp,
  } = req.body;

  try {
    const client = await Client.findById(clientId);
    if (!client) {
      return res
        .status(404)
        .json({ success: false, error: "Client not found" });
    }

    const paidNow = Number(balanceAmountPaid);
    const resolvedMode = mode || paymentMode || "";
    const resolvedRef = referenceNumber ? String(referenceNumber).trim() : "";

    client.paid = (client.paid || 0) + paidNow;
    client.balance = Math.max(0, client.total - client.paid);

    const newPayment = {
      id: Date.now().toString(),
      amount: paidNow,
      date: date || new Date().toISOString(),
      paymentDate: paymentDate || "",
      mode: resolvedMode,
      referenceNumber: resolvedRef,
    };

    client.history.unshift(newPayment);
    await client.save();

    // ONLY send WhatsApp if checkbox is ticked
    const shouldSendWhatsApp = sendWhatsApp !== false && skipWhatsApp !== true;
    let whatsappSent = false;

    if (shouldSendWhatsApp) {
      const fromLine = senderName ? `Message from *${senderName}*\n\n` : "";
      const dateLine = paymentDate ? `• Date: ${paymentDate}\n` : "";
      const modeLine = resolvedMode ? `• Mode: ${resolvedMode}\n` : "";
      const refLine = resolvedRef ? `• Ref No.: ${resolvedRef}\n` : "";

      const message =
        `Hello *${clientName || client.name}*,\n` +
        fromLine +
        `We have received your payment of *Rs. ${paidNow}*.\n` +
        dateLine +
        modeLine +
        refLine +
        `• Total: Rs. ${client.total}\n` +
        `• Paid: Rs. ${client.paid}\n` +
        `• Remaining Balance: *Rs. ${client.balance}*\n\n` +
        `Thank you!`;

      whatsappSent = await sendWhatsAppMessage(phone || client.phone, message);
    }

    return res.status(200).json({
      success: true,
      whatsappSent,
      payment: newPayment,
      message: whatsappSent
        ? "Payment updated and WhatsApp message sent!"
        : "Payment saved to DB.",
      remainingBalance: client.balance,
      client,
    });
  } catch (error) {
    console.error("Payment Update Error:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to process payment." });
  }
});

// Save Status Template Change for a Client
app.put("/api/clients/:clientId/status-template", async (req, res) => {
  try {
    const { statusTemplateId, statusSteps } = req.body;
    const client = await Client.findByIdAndUpdate(
      req.params.clientId,
      { statusTemplateId, statusSteps },
      { new: true },
    );

    if (!client) {
      return res
        .status(404)
        .json({ success: false, error: "Client not found" });
    }

    res.json({ success: true, client });
  } catch (error) {
    console.error("Status Template Update Error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to update status template" });
  }
});

// Toggle Status Step & Optionally Send WhatsApp Notification
app.patch("/api/clients/:clientId/status/:stepId", async (req, res) => {
  try {
    const {
      completed,
      stepTitle,
      clientName,
      workName,
      phone,
      senderName,
      sendWhatsApp,
      skipWhatsApp,
      statusSteps,
    } = req.body;

    const client = await Client.findById(req.params.clientId);
    if (!client) {
      return res
        .status(404)
        .json({ success: false, error: "Client not found" });
    }

    if (Array.isArray(statusSteps)) {
      client.statusSteps = statusSteps;
    } else {
      const step = client.statusSteps.find(
        (s) => (s.id || s._id?.toString()) === req.params.stepId,
      );
      if (step) {
        step.completed = Boolean(completed);
        step.completedAt = completed ? new Date().toISOString() : null;
      }
    }

    await client.save();

    // ONLY send WhatsApp if step is completed AND checkbox is ticked
    const shouldSendWhatsApp =
      Boolean(completed) && sendWhatsApp !== false && skipWhatsApp !== true;
    let whatsappSent = false;

    if (shouldSendWhatsApp) {
      const fromLine = senderName ? `Message from *${senderName}*\n\n` : "";
      const message =
        `Hello *${clientName || client.name}*,\n` +
        fromLine +
        `Status Update for *${workName || client.workName || "your work"}*:\n` +
        `✅ *${stepTitle}* is now completed!\n\n` +
        `Thank you!`;

      whatsappSent = await sendWhatsAppMessage(phone || client.phone, message);
    }

    res.json({
      success: true,
      whatsappSent,
      statusSteps: client.statusSteps,
    });
  } catch (error) {
    console.error("Status Step Update Error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to update status step" });
  }
});

// Public Read-Only Tracking Endpoint (No Login Required)
app.get("/api/public/track/:shareToken", async (req, res) => {
  try {
    const token = req.params.shareToken;
    const query = token.match(/^[0-9a-fA-F]{24}$/)
      ? { $or: [{ shareToken: token }, { _id: token }] }
      : { shareToken: token };

    const client = await Client.findOne(query).select(
      "name workName total paid balance statusSteps",
    );

    if (!client) {
      return res
        .status(404)
        .json({ success: false, error: "Tracking link not found" });
    }

    res.json({ success: true, client });
  } catch (error) {
    console.error("Public Track Error:", error);
    res.status(404).json({ success: false, error: "Invalid tracking link" });
  }
});

// ==========================================
// 7. EXTRACTION ROUTES (UPDATED)
// ==========================================
app.post(
  "/api/extract-pdf",
  uploadMemory.single("document"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file uploaded" });

      if (
        !process.env.AZURE_DOCUMENT_ENDPOINT ||
        !process.env.AZURE_DOCUMENT_KEY ||
        !process.env.OPENAI_API_KEY
      ) {
        console.error(
          "❌ SERVER ERROR: Missing Azure or OpenAI API Keys in Environment Variables.",
        );
        return res
          .status(500)
          .json({ error: "Server Configuration Error: Missing API Keys" });
      }

      console.log("Analyzing PDF with Azure...");
      let documentText = "";

      try {
        const uint8ArrayBuffer = new Uint8Array(req.file.buffer);
        const poller = await azureClient.beginAnalyzeDocument(
          "prebuilt-read",
          uint8ArrayBuffer,
        );
        const { pages } = await poller.pollUntilDone();

        for (const page of pages) {
          for (const line of page.lines) {
            documentText += line.content + " ";
          }
        }
      } catch (azureError) {
        console.error("🔥 AZURE EXTRACTION FAILED:", azureError);
        return res.status(500).json({
          error: "Azure PDF Parsing Failed",
          details: azureError.message,
        });
      }

      if (!documentText.trim()) {
        return res
          .status(400)
          .json({ error: "Azure extracted no text from this PDF." });
      }

      console.log("Extracting JSON via OpenAI...");

      let jsonData;
      try {
        jsonData = await extractInfoWithGPT(documentText);
      } catch (gptError) {
        console.error("🔥 OPENAI EXTRACTION FAILED:", gptError);
        return res.status(500).json({
          error: "OpenAI Data Extraction Failed",
          details: gptError.message,
        });
      }

      res.json(jsonData);
    } catch (error) {
      console.error("🔥 UNHANDLED ROUTE ERROR:", error);
      res
        .status(500)
        .json({ error: "Failed to process PDF file.", details: error.message });
    }
  },
);

app.post(
  "/api/extract-docx",
  uploadMemory.single("document"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file uploaded" });
      console.log("Parsing DOCX...");
      const result = await mammoth.extractRawText({ buffer: req.file.buffer });
      const documentText = result.value;

      console.log("Extracting JSON via OpenAI...");
      const jsonData = await extractInfoWithGPT(documentText);
      res.json(jsonData);
    } catch (error) {
      console.error("🔥 DOCX/OPENAI Error:", error);
      res.status(500).json({
        error: "Failed to process DOCX file.",
        details: error.message,
      });
    }
  },
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
