# 🦙 SuperLlama UI

> A fast, user-friendly, and customizable local AI chat interface — powered by **Ollama** and **LangChain**.

![SuperLlama Banner](https://img.shields.io/badge/Powered%20by-Ollama-blue?style=for-the-badge&logo=llama)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite)

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 💬 **Streaming Chat** | AI responses rendered in real-time (token by token) |
| 🧠 **Thinking Mode** | Visualize the AI model's reasoning process |
| 📄 **PDF Upload** | Upload PDF documents for analysis |
| 🖼️ **Image Input** | Send images directly in the chat |
| 🔢 **LaTeX / Math** | Math equation support via KaTeX |
| 📚 **Chat Sessions** | Save & manage multiple conversation sessions |
| 🔍 **Tavily Search** | Live web search directly from the chat |
| ⚙️ **Flexible Settings** | Switch models & Ollama URL without restarting |
| 🗄️ **ChromaDB** | Vector storage for RAG (Retrieval Augmented Generation) |
| 🎓 **Model Training** | Fine-tune custom models directly from the UI |

---

## 🏗️ Architecture

```
superllama-ui/
├── src/
│   ├── App.tsx                 # Main component & chat logic
│   ├── config.ts               # API base URL configuration
│   ├── main.tsx                # React entry point
│   ├── index.css               # Global styles
│   └── components/
│       ├── Navbar.tsx          # Top navigation bar
│       ├── NavbarBottom.tsx    # Chat input bar
│       ├── Sidebar.tsx         # Chat session panel
│       ├── SettingsModal.tsx   # Settings modal
│       ├── PdfUploadModal.tsx  # PDF upload modal
│       └── ModelTrainingModal.tsx # Model training modal
├── public/
├── .env.example                # Environment variable template
├── vite.config.ts              # Vite configuration
├── netlify.toml                # Netlify configuration
└── package.json
```

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Ollama](https://ollama.com/) installed & running
- (Optional) [ChromaDB](https://www.trychroma.com/) for RAG
- (Optional) [MySQL](https://www.mysql.com/) for data storage

### 1. Clone & Install

```bash
git clone https://github.com/amirulasraf89/superllama-ui.git
cd superllama-ui
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit the `.env` file with your settings:

```env
# Frontend URL (auto-filled by Cloud Run / Netlify)
APP_URL="http://localhost:5173"

# Ollama
VITE_OLLAMA_URL="http://localhost:11434"
VITE_OLLAMA_MODEL="llama3"

# MySQL (optional)
DB_HOST="localhost"
DB_PORT="3306"
DB_USERNAME="root"
DB_PASSWORD=""
DB_NAME="superllama"

# ChromaDB (optional)
CHROMA_URL="http://localhost:8000"

# Tavily Search API (optional)
TAVILY_API_KEY=""
```

### 3. Make Sure Ollama is Running

```bash
# Pull your desired model
ollama pull llama3

# Or use other models such as:
ollama pull gemma3
ollama pull mistral
ollama pull deepseek-r1
```

### 4. Run the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🌐 Deploy to Netlify

### Build Settings

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Publish directory | `dist` |

### Environment Variables (Netlify Dashboard)

```
VITE_API_BASE = https://your-api-tunnel.example.com
```

> **Note:** Netlify has a **26-second** timeout for SSE/streaming responses. Make sure your backend API is reached via `VITE_API_BASE` and not through Netlify Functions.

---

## 🔧 Tech Stack

### Frontend
- **React 19** — UI framework
- **TypeScript** — Type safety
- **Tailwind CSS v4** — Styling
- **Vite 6** — Build tool & dev server

### AI & Backend
- **Ollama** — Run LLMs locally
- **LangChain** — AI orchestration (chains, agents, RAG)
- **ChromaDB** — Vector database for RAG
- **Tavily** — Web search API

### Data
- **MySQL + TypeORM** — Structured data storage
- **IndexedDB (idb-keyval)** — Browser-side session storage

### UI Libraries
- **react-markdown** — Markdown rendering
- **KaTeX + remark-math** — Math equations
- **Tesseract.js** — OCR for images
- **pdf-parse + pdfjs-dist** — PDF processing
- **Lucide React** — Icons

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health check |
| `POST` | `/api/chat` | Send a message (streaming SSE) |
| `POST` | `/api/context/clear` | Clear backend context memory |
| `POST` | `/api/pdf/upload` | Upload & process a PDF |

---

## 🛡️ Security

- The `.env` file is **never** pushed to Git (protected by `.gitignore`)
- All API keys are stored in local environment or Netlify Environment Variables
- Use `.env.example` as a reference — **never** put real values there

---

## 📝 License

This project is for personal / learning use.

---

<div align="center">
  <p>Built with ❤️ by <strong>Amirul Asraf</strong></p>
  <p>
    <a href="https://github.com/amirulasraf89">GitHub</a> •
    <a href="https://merakistore.app">MerakiStore</a>
  </p>
</div>
