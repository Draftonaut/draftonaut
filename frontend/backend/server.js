require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const os = require("os"); // Core Node.js module to check the Operating System
const connectDB = require("./db");
const Agreement = require("./models/agreement");

// --- WHATSAPP IMPORTS ---
const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");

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
// 1. UNIVERSAL CORS POLICY
// ==========================================
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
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

// ==========================================
// 2. WHATSAPP CLIENT INITIALIZATION (CROSS-PLATFORM)
// ==========================================
const puppeteerConfig = {
  headless: true,
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--disable-gpu",
    "--no-first-run",
    "--no-zygote",
    "--disable-accelerated-2d-canvas",
    "--disable-software-rasterizer",
    "--mute-audio",
  ],
  timeout: 60000,
};

// OS DETECTION:
// If on your Local Windows PC -> Force it to use Microsoft Edge
if (os.platform() === "win32") {
  puppeteerConfig.executablePath =
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
}
// If on Render (Linux), we do NOT set an executablePath.
// Puppeteer will automatically find the Chrome it downloaded during the build step.

const whatsappClient = new Client({
  authStrategy: new LocalAuth(),
  webVersionCache: { type: "none" }, // Completely disables cache to stop frame detachment
  puppeteer: puppeteerConfig,
});

whatsappClient.on("qr", (qr) => {
  console.log("Scan this QR code in WhatsApp to log in:");
  qrcode.generate(qr, { small: true });
});

whatsappClient.on("ready", () => {
  console.log("WhatsApp Client is ready and connected!");
});

// Initialize the WhatsApp engine
whatsappClient.initialize();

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
    1. SOCIETY REGISTRATION: For "societyRegNo", extract the EXACT string with all slashes and brackets. Example: "N.B.O.M/CIDCO/HSG(T.C)/4144/JTR/2011-2012". Do not truncate it.
    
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
       If you detect a "पावती" (Receipt) document or section, you MUST extract the latest agreement details explicitly from it using this translation mapping:
       - "previousRegistrationNo": Extract from "दस्तऐवजाचा अनुक्रमांक" (e.g., if it says "टनन3-21969-2023", translate the prefix to English if possible, or output exactly as found).
       - "previousAgreementDate": Extract from "दिनांक" or the Date printed at the top (e.g., "10/11/2023")
       - "subRegistrarOffice": Extract from "Joint Sub Registrar" or "सह दुय्यम निबंधक" (e.g., "Joint Sub Registrar Thane 3").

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
    model: "gpt-4-turbo",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.1,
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
// 5. PAYMENT & WHATSAPP ROUTE
// ==========================================
app.post("/api/update-payment", async (req, res) => {
  const { clientName, phone, finalAmount, balanceAmountPaid } = req.body;

  const remainingBalance = finalAmount - balanceAmountPaid;
  const message = `Hello *${clientName}*,\n\nWe have received your payment of Rs. ${balanceAmountPaid}.\nYour remaining balance is Rs. ${remainingBalance}.\n\nThank you!`;

  try {
    const chatId = `91${phone}@c.us`;
    await whatsappClient.sendMessage(chatId, message);

    return res.status(200).json({
      success: true,
      message: "Payment updated and WhatsApp message sent!",
      remainingBalance,
    });
  } catch (error) {
    console.error("WhatsApp Error:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to send WhatsApp message." });
  }
});

// ==========================================
// 6. EXTRACTION ROUTES
// ==========================================
app.post(
  "/api/extract-pdf",
  uploadMemory.single("document"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: "No file uploaded" });
      console.log("Analyzing PDF with Azure...");
      const poller = await azureClient.beginAnalyzeDocument(
        "prebuilt-read",
        req.file.buffer,
      );
      const { pages } = await poller.pollUntilDone();

      let documentText = "";
      for (const page of pages) {
        for (const line of page.lines) {
          documentText += line.content + " ";
        }
      }

      console.log("Extracting JSON via OpenAI...");
      const jsonData = await extractInfoWithGPT(documentText);
      res.json(jsonData);
    } catch (error) {
      console.error("PDF Extraction Error:", error);
      res.status(500).json({ error: "Failed to process PDF file." });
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
      console.error("DOCX Extraction Error:", error);
      res.status(500).json({ error: "Failed to process DOCX file." });
    }
  },
);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
