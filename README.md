# 📚 Bindery — Document-Grounded Q&A Assistant

**Bindery** is an intelligent document question-answering platform. Upload your PDFs or text files, select which documents to reference, and get accurate answers sourced directly from your selected materials—with full citations and context.

> *Extract knowledge from your documents with confidence. No hallucinations. No guessing.*

### Tech Stack

- **Frontend**: Next.js 16+ (App Router) + TypeScript + Tailwind CSS + React 19
- **Backend**: Express.js + Node.js 20+
- **AI**: Groq (generation) + Sentence Transformers (local embeddings - 384 dims)
- **Storage**: Pinecone (vector database)

## ✨ Key Features

- 📤 **Easy Upload** — Drag-and-drop or pick PDF/TXT files
- 🎯 **Selective Context** — Choose which documents participate in each question
- 💬 **Intelligent Answers** — Powered by Groq's LLMs with precise source attribution
- 📍 **Citation Blocks** — See exact excerpts from your sources (with file name and chunk index)
- 💾 **Smart Storage** — Browser remembers your file library automatically
- 📱 **Responsive Design** — Works seamlessly on desktop and mobile

## 📋 Prerequisites

Before you begin, ensure you have:

- **Node.js** 20.x or later
- **Groq API Key** — Free tier available at [console.groq.com](https://console.groq.com)
- **Pinecone Account** — Free tier at [console.pinecone.io](https://console.pinecone.io) with a **384-dimensional** index

## 🚀 Quick Start

### Step 1: Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd notebooklm

# Install server dependencies
cd server
npm install

# Install client dependencies  
cd ../client
npm install
```

### Step 2: Get Your API Keys

#### Groq API Key
1. Visit [console.groq.com](https://console.groq.com)
2. Sign up (free)
3. Create an API key in the dashboard
4. Copy the key to `server/.env`

#### Pinecone Setup
1. Go to [console.pinecone.io](https://console.pinecone.io)
2. Create a free account
3. Create a **new index** with:
   - **Dimension**: 384
   - **Metric**: Cosine
   - **Cloud**: AWS (or your preference)
   - **Region**: us-east-1 (or match your region)
4. Copy your API key and index name to `server/.env`

### Step 3: Configure Environment Variables

**`server/.env`** — Create from template or copy example:

```env
# Required API Keys
GROQ_API_KEY=your-groq-api-key-here
PINECONE_API_KEY=your-pinecone-api-key-here
PINECONE_INDEX_NAME=bindery-rag

# Pinecone Configuration (defaults shown)
PINECONE_CLOUD=aws
PINECONE_REGION=us-east-1

# Server Configuration
PORT=3001
FRONTEND_URL=http://localhost:3000
```

**`client/.env.local`**:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
```

### Step 4: Run Locally

**Terminal 1 — Start the API**:
```bash
cd server
npm run dev
# API runs on http://localhost:3001
```

**Terminal 2 — Start the Web UI**:
```bash
cd client
npm run dev
# UI runs on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 💡 How to Use Bindery

1. **Upload Documents** — Use the drop zone or sidebar button to add PDF/TXT files
2. **Review Library** — Your documents persist in the sidebar
3. **Select Sources** — Check which documents to include in your question
4. **Ask Questions** — Type naturally; Bindery answers from selected sources only
5. **Review Citations** — Click "Sources" on each answer to see the exact supporting text

### Example Workflow

```
📄 Upload research_paper.pdf → checked
📄 Upload conference_notes.txt → checked
❓ Ask: "What are the key findings?"
→ Answer with citations pointing to specific chunks in your files
```

## 🔌 HTTP API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/upload` | POST | Upload file (multipart/form-data with field `file`) |
| `/api/chat` | POST | Send question & receive answer with citations |
| `/api/files` | GET | List uploaded documents |
| `/api/files/:fileId` | DELETE | Remove document and vectors |
| `/health` | GET | Server health check |

### Example: Chat Request

```bash
curl -X POST http://localhost:3001/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What is this document about?",
    "selectedFileIds": ["file-id-1", "file-id-2"]
  }'
```

### Example Response

```json
{
  "answer": "Based on your selected documents, the main topic is...",
  "sources": [
    {
      "fileId": "file-id-1",
      "fileName": "research_paper.pdf",
      "chunkIndex": 3,
      "text": "Excerpt from the document...",
      "score": 0.87
    }
  ]
}
```

## 🛠️ File Structure

```
notebooklm/
├── client/                      # Next.js frontend
│   ├── src/
│   │   ├── app/               # App router pages
│   │   ├── components/        # React components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── lib/               # Utilities & types
│   │   └── services/          # API client
│   └── package.json
│
├── server/                      # Express backend
│   ├── controllers/           # Route handlers
│   ├── services/              # Business logic
│   ├── utils/                 # Helpers & env
│   ├── uploads/               # File storage
│   ├── data/                  # File metadata
│   └── package.json
│
└── README.md
```

## ⚙️ Project Architecture

### Data Flow

```
[Client: User Uploads] 
    ↓
[Server: File Processing]
    ├─→ Extract text (PDF parse / TXT read)
    ├─→ Chunk text (semantic splitter)
    ├─→ Embed chunks (local transformers)
    └─→ Store vectors (Pinecone) + metadata
    ↓
[Client: User Asks Question]
    ↓
[Server: Retrieval & Generation]
    ├─→ Embed question (same model)
    ├─→ Search Pinecone (get top-k chunks)
    ├─→ Build context from selected files
    ├─→ Call Groq LLM with context
    └─→ Return answer + source citations
```

### Key Components

- **UploadZone** — File upload UI with validation
- **FileSidebar** — Document library & selection
- **ChatPanel** — Conversation view with citations
- **embeddings Service** — Local transformers for vectors
- **pineconeService** — Vector DB operations
- **chatService** — RAG pipeline orchestration

## 🧪 Testing

```bash
# Run linter
npm run lint

# Build for production
npm run build
```

## 📦 Production Deployment

### Prepare for Deployment

**`server/.env`** (production):
```env
GROQ_API_KEY=<your-production-key>
PINECONE_API_KEY=<your-production-key>
PINECONE_INDEX_NAME=bindery-rag
PINECONE_CLOUD=aws
PINECONE_REGION=<your-region>
PORT=3001
FRONTEND_URL=https://yourdomain.com
```

**`client/.env.local`** (production):
```env
NEXT_PUBLIC_API_BASE_URL=https://api.yourdomain.com
```

### Deployment Options

#### Option 1: Vercel + Render (Recommended for Beginners)

**Deploy Client (Vercel)**:
1. Push code to GitHub
2. Connect to [Vercel](https://vercel.com)
3. Set `NEXT_PUBLIC_API_BASE_URL` environment variable
4. Deploy

**Deploy Server (Render)**:
1. Connect to [Render](https://render.com)
2. Set environment variables (GROQ_API_KEY, PINECONE_*, etc.)
3. Deploy

#### Option 2: Docker + Any Cloud

```dockerfile
# Backend Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY server/ .
RUN npm install --production
EXPOSE 3001
CMD ["npm", "start"]
```

```dockerfile
# Frontend Dockerfile
FROM node:20-alpine as builder
WORKDIR /app
COPY client/ .
RUN npm install && npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
EXPOSE 3000
CMD ["npm", "start"]
```

#### Option 3: Traditional VPS (AWS EC2, DigitalOcean, Linode)

1. SSH into your server
2. Install Node.js 20+
3. Clone repo
4. Set environment variables
5. Run `npm install` in both directories
6. Use PM2 or systemd for process management:

```bash
# Install PM2
npm install -g pm2

# Start server
cd server && pm2 start "npm start" --name "bindery-api"

# Start client
cd ../client && pm2 start "npm start" --name "bindery-web"

# Save PM2 config
pm2 startup && pm2 save
```

## 🔐 Security Best Practices

- ✅ Keep API keys in `.env` files (never commit)
- ✅ Use HTTPS in production
- ✅ Set `FRONTEND_URL` to your production domain (CORS)
- ✅ Rotate Pinecone & Groq keys regularly
- ✅ Monitor file upload sizes (default: 32MB)
- ✅ Implement rate limiting in production

## 📚 Additional Resources

- [Groq Documentation](https://console.groq.com/docs)
- [Pinecone Docs](https://docs.pinecone.io)
- [Next.js Documentation](https://nextjs.org/docs)
- [Express.js Guide](https://expressjs.com)

## 📄 License

ISC

## 🤝 Contributing

Contributions welcome! Please open issues or submit PRs.

---

**Questions?** Check the [API Reference](#-http-api-reference) or open an issue.
      "fileId": "…",
      "fileName": "…",
      "chunkIndex": 0,
      "text": "…",
      "score": 0.87
    }
  ]
}
```

## Architecture (high level)

```text
Browser (Next.js)  →  REST  →  Express
                                  ├── uploads on disk
                                  ├── chunk + embed
                                  ├── Pinecone (search)
                                  └── Groq (answer from context)
```

## QA checklist (manual)

Run **server** and **client** with valid `.env` / `.env.local`.

1. **Wrong / missing API keys** — Temporarily set `GROQ_API_KEY=` or a bad Pinecone key; start the server. Expect a clear startup error or failed requests; restore keys after.
2. **Upload** — Upload a small `.txt` and a `.pdf`; confirm success and no duplicate errors on retry.
3. **Unsupported type** — Try uploading a `.docx` or image; UI should show “Only PDF and TXT”.
4. **Selection** — With two files uploaded, toggle one off; ask a question that only the other file answers; confirm behavior matches selection.
5. **Chat** — Ask a question answerable from text; confirm markdown renders and **Sources** appears when chunks exist.
6. **Delete one** — Remove a single file; confirm it disappears from library and follow-up questions no longer use it.
7. **Clear all** — Use **Clear all**; library and chat history in UI should reset appropriately (server files removed).
8. **Persistence** — Reload the page; file list and checkbox state should match `localStorage` behavior (note: upgrading from older builds may use different storage keys—users may need to re-upload).

## Deploy (outline)

- **API**: Host `server/` (Render, Railway, Fly.io, etc.). Set all server env vars; use the platform’s assigned `PORT` if provided.
- **Frontend**: Host `client/` (Vercel, Netlify, …). Set `NEXT_PUBLIC_API_BASE_URL` to the API’s HTTPS URL.
- **CORS**: Keep `FRONTEND_URL` exactly equal to your deployed frontend origin (scheme + host; path usually omitted).
- **Ephemeral disks**: Default upload storage is local; for production at scale, plan object storage or a persistent volume.

## Project layout

- `client/` — Next.js UI (Bindery branding)
- `server/` — Express API, Multer, LangChain text splitting, embeddings, Groq chat, Pinecone

## License

See repository root or package metadata if specified.
