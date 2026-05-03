# 🎓 EduSync AI — Student Success Kit Generator

> **Designed for Pakistani students and teachers.**
> Paste a YouTube link or PDF text → Get an AI-powered **Summary**, **MCQs**, and **Urdu / Roman Urdu translations** in seconds!

---

## 📋 Table of Contents

1. [What is EduSync AI?](#-what-is-edusync-ai)
2. [How It Works](#-how-it-works)
3. [Features](#-features)
4. [Tech Stack](#-tech-stack)
5. [Project Structure](#-project-structure)
6. [Prerequisites](#-prerequisites-things-you-need-before-starting)
7. [Setup & Installation](#-setup--installation-step-by-step)
8. [Environment Variables](#-environment-variables)
9. [Running the App](#-running-the-app)
10. [API Endpoints](#-api-endpoints)
11. [Common Errors & Fixes](#-common-errors--fixes)
12. [FAQ](#-faq)

---

## 📖 What is EduSync AI?

EduSync AI is a **full-stack web application** that converts educational content into a **"Student Success Kit"** using Google Gemini AI. Think of it as your personal AI study assistant!

**You give it:**
- 🎬 A YouTube video link (lecture, tutorial, etc.)
- 📄 Pasted text from a PDF

**It gives you:**
- ✅ A bullet-point **Summary** of key concepts
- 📝 **Multiple Choice Questions (MCQs)** with answers & explanations
- 🇵🇰 **Urdu translation** (Nastaleeq script)
- 🔤 **Roman Urdu translation** (easy Roman Urdu)

---

## ⚙️ How It Works

```
User submits YouTube URL or PDF text
        ↓
API creates a "Kit" record (status: processing)
        ↓
Google Gemini AI analyzes the content
        ↓
AI generates: Summary + MCQs + Urdu + Roman Urdu
        ↓
Kit is saved to database (status: completed)
        ↓
Frontend polls every 2 seconds and shows the result
```

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎬 YouTube to Kit | Paste any YouTube URL and get a complete study kit |
| 📄 PDF to Kit | Paste text from a PDF for the same AI analysis |
| 🧠 AI Summaries | Clean bullet-point summaries of key concepts |
| ❓ MCQs | 5–8 multiple choice questions with explanations |
| 🇵🇰 Urdu Translation | Urdu (Nastaleeq) translation of the summary |
| 🔤 Roman Urdu | Roman Urdu version for easier reading |
| 📊 Dashboard Stats | See total kits, completed kits, and source types |
| 🗑️ Delete Kits | Remove any kit you no longer need |

---

## 🛠️ Tech Stack

This project uses **JavaScript/TypeScript** everywhere — no Python needed!

| Layer | Technology |
|---|---|
| **Frontend** | React 19 + Vite 7 + Tailwind CSS 4 |
| **Backend (API)** | Node.js + Express 5 |
| **Database** | PostgreSQL + Drizzle ORM |
| **AI** | Google Gemini 2.5 Flash |
| **Language** | TypeScript 5.9 |
| **Package Manager** | pnpm (Workspaces / Monorepo) |
| **Validation** | Zod v4 |
| **API Codegen** | Orval (from OpenAPI spec) |
| **HTTP Client** | TanStack React Query |
| **UI Components** | Radix UI + shadcn/ui |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |

---

## 📁 Project Structure

```
edusync-ai/                        ← Root of the monorepo
├── artifacts/
│   ├── edusync-ai/                ← 🖥️  Frontend (React + Vite)
│   │   ├── src/
│   │   │   ├── pages/             ← Page components (Home, etc.)
│   │   │   ├── components/        ← Reusable UI components
│   │   │   ├── hooks/             ← Custom React hooks
│   │   │   └── App.tsx            ← Main app entry point
│   │   ├── index.html
│   │   └── vite.config.ts
│   │
│   └── api-server/                ← 🔧  Backend API (Express)
│       └── src/
│           ├── routes/
│           │   ├── kits.ts        ← Kit CRUD + AI processing logic
│           │   └── stats.ts       ← Dashboard statistics route
│           ├── app.ts             ← Express app setup
│           └── index.ts           ← Server entry point
│
├── lib/
│   ├── api-spec/
│   │   └── openapi.yaml           ← 📋  API contract (source of truth)
│   ├── api-client-react/          ← Auto-generated React Query hooks
│   ├── api-zod/                   ← Auto-generated Zod validation schemas
│   ├── db/
│   │   └── src/schema/
│   │       └── kits.ts            ← 🗄️  Database table schema
│   └── integrations-gemini-ai/    ← 🤖  Gemini AI client
│
├── scripts/                       ← Helper scripts
├── package.json                   ← Root workspace config
├── pnpm-workspace.yaml            ← Monorepo workspace definition
└── tsconfig.json                  ← TypeScript base config
```

---

## 📦 Prerequisites (Things You Need Before Starting)

Before running this project, make sure you have the following installed on your computer:

### 1. ✅ Node.js (version 18 or higher, ideally v20+)
- Download from: https://nodejs.org/
- After installing, verify by opening your terminal and running:
  ```bash
  node --version
  ```
  You should see something like `v20.x.x` or `v22.x.x`.

### 2. ✅ pnpm (Package Manager)
This project uses `pnpm` instead of `npm`. Install it globally:
```bash
npm install -g pnpm
```
Verify:
```bash
pnpm --version
```

### 3. ✅ PostgreSQL Database
You need a running PostgreSQL database. Choose one option:

**Option A — Local Installation (Recommended for beginners):**
- Download from: https://www.postgresql.org/download/
- Install and note your **username**, **password**, and **port** (default is `5432`)
- Create a new database called `edusync`:
  ```sql
  CREATE DATABASE edusync;
  ```

**Option B — Free Cloud Database (Easiest!):**
- Sign up at https://neon.tech (free tier available)
- Create a new project → copy the connection string

### 4. ✅ Google Gemini API Key
- Go to: https://aistudio.google.com/app/apikey
- Sign in with your Google account
- Click **"Create API Key"** → copy and save it

### 5. ✅ Git (Optional but recommended)
- Download from: https://git-scm.com/

---

## 🚀 Setup & Installation (Step by Step)

Follow these steps **in order**. Don't skip any!

### Step 1 — Get the Project Files

If you have Git installed:
```bash
git clone <your-repository-url>
cd edusync-ai
```

Or simply download and extract the ZIP file, then open a terminal inside the `edusync-ai` folder.

---

### Step 2 — Create the `.env` File

The app needs some secret keys to work. Create a file named `.env` in the **root** of the project (`edusync-ai/.env`):

```bash
# Create the .env file (Windows PowerShell)
New-Item -Name ".env" -ItemType File

# Or on Mac/Linux
touch .env
```

Then open the `.env` file with any text editor (Notepad, VS Code, etc.) and paste this:

```env
# ─── Database ─────────────────────────────────────────────────────────────────
# Replace with your own PostgreSQL connection string
# Format: postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE_NAME
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/edusync

# ─── Google Gemini AI ─────────────────────────────────────────────────────────
# Your Google Gemini API Key from https://aistudio.google.com/app/apikey
AI_INTEGRATIONS_GEMINI_API_KEY=your_gemini_api_key_here

# Optional: Gemini base URL (leave blank unless you have a custom proxy)
AI_INTEGRATIONS_GEMINI_BASE_URL=

# ─── Session ──────────────────────────────────────────────────────────────────
# A random string for session security — just type any random characters
SESSION_SECRET=my_super_secret_random_string_123
```

> ⚠️ **Important:** Never share your `.env` file or commit it to GitHub. The `.gitignore` file already excludes it.

---

### Step 3 — Install All Dependencies

In your terminal, from the `edusync-ai` root folder, run:

```bash
pnpm install
```

This will install all packages for the frontend, backend, and all shared libraries. It may take a few minutes the first time.

✅ You should see `Done` with no errors.

---

### Step 4 — Push the Database Schema

This step creates the required tables in your PostgreSQL database:

```bash
pnpm --filter @workspace/db run push
```

> 💡 This reads your `DATABASE_URL` from `.env` and creates the `kits`, `conversations`, and `messages` tables automatically.

You should see a confirmation that the schema was applied.

---

### Step 5 — You're Ready! 🎉

Move on to the [Running the App](#-running-the-app) section below.

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ Yes | PostgreSQL connection string |
| `AI_INTEGRATIONS_GEMINI_API_KEY` | ✅ Yes | Your Google Gemini API key |
| `AI_INTEGRATIONS_GEMINI_BASE_URL` | ❌ Optional | Custom Gemini proxy URL (leave blank) |
| `SESSION_SECRET` | ✅ Yes | Any random string for session security |

---

## ▶️ Running the App

You need to run **two servers** at the same time — the backend API and the frontend. Open **two separate terminal windows**.

### Terminal 1 — Start the Backend API Server

```bash
pnpm --filter @workspace/api-server run dev
```

The API server will start on **http://localhost:3000** (or the port shown in the terminal).

You should see output like:
```
{"level":30,"msg":"Server listening on port 3000"}
```

---

### Terminal 2 — Start the Frontend (React App)

```bash
pnpm --filter @workspace/edusync-ai run dev
```

The frontend will start on **http://localhost:5173**.

Open your browser and go to: **http://localhost:5173** 🎉

---

### Alternative — Build for Production

If you want to build the optimized production version:

```bash
pnpm run build
```

---

## 📡 API Endpoints

The API runs at `http://localhost:3000/api` by default.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/healthz` | Check if server is running |
| `GET` | `/api/kits` | Get all generated kits |
| `POST` | `/api/kits` | Create a new kit (triggers AI processing) |
| `GET` | `/api/kits/:id` | Get a single kit by ID |
| `DELETE` | `/api/kits/:id` | Delete a kit |
| `GET` | `/api/stats` | Get dashboard statistics |

### Example: Create a Kit from YouTube

```bash
curl -X POST http://localhost:3000/api/kits \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Study Kit",
    "sourceType": "youtube",
    "sourceUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  }'
```

### Example: Create a Kit from PDF Text

```bash
curl -X POST http://localhost:3000/api/kits \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Chapter 1 Notes",
    "sourceType": "pdf",
    "pdfText": "Photosynthesis is the process by which plants..."
  }'
```

---

## ❌ Common Errors & Fixes

### ❓ `pnpm: command not found`
**Fix:** Install pnpm first:
```bash
npm install -g pnpm
```

---

### ❓ `Error: connect ECONNREFUSED 127.0.0.1:5432`
**Cause:** PostgreSQL is not running.

**Fix (Windows):** Open Services (`Win + R` → type `services.msc`) and start the `postgresql-x64-xx` service.

**Fix (Mac):**
```bash
brew services start postgresql
```

---

### ❓ `Error: DATABASE_URL is not set`
**Fix:** Make sure your `.env` file exists in the root folder and has the correct `DATABASE_URL`.

---

### ❓ `relation "kits" does not exist`
**Cause:** Database tables haven't been created yet.

**Fix:** Run the database push command:
```bash
pnpm --filter @workspace/db run push
```

---

### ❓ `Kit status stuck on "processing"`
**Cause:** The Gemini API key might be invalid or the video URL is not accessible by Gemini.

**Fix:**
1. Check that `AI_INTEGRATIONS_GEMINI_API_KEY` is correct in your `.env`
2. Make sure the YouTube video is public (not private or age-restricted)
3. Check the terminal running the API server for detailed error logs

---

### ❓ `Port 5173 already in use`
**Fix:** Stop the other process using that port, or change the Vite port:
```bash
pnpm --filter @workspace/edusync-ai run dev -- --port 3001
```

---

## ❓ FAQ

**Q: Is this free to use?**
A: Yes! Google Gemini has a generous free tier. PostgreSQL is free. Everything else is open source.

**Q: Which YouTube videos does it support?**
A: Any **public** YouTube video. Private, unlisted, or age-restricted videos may not work.

**Q: How long does it take to generate a kit?**
A: Usually 15–45 seconds depending on the video length and Gemini API response time.

**Q: Can I use this without a database?**
A: No, the database is required to store and retrieve kits.

**Q: What if I'm on Windows?**
A: This project works on Windows, Mac, and Linux. Just make sure Node.js and pnpm are installed.

**Q: Can I deploy this online?**
A: Yes! You can deploy the backend on Railway, Render, or Fly.io, and the frontend on Vercel or Netlify. Make sure to set the environment variables on your hosting platform.

---