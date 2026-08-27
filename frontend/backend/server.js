require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const connectDB = require("./db");
const Agreement = require("./models/agreement");

// Import the new modular files
const autofillRoutes = require("./routes/autofill");
const historyRoutes = require("./routes/history");

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

connectDB();

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

// Tell the server to use the files we created!
app.use(autofillRoutes);
app.use(historyRoutes);

app.get("/", (req, res) => {
  res.send("Backend Running - Clean Modular Setup!");
});

// DRAFT MANAGEMENT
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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
