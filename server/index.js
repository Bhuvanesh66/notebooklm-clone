/**
 * Bindery API Server
 * 
 * Document-grounded Q&A backend
 * - File upload & processing
 * - Vector embeddings via local transformers
 * - Pinecone integration
 * - Groq LLM integration for answer generation
 */

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { PORT, assertEnv, FRONTEND_URL } = require("./utils/env");
const { ensureIndexReady } = require("./services/pineconeService");
const { handleUpload, UPLOAD_ROOT } = require("./controllers/uploadController");
const { handleChat } = require("./controllers/chatController");
const { listFiles, deleteFile } = require("./controllers/filesController");

// Ensure upload directory exists
fs.mkdirSync(UPLOAD_ROOT, { recursive: true });

const app = express();

// CORS configuration - allow only frontend origin
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    optionsSuccessStatus: 200 
  })
);

// Body parser middleware
app.use(express.json({ limit: "20mb" }));

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_ROOT),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname || "") || ".bin";
    cb(null, `${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 32 * 1024 * 1024 }, // 32MB max
  fileFilter: (_req, file, cb) => {
    const name = file.originalname || "";
    const okMime =
      file.mimetype === "application/pdf" ||
      file.mimetype === "text/plain" ||
      file.mimetype === "application/octet-stream";
    const okExt = /\.(pdf|txt)$/i.test(name);
    if ((okMime || okExt) && /\.(pdf|txt)$/i.test(name)) {
      return cb(null, true);
    }
    cb(new Error("Only PDF and TXT files are allowed."));
  },
});

// Health check endpoint
app.get("/health", (_req, res) => {
  res.json({ ok: true, message: "Bindery API is running" });
});

// File upload endpoint
app.post("/api/upload", (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "Upload failed." });
    }
    next();
  });
}, handleUpload);

// Chat endpoint (Q&A with citations)
app.post("/api/chat", handleChat);

// List all uploaded files
app.get("/api/files", listFiles);

// Delete file
app.delete("/api/files/:fileId", deleteFile);

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("Error:", err);
  res.status(500).json({ error: err.message || "Internal server error." });
});

/**
 * Start the server and initialize services
 */
async function start() {
  try {
    // Validate environment variables
    assertEnv();
    
    // Initialize Pinecone index
    await ensureIndexReady();
    
    // Listen for connections
    app.listen(PORT, () => {
      console.log(`✅ Bindery API listening on port ${PORT}`);
      console.log(`📍 Frontend: ${FRONTEND_URL}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

start();
