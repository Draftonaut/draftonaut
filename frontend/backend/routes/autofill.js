const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const WordExtractor = require("word-extractor");
const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Helper: safely extract user email or UID from body or headers
const getUserLabel = (req) => {
  const email = req.body?.userEmail || req.headers["x-user-email"];
  const uid = req.body?.userId || req.headers["x-user-id"];
  if (email && uid) return `${email} (${uid})`;
  return email || uid || "Anonymous";
};

// Helper: safely delete temporary uploaded file
const safeUnlink = (filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error("Failed to delete temp file:", err.message);
    }
  }
};

// ==========================================
// 1. AUTOFILL ROUTE (UPGRADED TO GPT-4o STRICT SCHEMA)
// ==========================================
router.post("/api/extract", upload.single("document"), async (req, res) => {
  const filePath = req.file?.path;
  const userLabel = getUserLabel(req);

  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded." });
    }

    console.log(
      `--> RUNNING AUTOFILL CODE WITH GPT-4o STRICT OUTPUTS | User: ${userLabel} | File: ${req.file.originalname} <--`,
    );

    const mimeType = req.file.mimetype;
    const fileName = req.file.originalname.toLowerCase();
    let extractionContent = [];

    if (mimeType === "application/pdf" || fileName.endsWith(".pdf")) {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      extractionContent = [
        {
          type: "text",
          text: `Extract the form data from this document text:\n\n${pdfData.text}`,
        },
      ];
    } else if (
      mimeType.includes("wordprocessingml") ||
      fileName.endsWith(".docx")
    ) {
      const dataBuffer = fs.readFileSync(filePath);
      const docxData = await mammoth.extractRawText({ buffer: dataBuffer });
      const extractedText = docxData.value.trim();
      if (!extractedText || extractedText.length < 10)
        throw new Error("DOCX file is empty");
      extractionContent = [
        {
          type: "text",
          text: `Extract the form data from this document text:\n\n${extractedText}`,
        },
      ];
    } else if (mimeType === "application/msword" || fileName.endsWith(".doc")) {
      try {
        const extractor = new WordExtractor();
        const extracted = await extractor.extract(filePath);
        const extractedText = extracted.getBody().trim();
        if (!extractedText || extractedText.length < 10)
          throw new Error("Empty Doc");
        extractionContent = [
          {
            type: "text",
            text: `Extract the form data from this document text:\n\n${extractedText}`,
          },
        ];
      } catch (docError) {
        console.log(
          `Standard .doc extraction failed for ${userLabel}. Attempting brute force raw string extraction...`,
        );
        try {
          const binaryData = fs.readFileSync(filePath, "binary");
          const rawStrings = binaryData.match(/[^\x00-\x1F\x7F-\x9F]{4,}/g);
          const dirtyText = rawStrings ? rawStrings.join(" ") : "";
          if (!dirtyText || dirtyText.length < 50) {
            safeUnlink(filePath);
            return res.status(400).json({
              success: false,
              message:
                "Bundle is too heavily formatted for local extraction. Please save as PDF.",
            });
          }
          extractionContent = [
            {
              type: "text",
              text: `Extract the form data from this raw document text dump:\n\n${dirtyText}`,
            },
          ];
        } catch (fatalError) {
          safeUnlink(filePath);
          return res.status(400).json({
            success: false,
            message:
              "Local server failed to read this old .doc format. Save as PDF.",
          });
        }
      }
    } else if (mimeType.startsWith("image/")) {
      const base64Image = fs.readFileSync(filePath).toString("base64");
      extractionContent = [
        {
          type: "text",
          text: "Extract the form data from this document image.",
        },
        {
          type: "image_url",
          image_url: { url: `data:${mimeType};base64,${base64Image}` },
        },
      ];
    } else {
      safeUnlink(filePath);
      return res
        .status(400)
        .json({ success: false, message: "Unsupported file type." });
    }

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.1,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "legal_document_extraction",
          strict: true,
          schema: {
            type: "object",
            properties: {
              societyName: { type: "string" },
              flatNo: { type: "string" },
              buildingAddress: { type: "string" },
              propertyAddress: { type: "string" },
              receiptFullAddress: { type: "string" },
              shareCertificateNumber: { type: "string" },
              shareDistinctiveFrom: { type: "string" },
              shareDistinctiveTo: { type: "string" },
              totalConsideration: { type: "string" },
              bankName: { type: "string" },
              sellerAddress: { type: "string" },
              purchaserAddress: { type: "string" },

              // NEW FIELDS FOR BOTTOM SECTION
              placeOfExecution: { type: "string" },
              agreementDateDay: { type: "string" },
              agreementDateMonth: { type: "string" },
              agreementDateYear: { type: "string" },
              floorNo: { type: "string" },
              applicationNo: { type: "string" },
              applicationDate: { type: "string" },
              cidcoLetterNo: { type: "string" },
              cidcoLetterDate: { type: "string" },

              sellers: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    name: { type: "string" },
                    age: { type: "string" },
                    pan: { type: "string" },
                  },
                  required: ["title", "name", "age", "pan"],
                  additionalProperties: false,
                },
              },
              purchasers: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    name: { type: "string" },
                    age: { type: "string" },
                    pan: { type: "string" },
                  },
                  required: ["title", "name", "age", "pan"],
                  additionalProperties: false,
                },
              },
              payments: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    paymentType: { type: "string" },
                    tokenAmount: { type: "string" },
                    tokenMode: { type: "string" },
                    amount: { type: "string" },
                    mode: { type: "string" },
                    date: { type: "string" },
                    bankName: { type: "string" },
                    transactionDetails: { type: "string" },
                  },
                  required: [
                    "paymentType",
                    "tokenAmount",
                    "tokenMode",
                    "amount",
                    "mode",
                    "date",
                    "bankName",
                    "transactionDetails",
                  ],
                  additionalProperties: false,
                },
              },
            },
            required: [
              "societyName",
              "flatNo",
              "buildingAddress",
              "propertyAddress",
              "receiptFullAddress",
              "shareCertificateNumber",
              "shareDistinctiveFrom",
              "shareDistinctiveTo",
              "totalConsideration",
              "bankName",
              "sellerAddress",
              "purchaserAddress",
              "placeOfExecution",
              "agreementDateDay",
              "agreementDateMonth",
              "agreementDateYear",
              "floorNo",
              "applicationNo",
              "applicationDate",
              "cidcoLetterNo",
              "cidcoLetterDate",
              "sellers",
              "purchasers",
              "payments",
            ],
            additionalProperties: false,
          },
        },
      },
      messages: [
        {
          role: "system",
          content: `You are a highly precise legal document data extractor. 
          
          CRITICAL INSTRUCTIONS:
1. PROPERTY ADDRESS: Extract the complete property address word-for-word exactly as given below "SCHEDULE OF THE FLAT". Stop before boundaries.
2. RECEIPT FULL ADDRESS: Extract the complete, proper, full property address exactly as it should be printed on a formal payment receipt (including flat no, building, plot, sector, city).
3. TITLES: For every person, strictly extract their prefix/title (e.g., "Mr.", "Mrs.", "Shri", "Smt.", "Ms.") into the "title" field.
4. MULTIPLE PARTIES: Scan the entire document. If there are multiple sellers/purchasers, extract ALL of them into the arrays.
5. BUILDING ADDRESS: STRICTLY extract ONLY the Plot No., Sector No., and Place Name. DO NOT include the Flat No.
6. PAYMENTS: Extract all payment transactions mentioned. Set paymentType to "Part Payment" or "Full Payment". Extract amount, mode (Cheque, NEFT, RTGS, Cash), date, Bank Name, and transactionDetails.
7. AGREEMENT DATE: Look for the Agreement for Sale Date. Extract the Day (e.g. "15th" or "21st"), Month (e.g. "October"), and Year (e.g. "2026") into their specific variables.
8. NEW CIDCO FIELDS: Look for Application No., Application Date, Sale Permission Letter No. (CIDCO/AEO/...), and Sale Permission Date.
9. FLOOR & EXECUTION: Extract the floor level (e.g., "4th") into floorNo. Extract Place of Execution (e.g., "Mumbai") into placeOfExecution.
          
          If a specific value is not found, leave the string empty ("").`,
        },
        { role: "user", content: extractionContent },
      ],
    });

    safeUnlink(filePath);
    res.json(JSON.parse(response.choices[0].message.content));
  } catch (error) {
    console.error(`Autofill API Error | User: ${userLabel} |`, error.message);
    safeUnlink(filePath);
    res
      .status(500)
      .json({ success: false, message: `Backend error: ${error.message}` });
  }
});

// ==========================================
// 2. PAN CARD ROUTE
// ==========================================
router.post("/extract-pan", upload.single("image"), async (req, res) => {
  const filePath = req.file?.path;
  const userLabel = getUserLabel(req);

  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No image uploaded." });
    }

    console.log(
      `--> RUNNING PAN EXTRACTION WITH GPT-4o STRICT OUTPUTS | User: ${userLabel} <--`,
    );
    const mimeType = req.file.mimetype;

    if (!mimeType.startsWith("image/")) {
      safeUnlink(filePath);
      return res
        .status(400)
        .json({ success: false, message: "Unsupported file type." });
    }

    const base64Image = fs.readFileSync(filePath).toString("base64");
    const currentDate = new Date().toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
    });

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.1,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "pan_card_extraction",
          strict: true,
          schema: {
            type: "object",
            properties: {
              extractedName: { type: "string" },
              panNumber: { type: "string" },
              age: { type: "string" },
              title: { type: "string" },
            },
            required: ["extractedName", "panNumber", "age", "title"],
            additionalProperties: false,
          },
        },
      },
      messages: [
        {
          role: "system",
          content: `You are a highly precise OCR data extractor for Indian PAN cards. TODAY'S DATE: ${currentDate}.
          
          RULES:
- "extractedName": The perfect full name printed on the card. Do NOT include the Father's Name.
- "panNumber": The exact 10-character alphanumeric PAN number.
- "age": Calculate the exact current age in years using the Date of Birth on the card and TODAY'S DATE (${currentDate}). Return just the number.
- "title": Determine the gender from the name/photo, then pick exactly ONE title: "Mr.", "Mrs.", "Ms.", "Smt.", "Shri.". 
          If a specific value is not found, leave the string empty ("").`,
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Extract the details from this PAN card image.",
            },
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${base64Image}` },
            },
          ],
        },
      ],
    });

    safeUnlink(filePath);
    res.json(JSON.parse(response.choices[0].message.content));
  } catch (error) {
    console.error(`PAN Extraction API Error | User: ${userLabel} |`, error);
    safeUnlink(filePath);
    res
      .status(500)
      .json({ success: false, message: "Failed to process PAN card image." });
  }
});

// ==========================================
// 3. AI CHATBOT ROUTE
// ==========================================
router.post("/api/ai-clause", async (req, res) => {
  const userLabel = getUserLabel(req);

  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res
        .status(400)
        .json({ success: false, message: "No prompt provided." });
    }

    console.log(`--> RUNNING AI CLAUSE WITH GPT-4o | User: ${userLabel} <--`);

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.7,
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
    console.error(`AI Clause API Error | User: ${userLabel} |`, error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

/// ==========================================
// 4. CIDCO 12.5% MARATHI AUTOFILL ROUTE
// ==========================================
router.post(
  "/api/extract-cidco125",
  upload.single("document"),
  async (req, res) => {
    const filePath = req.file?.path;
    const userLabel = getUserLabel(req);

    try {
      if (!req.file) {
        return res
          .status(400)
          .json({ success: false, message: "No file uploaded." });
      }

      console.log(
        `--> RUNNING CIDCO 12.5% MARATHI AUTOFILL WITH GPT-4o | User: ${userLabel} | File: ${req.file.originalname} <--`,
      );

      const mimeType = req.file.mimetype;
      const fileName = req.file.originalname.toLowerCase();
      let extractionContent = [];

      if (mimeType === "application/pdf" || fileName.endsWith(".pdf")) {
        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdfParse(dataBuffer);
        extractionContent = [
          {
            type: "text",
            text: `Extract CIDCO 12.5% form data in Marathi from this document text:\n\n${pdfData.text}`,
          },
        ];
      } else if (
        mimeType.includes("wordprocessingml") ||
        fileName.endsWith(".docx")
      ) {
        const dataBuffer = fs.readFileSync(filePath);
        const docxData = await mammoth.extractRawText({ buffer: dataBuffer });
        const extractedText = docxData.value.trim();
        if (!extractedText || extractedText.length < 10)
          throw new Error("DOCX file is empty");
        extractionContent = [
          {
            type: "text",
            text: `Extract CIDCO 12.5% form data in Marathi from this document text:\n\n${extractedText}`,
          },
        ];
      } else if (
        mimeType === "application/msword" ||
        fileName.endsWith(".doc")
      ) {
        try {
          const extractor = new WordExtractor();
          const extracted = await extractor.extract(filePath);
          const extractedText = extracted.getBody().trim();
          if (!extractedText || extractedText.length < 10)
            throw new Error("Empty Doc");
          extractionContent = [
            {
              type: "text",
              text: `Extract CIDCO 12.5% form data in Marathi from this document text:\n\n${extractedText}`,
            },
          ];
        } catch (docError) {
          const binaryData = fs.readFileSync(filePath, "binary");
          const rawStrings = binaryData.match(/[^\x00-\x1F\x7F-\x9F]{4,}/g);
          const dirtyText = rawStrings ? rawStrings.join(" ") : "";
          if (!dirtyText || dirtyText.length < 50) {
            safeUnlink(filePath);
            return res.status(400).json({
              success: false,
              message:
                "Bundle is too heavily formatted for local extraction. Please save as PDF.",
            });
          }
          extractionContent = [
            {
              type: "text",
              text: `Extract CIDCO 12.5% form data in Marathi from this raw text:\n\n${dirtyText}`,
            },
          ];
        }
      } else if (mimeType.startsWith("image/")) {
        const base64Image = fs.readFileSync(filePath).toString("base64");
        extractionContent = [
          {
            type: "text",
            text: "Extract CIDCO 12.5% form data in Marathi from this document image.",
          },
          {
            type: "image_url",
            image_url: { url: `data:${mimeType};base64,${base64Image}` },
          },
        ];
      } else {
        safeUnlink(filePath);
        return res
          .status(400)
          .json({ success: false, message: "Unsupported file type." });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        temperature: 0.1,
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "cidco_125_marathi_extraction",
            strict: true,
            schema: {
              type: "object",
              properties: {
                applicationNo: { type: "string" },
                executionDate: { type: "string" },
                executionDay: { type: "string" },
                executionMonth: { type: "string" },
                executionYear: { type: "string" },
                executionPlace: { type: "string" },
                schemeType: { type: "string" },
                nodeOrVillage: { type: "string" },
                sector: { type: "string" },
                plotNo: { type: "string" },
                plotArea: { type: "string" },
                propertyAddress: { type: "string" },
                deedType: { type: "string" },
                leaseDate: { type: "string" },
                constructionStatus: { type: "string" },
                transferCategory: { type: "string" },
                propertyUnitType: { type: "string" },
                bloodRelation: { type: "string" },
                unitNo: { type: "string" },
                carpetArea: { type: "string" },
                sellerAddress: { type: "string" },
                purchaserAddress: { type: "string" },
                transfereeEntityType: { type: "string" },
                entityName: { type: "string" },
                entityAddress: { type: "string" },
                chiefPromoterName: { type: "string" },
                areaExceeds500: { type: "boolean" },
                sellers: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      prefix: { type: "string" },
                      name: { type: "string" },
                      age: { type: "string" },
                      pan: { type: "string" },
                    },
                    required: ["prefix", "name", "age", "pan"],
                    additionalProperties: false,
                  },
                },
                purchasers: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      prefix: { type: "string" },
                      name: { type: "string" },
                      age: { type: "string" },
                      pan: { type: "string" },
                      phoneCurrent: { type: "string" },
                      dobDay: { type: "string" },
                      dobMonth: { type: "string" },
                      dobYear: { type: "string" },
                    },
                    required: [
                      "prefix",
                      "name",
                      "age",
                      "pan",
                      "phoneCurrent",
                      "dobDay",
                      "dobMonth",
                      "dobYear",
                    ],
                    additionalProperties: false,
                  },
                },
              },
              required: [
                "applicationNo",
                "executionDate",
                "executionDay",
                "executionMonth",
                "executionYear",
                "executionPlace",
                "schemeType",
                "nodeOrVillage",
                "sector",
                "plotNo",
                "plotArea",
                "propertyAddress",
                "deedType",
                "leaseDate",
                "constructionStatus",
                "transferCategory",
                "propertyUnitType",
                "bloodRelation",
                "unitNo",
                "carpetArea",
                "sellerAddress",
                "purchaserAddress",
                "transfereeEntityType",
                "entityName",
                "entityAddress",
                "chiefPromoterName",
                "areaExceeds500",
                "sellers",
                "purchasers",
              ],
              additionalProperties: false,
            },
          },
        },
        messages: [
          {
            role: "system",
            content: `You are an expert Maharashtra CIDCO 12.5% Scheme and Navi Mumbai legal document extractor.

STRICT RULES:
1. ALL extracted text values (names, full propertyAddress, sellerAddress, purchaserAddress, village/node names, relationships, society names, months, places) MUST be in **Marathi (Devanagari script)**. If the source document is in English, accurately transliterate names/places and translate legal/address terms into formal Marathi.
2. Convert ALL numeric values (plot numbers, sector numbers, ages, areas, dates, phone numbers, years) into **Marathi digits (०, १, २, ३, ४, ५, ६, ७, ८, ९)**.
3. EXCEPTION FOR PAN: Keep "pan" in standard uppercase English 10-character format (e.g. "ABCDE1234F"). Never include Aadhaar numbers.
4. FULL PROPERTY ADDRESS: Extract the complete property address (Flat/Shop/Plot no., Building/Society name, Sector, Node/Village, Navi Mumbai, Taluka, District) translated into clean formal Marathi into "propertyAddress".
5. COMMON ADDRESSES: Extract the shared residential address of all sellers into "sellerAddress" (in Marathi) and all purchasers into "purchaserAddress" (in Marathi).
6. MULTIPLE PARTIES: Scan the entire document and extract ALL sellers and ALL purchasers in exact sequence (prefix, name, age, pan).
7. For prefix, strictly use only: "श्री.", "श्रीमती", or "कु.".
8. For schemeType, use "साडेबारा टक्के योजना" or "गावठण विस्तार योजना".
9. For deedType, use "भाडेपट्टाखत (लिज डीड)" or "करारनामा".
10. For constructionStatus, use "बांधकाम केलेले नाही" or "बांधकाम केलेले आहे".
11. For transferCategory, use "plot", "bloodRelative", or "flatOrShop".
12. For propertyUnitType, use "भूखंड", "सदनिका", or "दुकान".
13. For transfereeEntityType, use "individual", "registeredSociety", "proposedSociety", "company", "partnership", or "trust".
14. If a value is not found, return "" (or false for booleans, [] for arrays). Never guess or invent data.`,
          },
          { role: "user", content: extractionContent },
        ],
      });

      safeUnlink(filePath);
      res.json(JSON.parse(response.choices[0].message.content));
    } catch (error) {
      console.error(
        `CIDCO 12.5% Marathi Autofill Error | User: ${userLabel} |`,
        error.message,
      );
      safeUnlink(filePath);
      res
        .status(500)
        .json({ success: false, message: `Backend error: ${error.message}` });
    }
  },
);
