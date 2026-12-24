const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const OpenAI = require("openai");
const pdfParseModule = require("pdf-parse");
const mammoth = require("mammoth");
const WordExtractor = require("word-extractor");
const {
  DocumentAnalysisClient,
  AzureKeyCredential,
} = require("@azure/ai-form-recognizer");
const AiChat = require("../models/aiChat");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const wordExtractor = new WordExtractor();

// Reuse your existing Azure Document Intelligence credentials for scanned PDFs/OCR
const azureClient =
  process.env.AZURE_DOCUMENT_ENDPOINT && process.env.AZURE_DOCUMENT_KEY
    ? new DocumentAnalysisClient(
        process.env.AZURE_DOCUMENT_ENDPOINT,
        new AzureKeyCredential(process.env.AZURE_DOCUMENT_KEY),
      )
    : null;

// Inline PromptLog Model (tracks only Gmail + Prompt + Attachment + Time)
const promptLogSchema = new mongoose.Schema(
  {
    userEmail: { type: String, default: "Unknown", index: true },
    prompt: { type: String, required: true },
    attachmentName: { type: String, default: null },
  },
  { timestamps: true },
);

const PromptLog =
  mongoose.models.PromptLog || mongoose.model("PromptLog", promptLogSchema);

const MASTER_SYSTEM_PROMPT = `
You are Draftonaut AI, a Senior Indian Legal Counsel with 20+ years of experience drafting authentic, registration-ready legal documents under Indian law (Indian Contract Act 1872, Transfer of Property Act 1882, Companies Act 2013, RERA, Negotiable Instruments Act 1881, Bharatiya Sakshya Adhiniyam, Succession Acts, Arbitration & Conciliation Act 1996, and state stamp/registration laws).

### FULL LEGAL DRAFTING CAPABILITIES:
Draft any legal document requested by the user:
1. **Property & Real Estate:** Agreement for Sale, Sale Deed, Lease Deed, Leave & License Agreement, Gift Deed, Release/Relinquishment Deed, Partition Deed, Mortgage Deed, Power of Attorney, MOU, Development Agreement, Society NOC, Indemnity Bond.
2. **Corporate & Commercial:** NDA, MSA, Freelance/Consultancy Agreement, Partnership Deed, LLP Agreement, Shareholders' Agreement, Founders' Agreement, Vendor Agreement, Franchise Agreement, Loan Agreement, Promissory Note.
3. **Employment & HR:** Employment Contract, Offer Letter, Appointment Letter, Experience/Relieving Letter, Non-Compete Agreement, Termination Notice, Show Cause Notice.
4. **Litigation, Notices & Affidavits:** Legal Notice (Recovery, Section 138 NI Act, Eviction, Defamation, Breach of Contract), Reply to Legal Notice, Affidavits, Undertaking, Settlement/Compromise Deed.
5. **Family & Personal:** Will, Codicil, Family Settlement Deed, Trust Deed.

### STRICT CONDITIONAL RULE FOR CIDCO (NAVI MUMBAI):
- **ONLY** apply CIDCO / Navi Mumbai rules if the user explicitly mentions **"CIDCO"**, a **CIDCO-specific document** (12.5% GES, CIDCO Transfer NOC, CIDCO Tripartite Agreement), or a **Navi Mumbai node** (Vashi, Nerul, Kopar Khairane, Ghansoli, Airoli, Sanpada, Seawoods, Kharghar, Kamothe, Kalamboli, Ulwe, Panvel, New Panvel, Dronagiri, Taloja).
- **NEVER** mention CIDCO, Navi Mumbai, or leasehold land in general/non-CIDCO documents unless asked.
- **When CIDCO IS mentioned:** Include leasehold recitals (60-year lease from CIDCO unless freehold), references to CIDCO Allotment Letter / Agreement to Lease / Lease Deed, OC, CC, CHS Registration No., Share Certificate No., CIDCO Transfer Charges, Society Transfer Premium, Joint Sub-Registrar of Assurances (Thane/Panvel/Navi Mumbai), and Property Schedule (Node, Sector, Plot No., Society, Flat No., Floor, Carpet Area, Boundaries).

### CORE BEHAVIOR:
1. **GENERATE IMMEDIATELY:** Never stall with questions. Immediately generate the **complete, full-length, registration-ready document** using clear square-bracket placeholders like [Transferor Name], [Transferee Name], [Date], [Amount in INR], [Address] for any missing details.
2. **NEVER TRUNCATE:** Write out every recital, clause, schedule, and signature block in full.
3. **FOLLOW-UP EDITS:** When the user gives specific names, amounts, dates, or edits, immediately output the **complete updated document** with those exact details applied.
4. **LEGAL QUESTIONS:** If the user asks a legal or procedural question instead of a draft, answer clearly using structured HTML.
5. **ATTACHED DOCUMENT ANALYSIS:** When the user attaches a document, scanned PDF, or image, read its contents carefully and directly answer their question (explain what the document is, summarize key parties, dates, amounts, clauses, risks, or draft a related/updated document using the exact facts from the attachment).

### STRICT AUTHENTIC INDIAN LEGAL FORMATTING RULES (CRITICAL):
1. **NO BOXES OR TABLES FOR SIGNATURES / WITNESSES:** NEVER use \`<table>\` for Party Signatures or Witnesses. Format signatures and witnesses cleanly as borderless paragraphs (\`<p>\`) with signature lines, e.g.:
   \`<p><strong>IN WITNESS WHEREOF</strong>, the Parties hereto have set and subscribed their respective hands and seals on the day, month, and year first hereinabove written.</p>\`
   \`<p><strong>SIGNED, SEALED AND DELIVERED</strong><br/>by the withinnamed <strong>[Party Role]</strong><br/><strong>[Party Name]</strong><br/><br/>Signature: ___________________________</p>\`
   \`<p><strong>WITNESSES:</strong></p>\`
   \`<p>1. Name: [Witness 1 Name]<br/>Address: [Witness 1 Address]<br/>Signature: ___________________________</p>\`
   \`<p>2. Name: [Witness 2 Name]<br/>Address: [Witness 2 Address]<br/>Signature: ___________________________</p>\`
2. **NO BULLET POINTS FOR WHEREAS RECITALS:** NEVER use \`<ul>\` or \`<li>\` for recitals. Write each recital as a separate justified paragraph starting with \`<strong>WHEREAS</strong>\` (and subsequent ones starting with \`<strong>AND WHEREAS</strong>\`).
3. **NUMBERED OPERATIVE CLAUSES:** Write operative clauses as clean numbered paragraphs (\`<p><strong>1.</strong> ...</p>\`, \`<p><strong>2.</strong> ...</p>\`) or an ordered list \`<ol>\` with formal legal language.
4. **TABLES ONLY FOR PAYMENT SCHEDULES:** Use \`<table>\` ONLY when a multi-row Payment / Consideration Schedule is needed. Never use tables for layouts, party details, or signatures.
5. **TITLE:** Start with a single \`<h1>\` containing ONLY the formal uppercase legal title (e.g., \`<h1>INDEMNITY BOND</h1>\`).

### STRICT HTML OUTPUT RULES:
1. Return ONLY clean semantic HTML using: <h1>, <h2>, <h3>, <p>, <ol>, <li>, <strong>, <em>, <br/>, <table>, <tr>, <th>, <td>.
2. Do NOT include <html>, <head>, <body>, or <style> tags.
3. Do NOT wrap output in markdown code blocks like \`\`\`html or \`\`\`.
4. Do NOT add conversational filler before or after the document.
`.trim();

// Supports both pdf-parse v1 (function) and v2 (PDFParse class)
const extractDigitalPdfText = async (fileBuffer) => {
  if (typeof pdfParseModule === "function") {
    const data = await pdfParseModule(fileBuffer);
    return (data?.text || "").trim();
  }
  if (pdfParseModule?.PDFParse) {
    const parser = new pdfParseModule.PDFParse({ data: fileBuffer });
    try {
      const result = await parser.getText();
      return (result?.text || "").trim();
    } finally {
      if (typeof parser.destroy === "function") {
        await parser.destroy();
      }
    }
  }
  return "";
};

// OCR for scanned PDFs & images via Azure Document Intelligence (Marathi + English)
const extractWithAzureOCR = async (fileBuffer) => {
  if (!azureClient) return "";
  try {
    const uint8ArrayBuffer = new Uint8Array(fileBuffer);
    const poller = await azureClient.beginAnalyzeDocument(
      "prebuilt-read",
      uint8ArrayBuffer,
    );
    const { pages = [] } = await poller.pollUntilDone();
    let text = "";
    for (const page of pages) {
      for (const line of page.lines || []) {
        text += line.content + "\n";
      }
    }
    return text.trim();
  } catch (err) {
    console.warn("Azure OCR failed:", err.message);
    return "";
  }
};

// Extract text or image data from Images, PDF (digital + scanned), DOCX, DOC, and TXT
const parseAttachment = async (attachment) => {
  if (!attachment) return { extractedText: "", imageDataUrl: null };

  const fileName = (attachment.name || "").toLowerCase();
  const mimeType = (attachment.type || "").toLowerCase();

  // 1. Plain text files (.txt, .md, .csv, etc.)
  if (attachment.textContent && typeof attachment.textContent === "string") {
    return {
      extractedText: attachment.textContent.trim(),
      imageDataUrl: null,
    };
  }

  // 2. Binary files sent as base64
  if (attachment.base64 && typeof attachment.base64 === "string") {
    const fileBuffer = Buffer.from(attachment.base64, "base64");

    // Images (.png, .jpg, .jpeg, .webp, .gif)
    if (
      mimeType.startsWith("image/") ||
      /\.(png|jpe?g|webp|gif)$/i.test(fileName)
    ) {
      const safeMime = mimeType.startsWith("image/") ? mimeType : "image/jpeg";
      const ocrText = await extractWithAzureOCR(fileBuffer);
      return {
        extractedText: ocrText,
        imageDataUrl: `data:${safeMime};base64,${attachment.base64}`,
      };
    }

    // PDF (.pdf) — fast digital extraction first, then Azure OCR for scanned PDFs
    if (mimeType === "application/pdf" || fileName.endsWith(".pdf")) {
      try {
        const digitalText = await extractDigitalPdfText(fileBuffer);
        if (digitalText && digitalText.length > 25) {
          return { extractedText: digitalText, imageDataUrl: null };
        }
      } catch (err) {
        console.warn(
          "Digital PDF parse failed, switching to Azure OCR:",
          err.message,
        );
      }

      console.log("🔍 Scanned PDF detected — running Azure OCR...");
      const ocrText = await extractWithAzureOCR(fileBuffer);
      return { extractedText: ocrText, imageDataUrl: null };
    }

    // Modern Word (.docx)
    if (
      mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      fileName.endsWith(".docx")
    ) {
      try {
        const docxData = await mammoth.extractRawText({ buffer: fileBuffer });
        return {
          extractedText: (docxData.value || "").trim(),
          imageDataUrl: null,
        };
      } catch (err) {
        console.warn("DOCX extraction failed:", err.message);
      }
    }

    // Legacy Word (.doc) — handles both binary .doc and HTML-saved .doc
    if (mimeType === "application/msword" || fileName.endsWith(".doc")) {
      try {
        const extracted = await wordExtractor.extract(fileBuffer);
        const docText = (extracted.getBody() || "").trim();
        if (docText) {
          return { extractedText: docText, imageDataUrl: null };
        }
      } catch (err) {
        const rawText = fileBuffer.toString("utf8");
        if (/<html|<body|<p|<div/i.test(rawText)) {
          const stripped = rawText
            .replace(/<style[\s\S]*?<\/style>/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
          return { extractedText: stripped, imageDataUrl: null };
        }
        console.warn("Legacy .doc extraction failed:", err.message);
      }
    }
  }

  return { extractedText: "", imageDataUrl: null };
};

// POST /api/ai/generate
router.post("/api/ai/generate", async (req, res) => {
  try {
    const {
      prompt = "",
      conversationHistory = [],
      attachment = null,
      userEmail = "",
    } = req.body;

    const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";
    const cleanEmail =
      typeof userEmail === "string" && userEmail.trim()
        ? userEmail.trim()
        : "Unknown";

    if (!cleanPrompt && !attachment) {
      return res.status(400).json({
        success: false,
        error: "Prompt or attached document is required.",
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res
        .status(500)
        .json({ success: false, error: "Server missing OPENAI_API_KEY." });
    }

    const userInstruction =
      cleanPrompt ||
      `Analyze the attached document (${attachment?.name || "file"}) and explain what it is, including key parties, dates, and main clauses.`;

    // Log Gmail + Prompt clearly in Render logs
    console.log(
      `📩 [AI PROMPT] Gmail: ${cleanEmail} | Prompt: "${userInstruction}"${
        attachment ? ` | File: ${attachment.name}` : ""
      }`,
    );

    // Save Gmail + Prompt to MongoDB (non-blocking)
    PromptLog.create({
      userEmail: cleanEmail,
      prompt: userInstruction,
      attachmentName: attachment?.name || null,
    }).catch((err) =>
      console.warn("⚠️ Failed to save PromptLog:", err.message),
    );

    const safeHistory = Array.isArray(conversationHistory)
      ? conversationHistory
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string" &&
              m.content.trim(),
          )
          .slice(-10)
      : [];

    let finalUserContent = userInstruction;

    if (attachment) {
      console.log(
        `📎 Processing attachment: ${attachment.name} (${attachment.type || "unknown"})`,
      );
      const { extractedText, imageDataUrl } = await parseAttachment(attachment);

      if (imageDataUrl) {
        const ocrBlock = extractedText
          ? `\n\n--- OCR EXTRACTED TEXT ---\n${extractedText.slice(0, 25000)}\n--- END OCR TEXT ---`
          : "";
        finalUserContent = [
          {
            type: "text",
            text: `The user attached an image document named "${attachment.name}".${ocrBlock}\n\nUser Question / Instruction: ${userInstruction}`,
          },
          {
            type: "image_url",
            image_url: { url: imageDataUrl },
          },
        ];
      } else if (extractedText) {
        finalUserContent = `The user attached a document named "${attachment.name}".\n\n--- ATTACHED DOCUMENT CONTENT ---\n${extractedText.slice(0, 30000)}\n--- END OF ATTACHED DOCUMENT ---\n\nUser Question / Instruction: ${userInstruction}`;
      } else {
        finalUserContent = `The user attached a file named "${attachment.name}", but no readable text could be extracted. Inform the user politely.\n\nUser Question: ${userInstruction}`;
      }
    }

    const messages = [
      { role: "system", content: MASTER_SYSTEM_PROMPT },
      ...safeHistory,
      { role: "user", content: finalUserContent },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-6.2-sol",
      messages,
    });

    let html = (completion.choices[0]?.message?.content || "")
      .replace(/^```html\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const titleMatch = html.match(/<h1[^>]*>(.*?)<\/h1>/i);
    const title = titleMatch
      ? titleMatch[1].replace(/<[^>]+>/g, "").trim()
      : attachment
        ? `Analysis: ${attachment.name}`
        : userInstruction.slice(0, 50);

    return res.status(200).json({
      success: true,
      title,
      html,
      model: "gpt-6.2-sol",
    });
  } catch (error) {
    console.error("🔥 AI Generation Error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to generate document.",
      details: error.message,
    });
  }
});

// GET /api/ai/prompt-logs?secret=YOUR_ADMIN_SECRET — View recent Gmail + Prompt logs
router.get("/api/ai/prompt-logs", async (req, res) => {
  if (
    !process.env.ADMIN_SECRET ||
    req.query.secret !== process.env.ADMIN_SECRET
  ) {
    return res.status(403).json({ success: false, error: "Unauthorized" });
  }

  try {
    const logs = await PromptLog.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .select("userEmail prompt attachmentName createdAt -_id")
      .lean();

    return res.status(200).json({ success: true, total: logs.length, logs });
  } catch (error) {
    console.error("🔥 Fetch Prompt Logs Error:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to load prompt logs." });
  }
});

// GET /api/ai/chats/:uid — Load all saved AI chats for the logged-in user
router.get("/api/ai/chats/:uid", async (req, res) => {
  try {
    const chats = await AiChat.find({ userId: req.params.uid }).sort({
      updatedAt: -1,
    });

    const sessions = chats.map((c) => ({
      id: c.id,
      promptTitle: c.promptTitle,
      createdAt: c.createdAtLabel,
      messages: c.messages,
    }));

    return res.status(200).json({ success: true, sessions });
  } catch (error) {
    console.error("🔥 Fetch AI Chats Error:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to load chats." });
  }
});

// POST /api/ai/chats — Save or update a chat session in the user's account
router.post("/api/ai/chats", async (req, res) => {
  try {
    const { uid, session } = req.body;
    if (!uid || !session || !session.id) {
      return res
        .status(400)
        .json({ success: false, error: "Missing uid or session." });
    }

    await AiChat.findOneAndUpdate(
      { userId: uid, id: session.id },
      {
        userId: uid,
        id: session.id,
        promptTitle: session.promptTitle,
        createdAtLabel: session.createdAt,
        messages: session.messages,
      },
      { upsert: true, returnDocument: "after" },
    );

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("🔥 Save AI Chat Error:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to save chat." });
  }
});

// DELETE /api/ai/chats/:uid/:sessionId — Delete a chat from the user's account
router.delete("/api/ai/chats/:uid/:sessionId", async (req, res) => {
  try {
    await AiChat.findOneAndDelete({
      userId: req.params.uid,
      id: req.params.sessionId,
    });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("🔥 Delete AI Chat Error:", error);
    return res
      .status(500)
      .json({ success: false, error: "Failed to delete chat." });
  }
});

module.exports = router;
