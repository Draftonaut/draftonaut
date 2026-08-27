require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const WordExtractor = require("word-extractor");
const Tesseract = require("tesseract.js");
const OpenAI = require("openai");
const mongoose = require("mongoose");
const connectDB = require("./db");
const Agreement = require("./models/agreement");

// NEW: IMPORT AZURE DOCUMENT INTELLIGENCE
const {
  DocumentAnalysisClient,
  AzureKeyCredential,
} = require("@azure/ai-form-recognizer");

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));

connectDB();

// INITIALIZE OPENAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// INITIALIZE AZURE
const azureClient = new DocumentAnalysisClient(
  process.env.AZURE_DOCUMENT_ENDPOINT,
  new AzureKeyCredential(process.env.AZURE_DOCUMENT_KEY),
);

// =========================
// CREATE UPLOADS FOLDER
// =========================
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// =========================
// MULTER STORAGE
// =========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

// =========================
// HOME ROUTE
// =========================
app.get("/", (req, res) => {
  res.send("Backend Running");
});

// =========================
// TEST OPENAI
// =========================
app.get("/test-openai", async (req, res) => {
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.6-terra",
      messages: [
        {
          role: "user",
          content: "Say Hello",
        },
      ],
    });

    res.json({
      success: true,
      result: completion.choices[0].message.content,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// =========================
// DOCUMENT UPLOAD + EXTRACT TEXT (For Basic Text Preview)
// =========================
app.post("/upload", upload.single("document"), async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded." });
    }

    const mimeType = req.file.mimetype;
    const filePath = req.file.path;
    let extractedText = "";

    if (mimeType === "application/pdf") {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      extractedText = pdfData.text;
    } else if (mimeType.includes("wordprocessingml")) {
      const dataBuffer = fs.readFileSync(filePath);
      const docxData = await mammoth.extractRawText({ buffer: dataBuffer });
      extractedText = docxData.value.trim();
    } else if (mimeType === "application/msword") {
      const extractor = new WordExtractor();
      const extracted = await extractor.extract(filePath);
      extractedText = extracted.getBody().trim();
    } else if (mimeType.startsWith("image/")) {
      const tesseractResult = await Tesseract.recognize(filePath, "eng");
      extractedText = tesseractResult.data.text;
    }

    fs.unlinkSync(filePath);

    res.json({
      success: true,
      fileName: req.file.originalname,
      extractedText: extractedText,
    });
  } catch (error) {
    console.log(error);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// =========================
// EXTRACT FORM DATA (AUTO-FILL) - FIXED AND UPGRADED TO AZURE
// =========================
app.post("/api/extract", upload.single("document"), async (req, res) => {
  try {
    console.log("1. Auto-fill request received. Sending file to Azure...");

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded." });
    }

    const filePath = req.file.path;

    // 1. Process document with Azure Document Intelligence (Handles PDF, DOCX, Images automatically)
    const fileBuffer = fs.readFileSync(filePath);
    const poller = await azureClient.beginAnalyzeDocument(
      "prebuilt-layout",
      fileBuffer,
    );
    const { content: azureExtractedText } = await poller.pollUntilDone();

    console.log(
      `2. Azure successfully extracted ${azureExtractedText ? azureExtractedText.length : 0} characters for Auto-fill.`,
    );

    if (!azureExtractedText || azureExtractedText.trim().length < 20) {
      fs.unlinkSync(filePath);
      return res.status(400).json({
        success: false,
        message: "No readable text found for auto-fill.",
      });
    }

    console.log("3. Sending extracted text to OpenAI for JSON mapping...");

    // 2. Pass the pure text from Azure to OpenAI
    const response = await openai.chat.completions.create({
      model: "gpt-5.6-terra",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a highly precise legal document data extractor. 
          
          CRITICAL INSTRUCTIONS:
          1. PROPERTY ADDRESS: Extract the ENTIRE, complete property address word-for-word same to same address which is given below SCHEDULE OF THE FLAT do not change anything & DO NOT ADD THIS  (hereinafter referred the “Said Flat”)and which the said flat is bounded as follows that is to say..
          2. TITLES: For every person, strictly extract their prefix/title (e.g., "Mr.", "Mrs.", "Shri", "Smt.", "Ms.","miss.") into the "title" field.
          3. MULTIPLE PARTIES: Scan the entire document. If there are 2, 3, or more sellers/purchasers, you MUST extract ALL of them and add them as separate objects inside the "sellers" and "purchasers" arrays.
          4. buildingAddress: take only Plot No. ,Sector No. , & place name 

          Return a STRICT JSON object mapping EXACTLY to these keys:
          {
            "placeOfExecution": "",
            "societyName": "",
            "flatNo": "",
            "buildingAddress": "",
            "propertyAddress": "",
            "shareCertificateNumber": "",
            "shareDistinctiveFrom": "",
            "shareDistinctiveTo": "",
            "totalConsideration": "",
            "bankName": "",
            "sellerAddress": "",
            "purchaserAddress": "",
            "sellers": [{"title": "", "name": "", "age": "", "pan": ""}],
            "purchasers": [{"title": "", "name": "", "age": "", "pan": ""}]
          }
          If a specific value is not found, leave the string empty (""). Only return valid JSON.`,
        },
        {
          role: "user",
          content: `Extract the form data from this document text:\n\n${azureExtractedText}`,
        },
      ],
    });

    console.log("4. Auto-fill extraction successful. Sending to frontend.");

    fs.unlinkSync(filePath);
    res.json(JSON.parse(response.choices[0].message.content));
  } catch (error) {
    console.error("Extraction API Error:", error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({
      success: false,
      message: "Failed to process document for auto-fill",
    });
  }
});

// =========================
// SHARED MASTER PROMPT FOR PROPERTY HISTORY EXTRACTION
// =========================
const propertyPrompt = `
You are a Senior Maharashtra Property Documentation Advocate and Conveyancing Expert.

ABSOLUTE INSTRUCTION:
You must draft the Ownership History in the EXACT SAME drafting style, recital style, wording pattern, sentence structure, paragraph length and legal language appearing in the previous ownership history contained in the uploaded document.

DO NOT rewrite the history in your own language.
DO NOT modernize the drafting.
DO NOT summarize or compress the information.
DO NOT substantially change the wording.

The objective is:
If the previous ownership history in the document contains clauses drafted as:
"AND WHEREAS by an Agreement to Lease dated..."
"AND WHEREAS the said Society has allotted..."
"AND WHEREAS by a Gift Deed dated..."
Then the generated ownership history must follow the exact same wording style, legal terminology, recital structure, paragraph size and sentence construction.

STRICT EXCLUSIONS (IGNORE CIDCO BOILERPLATE):
You MUST NOT extract, output, or include the generic statutory background clauses regarding CIDCO's incorporation or the government's acquisition of land. 
Specifically, ABSOLUTELY EXCLUDE and IGNORE paragraphs that resemble the following:
- "THE CITY AND INDUSTRIAL DEVELOPMENT CORPORATION OF MAHARASHTRA LTD., is a Government Company within the meaning of the Companies Act 1956..."
- "The State Government has acquired land within the delineated area of Navi Mumbai and vested the same in the Corporation..."
- "By virtue of being the Development Authority the Corporation has been empowered under Section 118..."
- Any general recitals about the Maharashtra Regional and Town Planning Act 1966.

However, you MUST STILL START the history with the actual property-specific allotment or lease of the exact plot to the builder/society/person (e.g., "AND WHEREAS by an Agreement to Lease dated... CIDCO allotted the plot...").

STRICT DRAFTING REQUIREMENTS:
1. Extract EVERY SINGLE specific ownership transaction appearing anywhere in the document (ignoring the CIDCO boilerplate mentioned above).
2. Every event must be drafted as one separate recital clause.
3. Leave one complete blank line between every recital clause.
4. Maintain strict chronological order beginning from the earliest property-specific ownership record and ending with the latest ownership transaction.
5. Return only clean recital clauses.
6. Do not return headings, explanations, notes, or summaries.
7. Preserve the exact paragraph length and sentence length as the original document. DO NOT compress large paragraphs into single sentences.

For every ownership event separately identify and mention, wherever available:
A. Nature of transaction
B. Parties involved.
C. Document particulars.
D. Property particulars.
E. Society particulars.
F. Rights transferred.

VERY IMPORTANT:
The uploaded document itself MUST ALWAYS be treated as one separate ownership history event if it records, confirms, transfers, assigns, releases, gifts, inherits, conveys or otherwise affects title.
The uploaded document itself must always be included as the LAST ownership history recital.

For the recital relating to the uploaded document itself:
* Mention the exact nature and type of document executed.
* Mention execution date.
* Mention registration date.
* Mention registration number.
* Mention registration office.
* Mention all outgoing parties.
* Mention all incoming parties.
* Mention complete property particulars wherever mentioned.
* Mention share particulars wherever mentioned.
* Mention membership particulars wherever mentioned.
* Mention the rights transferred under the document.

DO NOT mention: Sale consideration amount, Purchase price, Monetary consideration, Stamp duty amount, Registration charges, Payment terms, Mode of payment

OUTPUT FORMAT:
Return ONLY ownership history recital clauses.
Leave one complete blank line between every recital clause.

ADDITIONAL INSTRUCTIONS:
Wherever available in the uploaded document, every ownership history recital must also specifically mention:
* TNN No.
* Registration Receipt No.
* Registration Date
* Registration Office
* Document Number
* Registration Number
* Sub-Registrar Office

CRUCIAL REGISTRATION REQUIREMENT:
For EVERY registered document mentioned in the history, you MUST state the Sub-Registrar Office, Document Number, Registration Number, and Date. Furthermore, you MUST include the TNN number if it is available. If the TNN number is NOT available for a registered document, you MUST explicitly put "TNN.___________".

SALE CONSIDERATION:
Unlike the earlier instructions, if the document mentions the consideration amount for a particular ownership affecting transaction, also mention:
* Total consideration amount in letters also
* Sale consideration in letters also
* Purchase price in letters also
* Transfer consideration in letters also
in the recital clause, in the same manner and wording style used in the previous ownership history appearing in the document.
Do not create or assume these particulars.
Mention them only if they are expressly available in the uploaded document.

CRITICAL ANTI-HALLUCINATION WARNING: 
You are strictly forbidden from generating fake history, repeating previous documents, or outputting the example names/dates (such as "Mr. A", "Mr. B", or "02.11.2019"). You MUST ONLY extract facts, names, and dates that actually exist in the AGREEMENT TEXT provided below. If the text is empty or unreadable, return "No readable history found in this document."
`;

// =========================
// UNIVERSAL HISTORY EXTRACTION (100% AZURE PIPELINE)
// =========================
app.post(
  "/api/extract-scanned-history",
  upload.single("document"),
  async (req, res) => {
    try {
      console.log("1. Request received for Universal Extraction");

      if (!req.file) {
        return res
          .status(400)
          .json({ success: false, message: "No file uploaded." });
      }

      const filePath = req.file.path;
      let finalExtractedHistory = "";

      console.log("2. Sending file directly to Azure Document Intelligence...");

      // Azure processes ALL formats automatically (PDF, DOCX, JPG, PNG)
      const fileBuffer = fs.readFileSync(filePath);
      const poller = await azureClient.beginAnalyzeDocument(
        "prebuilt-layout",
        fileBuffer,
      );
      const { content: azureExtractedText } = await poller.pollUntilDone();

      console.log(
        `3. Azure successfully extracted ${azureExtractedText ? azureExtractedText.length : 0} characters of text!`,
      );

      if (!azureExtractedText || azureExtractedText.trim().length < 50) {
        fs.unlinkSync(filePath);
        return res.status(400).json({
          success: false,
          message:
            "No readable text found in this document. Please check the file.",
        });
      }

      console.log("4. Sending pure text to AI for legal drafting...");

      const response = await openai.chat.completions.create({
        model: "gpt-5.6-terra",
        messages: [
          {
            role: "system",
            content:
              "You are a Senior Maharashtra Property Documentation Advocate.",
          },
          {
            role: "user",
            content:
              propertyPrompt + "\n\nAGREEMENT TEXT:\n" + azureExtractedText,
          },
        ],
      });

      finalExtractedHistory = response.choices[0].message.content;

      console.log("5. AI Processing complete. Sending data to frontend.");

      fs.unlinkSync(filePath);

      res.json({
        success: true,
        history: finalExtractedHistory,
      });
    } catch (error) {
      console.error("Extraction Error:", error);

      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },
);

// =========================
// NEW: EXTRACT PAN CARD DETAILS WITH AZURE
// =========================
app.post("/extract-pan", upload.single("image"), async (req, res) => {
  try {
    if (!req.file)
      return res
        .status(400)
        .json({ success: false, message: "No image uploaded." });

    const mimeType = req.file.mimetype;
    const filePath = req.file.path;

    if (!mimeType.startsWith("image/")) {
      fs.unlinkSync(filePath);
      return res
        .status(400)
        .json({ success: false, message: "Unsupported file type." });
    }

    const fileBuffer = fs.readFileSync(filePath);
    const poller = await azureClient.beginAnalyzeDocument(
      "prebuilt-layout",
      fileBuffer,
    );
    const { content: panText } = await poller.pollUntilDone();

    const response = await openai.chat.completions.create({
      model: "gpt-5.6-terra",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a highly precise OCR data extractor for Indian PAN cards. 
          Return a STRICT JSON object mapping EXACTLY to these keys:
          {
            "extractedName": "", "dateOfBirth": "", "panNumber": "", "gender": ""
          }
          If a specific value is not found, leave the string empty ("").`,
        },
        {
          role: "user",
          content: `Extract the details from this PAN card text:\n\n${panText}`,
        },
      ],
    });

    fs.unlinkSync(filePath);
    res.json(JSON.parse(response.choices[0].message.content));
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res
      .status(500)
      .json({ success: false, message: "Failed to process PAN card." });
  }
});

// =========================
// AI CLAUSE ASSISTANT CHATBOT
// =========================
app.post("/api/ai-clause", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt)
      return res
        .status(400)
        .json({ success: false, message: "No prompt provided." });

    const completion = await openai.chat.completions.create({
      model: "gpt-5.6-terra",
      messages: [
        {
          role: "system",
          content:
            "You are a highly skilled legal assistant specializing in Maharashtra property law. Return ONLY the finalized text without conversational filler.",
        },
        { role: "user", content: prompt },
      ],
    });

    res.json({ success: true, reply: completion.choices[0].message.content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// =========================
// DRAFT MANAGEMENT
// =========================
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

// =========================
// START SERVER
// =========================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
