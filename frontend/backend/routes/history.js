const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const OpenAI = require("openai");
const {
  DocumentAnalysisClient,
  AzureKeyCredential,
} = require("@azure/ai-form-recognizer");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const azureClient = new DocumentAnalysisClient(
  process.env.AZURE_DOCUMENT_ENDPOINT,
  new AzureKeyCredential(process.env.AZURE_DOCUMENT_KEY),
);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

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

However, you MUST STILL START the history with the actual property-specific allotment or lease of the exact plot to the builder/society/person.

STRICT DRAFTING REQUIREMENTS:
1. Extract EVERY SINGLE specific ownership transaction appearing anywhere in the document.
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

router.post(
  "/api/extract-scanned-history",
  upload.single("document"),
  async (req, res) => {
    try {
      if (!req.file)
        return res
          .status(400)
          .json({ success: false, message: "No file uploaded." });
      const filePath = req.file.path;

      const fileBuffer = fs.readFileSync(filePath);
      const poller = await azureClient.beginAnalyzeDocument(
        "prebuilt-layout",
        fileBuffer,
      );
      const { content: azureExtractedText } = await poller.pollUntilDone();

      if (!azureExtractedText || azureExtractedText.trim().length < 50) {
        fs.unlinkSync(filePath);
        return res
          .status(400)
          .json({ success: false, message: "No readable text found." });
      }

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

      fs.unlinkSync(filePath);
      res.json({ success: true, history: response.choices[0].message.content });
    } catch (error) {
      if (req.file && fs.existsSync(req.file.path))
        fs.unlinkSync(req.file.path);
      res.status(500).json({ success: false, message: error.message });
    }
  },
);

module.exports = router;
