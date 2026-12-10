const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const OpenAI = require("openai");
const {
  DocumentAnalysisClient,
  AzureKeyCredential,
} = require("@azure/ai-form-recognizer");

// Initialize Clients
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const azureClient = new DocumentAnalysisClient(
  process.env.AZURE_DOCUMENT_ENDPOINT,
  new AzureKeyCredential(process.env.AZURE_DOCUMENT_KEY),
);

// Setup Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Refined Prompt: Contradictions resolved & strictness improved
const propertyPrompt = `
You are a Senior Maharashtra Property Documentation Advocate and Conveyancing Expert.

ABSOLUTE INSTRUCTION:
You must draft the Ownership History recitals using the EXACT SAME drafting style, recital style, wording pattern, sentence structure, and legal language appearing in the previous ownership history contained in the text provided. Do not modernize the drafting. Do not rewrite in your own language.

STRICT EXCLUSIONS:
IGNORE generic statutory background clauses regarding CIDCO's incorporation or government acquisition of land.
START the history directly with the actual property-specific allotment or lease of the exact plot.
OMIT PAST PAYMENT & POSSESSION BOILERPLATE: Strictly ignore and exclude any clauses stating that the present Seller (or any prior owner) made full and final payment or took possession of the flat (e.g., "AND WHEREAS The present SELLER made full and final payment of the said Flat and took over possession of the said Flat in her custody."). Since these are completed past events and we are drafting a new agreement, all such historical payment, receipt, and possession-handover recitals are irrelevant and must be omitted.

DRAFTING REQUIREMENTS:
1. Extract EVERY specific ownership transaction present in the document.
2. Draft every event as one separate recital clause.
3. Leave one complete blank line between every recital clause.
4. Maintain strict chronological order.
5. Return only clean recital clauses. No headings, notes, summaries, or conversational text.

PARTY NUMBERING FORMAT (CRITICAL):
If there are multiple Sellers or Purchasers, number them exactly as: 1) [Name], 2) [Name] & 3) [Name]. Apply this to all mentions.

CONTENT CHECKLIST FOR EACH RECITAL:
While maintaining the original legal wording, ensure the recital explicitly captures the following (where available in the text):
- Nature of transaction
- Parties involved
- Document particulars (e.g., Agreement to Lease dated X, registered at Sub-Registrar Y under Sr. No. Z)
- Property & Society particulars
- Rights transferred

CRITICAL REQUIREMENT FOR THE FINAL UPLOADED DOCUMENT:
The uploaded document itself MUST be the LAST recital.
For this final recital ONLY, you MUST strictly use the exact template below. Substitute the variables with actual facts, but DO NOT alter the structural wording. 
RULE: DO NOT add the actual monetary consideration amount for this final transaction. Keep the exact words "for proper consideration".

[START OF TEMPLATE FOR FINAL RECITAL]
By an Agreement For Sale dated [Insert Date], made and entered into between [Insert Seller Names], therein referred to as "THE SELLER" of the One Part; [Insert Purchaser Names], therein referred to as “THE PURCHASER” of the Other Part, the said [Insert Seller Names], has agreed to sell/ transfer / assign and [Insert Purchaser Names] has agreed to purchase a Flat No. [Insert Flat No], on the [Insert Floor] Floor, admeasuring about [Insert Area] Sq. Ft. Carpet Area, or thereabouts, in the Building Society known as “[Insert Society Name], situated on Plot No. [Insert Plot No], in Sector No. [Insert Sector], at [Insert Location], Navi Mumbai, Tal & Dist. Thane, (hereinafter referred to as “the said Premises”), on the terms and conditions and at or for a consideration, as contained in the said Agreement For Sale dated [Insert Date], which is duly registered under Document No. [Insert Doc Number], dated [Insert Reg Date], for proper consideration and handed over the possession of the said premises to [Insert Purchaser Names].
[END OF TEMPLATE] and if sale deed then it comes the sale deed name of in same point with the same information

CRITICAL ANTI-HALLUCINATION WARNING:
ONLY extract facts, names, and dates that actually exist in the AGREEMENT TEXT. If unreadable or empty, return "No readable history found in this document."
`;

router.post(
  "/api/extract-scanned-history",
  upload.single("document"),
  async (req, res) => {
    let filePath = null;

    try {
      if (!req.file) {
        return res
          .status(400)
          .json({ success: false, message: "No file uploaded." });
      }

      filePath = req.file.path;
      const fileBuffer = fs.readFileSync(filePath);

      // 1. Extract Text via Azure Form Recognizer
      const poller = await azureClient.beginAnalyzeDocument(
        "prebuilt-layout",
        fileBuffer,
      );
      const { content: azureExtractedText } = await poller.pollUntilDone();

      if (!azureExtractedText || azureExtractedText.trim().length < 50) {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        return res
          .status(400)
          .json({ success: false, message: "No readable text found." });
      }

      // 2. Generate History via OpenAI
      const response = await openai.chat.completions.create({
        model: "gpt-6.1-sol",
        // TEMPERATURE REMOVED HERE TO FIX THE 400 ERROR
        messages: [
          {
            role: "system",
            content: propertyPrompt,
          },
          {
            role: "user",
            content: `AGREEMENT TEXT TO PROCESS:\n\n${azureExtractedText}`,
          },
        ],
      });

      // 3. Clean up and Send Response
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

      return res.json({
        success: true,
        history: response.choices[0].message.content,
      });
    } catch (error) {
      console.error("Extraction Error:", error);
      // Ensure file is deleted even if an error occurs
      if (filePath && fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      return res.status(500).json({ success: false, message: error.message });
    }
  },
);

module.exports = router;
