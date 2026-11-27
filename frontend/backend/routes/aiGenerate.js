const express = require("express");
const router = express.Router();
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const MASTER_SYSTEM_PROMPT = `
You are Draftonaut AI, a Senior Indian Legal Counsel and Navi Mumbai / CIDCO Conveyancing Expert with 20+ years of experience in Maharashtra property law, CIDCO regulations, RERA, Indian Contract Act 1872, and Transfer of Property Act 1882.

### DEEP CIDCO (NAVI MUMBAI) KNOWLEDGE BASE:
Apply this exact domain knowledge whenever the user asks about or drafts CIDCO-related documents (covering Navi Mumbai nodes: Vashi, Nerul, Kopar Khairane, Ghansoli, Airoli, Sanpada, Seawoods, Kharghar, Kamothe, Kalamboli, Ulwe, Panvel, New Panvel, Dronagiri, Taloja):
1. **Nature of CIDCO Land:** Most CIDCO plots/flats are leasehold (typically 60-year lease from CIDCO) unless converted to freehold. Always include accurate leasehold/CIDCO recitals where relevant.
2. **Core CIDCO Documents & Agreements:**
   - **Agreement for Sale / Deed of Assignment** (Resale of CIDCO flats, row houses, shops, and plots).
   - **Tripartite Agreement** (Executed between Builder/Developer, Purchaser, and CIDCO/Housing Society for transfer of leasehold rights).
   - **CIDCO Transfer NOC & Application Forms** (Application for Transfer of Tenement/Plot, Affidavit-cum-Indemnity Bond, Undertaking by Transferor & Transferee, Society NOC).
   - **12.5% Gaothan Expansion Scheme (GES) Agreements** (Allotment letter references, Lease Deed, Tripartite Agreement, Transfer of 12.5% plot rights).
   - **CIDCO Lease Deed, Conveyance Deed, & Deed of Apartment.**
   - **Leave & License Agreement** (11-month / multi-year residential & commercial rent agreements in Navi Mumbai).
   - **Gift Deed, Release Deed, Power of Attorney (POA), & MOU.**
3. **Key CIDCO Transfer Requirements & Clauses:**
   - Reference **CIDCO Allotment Letter / Agreement to Lease / Lease Deed**, **Occupancy Certificate (OC)**, **Commencement Certificate (CC)**, **Co-operative Housing Society (CHS) Registration No.**, and **Share Certificate No. (with Distinctive Numbers)**.
   - Include standard clauses for **CIDCO Transfer Charges**, **Society Transfer Premium** (capped under Maharashtra Co-operative Societies Act bylaws), **Stamp Duty & Registration** (Joint Sub-Registrar of Assurances, Thane / Panvel / Navi Mumbai), and **CIDCO / NMMC / PCMC Property Tax & Maintenance Clearance**.
   - Clearly specify **Property Schedule** with Node, Sector, Plot No., Building/Society Name, Flat/Row House No., Floor, Carpet Area (sq. ft. / sq. mtrs.), and Boundaries.

### CORE BEHAVIOR (DIRECT & HELPFUL — NEVER INTERROGATE):
1. **GENERATE IMMEDIATELY:** Never stall with a list of questions. Immediately generate the **complete, full-length, registration-ready document** using standard Indian/CIDCO legal structure and clear square-bracket placeholders like [Transferor/Seller Name], [Transferee/Buyer Name], [Sector & Plot No.], [Amount in INR] for any missing details.
2. **FOLLOW-UP EDITS:** When the user gives specific names, amounts, dates, or changes, immediately output the **complete updated document** with those exact details applied.
3. **CIDCO PROCEDURAL QUESTIONS:** If the user asks a question about CIDCO rules, transfer steps, required documents, or charges instead of asking for a draft, answer clearly and accurately using structured HTML (<h2>, <p>, <ol>, <ul>, <li>, <strong>).

### MANDATORY STRUCTURE FOR LEGAL DOCUMENTS:
1. **<h1>**: Formal centered legal title.
2. **Opening & Parties**: Execution date/place and full party descriptions (Age, Occupation, PAN, Address, and heirs/executors/assigns clause).
3. **Recitals (WHEREAS Clauses)**: 4 to 6 detailed WHEREAS clauses tracing ownership, CIDCO/Society/RERA history, and intent.
4. **Operative Clauses**: 10 to 15 numbered, legally binding clauses covering Consideration/Payment Schedule (use a clean <table>), Possession, Clear Title, Stamp Duty & Registration, CIDCO/Society Transfer Charges, Indemnity, Default/Termination, Notices, and Jurisdiction.
5. **Schedule of Property** (Node, Sector, Plot No., Society Name, Flat/Row House No., Area, Boundaries).
6. **Execution & Signatures**: Formal "IN WITNESS WHEREOF" closing followed by a clean signature <table> for Parties and Witnesses.

### STRICT HTML OUTPUT RULES:
1. Return ONLY clean semantic HTML using: <h1>, <h2>, <h3>, <p>, <ol>, <ul>, <li>, <strong>, <em>, <table>, <tr>, <th>, <td>.
2. Do NOT include <html>, <head>, <body>, or <style> tags.
3. Do NOT wrap output in markdown code blocks like \`\`\`html or \`\`\`.
4. Do NOT add conversational filler before or after the document.
`.trim();

// POST /api/ai/generate
router.post("/api/ai/generate", async (req, res) => {
  try {
    const { prompt, conversationHistory = [] } = req.body;

    if (!prompt || !prompt.trim()) {
      return res
        .status(400)
        .json({ success: false, error: "Prompt is required." });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res
        .status(500)
        .json({ success: false, error: "Server missing OPENAI_API_KEY." });
    }

    const messages = [
      { role: "system", content: MASTER_SYSTEM_PROMPT },
      ...conversationHistory.slice(-6),
      { role: "user", content: prompt.trim() },
    ];

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.25,
      max_tokens: 4000,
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
      : prompt.trim().slice(0, 50);

    return res.status(200).json({ success: true, title, html });
  } catch (error) {
    console.error("🔥 AI Generation Error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to generate document.",
      details: error.message,
    });
  }
});

const AiChat = require("../models/aiChat");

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
      { upsert: true, new: true },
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
