require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const connectDB = require("./db");
const Agreement = require("./models/agreement");

// Document Extraction
const mammoth = require("mammoth");
const {
  DocumentAnalysisClient,
  AzureKeyCredential,
} = require("@azure/ai-form-recognizer");
const OpenAI = require("openai");

// WhatsApp Background Service
const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");

// Import modular files
const autofillRoutes = require("./routes/autofill");
const historyRoutes = require("./routes/history");

const app = express();

// THIS MUST BE ABOVE ALL YOUR ROUTES
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "50mb" }));

connectDB();

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

app.use(autofillRoutes);
app.use(historyRoutes);

// ==========================================
// 1. INITIALIZE WHATSAPP (WITH LOW MEMORY FLAGS)
// ==========================================
// ==========================================
// 1. INITIALIZE WHATSAPP (ULTRA-LOW MEMORY)
// ==========================================
// ==========================================
// 1. INITIALIZE WHATSAPP (EXTREME LOW MEMORY)
// ==========================================
const whatsapp = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage", // Forces Chrome to use disk instead of RAM
      "--disable-accelerated-2d-canvas",
      "--no-first-run",
      "--no-zygote",
      "--disable-gpu",
      "--disable-software-rasterizer",
      "--mute-audio", // Disables audio loading
      "--disable-extensions", // Blocks Chrome extensions
      "--disable-background-networking",
      "--disable-default-apps",
      "--disable-sync",
      "--disable-translate",
      "--hide-scrollbars",
      "--metrics-recording-only",
      "--no-default-browser-check",
      "--js-flags=--max-old-space-size=256", // Forces strict JavaScript memory limits
    ],
  },
});

whatsapp.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
  console.log(
    "⚠️ SCAN THIS QR CODE WITH YOUR WHATSAPP TO LINK DRAFTONAUT MESSAGING",
  );
});

whatsapp.on("ready", () => {
  console.log(
    "✅ WHATSAPP SERVICE IS READY! Listening for payment receipts...",
  );
});

whatsapp.initialize();

// ==========================================
// 2. WHATSAPP API ROUTE
// ==========================================
app.post("/api/send-receipt", async (req, res) => {
  const { clientPhone, clientName, amountPaid, balance } = req.body;

  try {
    const cleanNumber = clientPhone.replace(/\D/g, "");
    const formattedNumber = `91${cleanNumber}@c.us`;

    const textMessage = `*Draftonaut Update:*\n\nHello ${clientName},\nWe have successfully received your payment of *₹${amountPaid}*.\n\n*Remaining Balance:* ₹${balance}\n\nThank you!`;

    await whatsapp.sendMessage(formattedNumber, textMessage);

    console.log(`✅ WhatsApp Receipt sent to ${clientName} (${clientPhone})`);
    res.status(200).json({ success: true, message: "WhatsApp message sent!" });
  } catch (error) {
    console.error("❌ Failed to send WhatsApp message:", error);
    res.status(500).json({ success: false, error: "Failed to send message" });
  }
});

// ==========================================
// 3. INITIALIZE AZURE & OPENAI CLIENTS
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

app.get("/", (req, res) => {
  res.send("Backend Running - Clean Modular Setup with WhatsApp!");
});

// ==========================================
// 4. DRAFT MANAGEMENT ROUTES
// ==========================================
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
    const agreement = await Agreement.create(req.body);
    res.json({ success: true, agreement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get("/api/drafts/:uid", async (req, res) => {
  try {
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
// 5. EXTRACTION ROUTES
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
