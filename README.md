# 🤖 AI Email Assistant — Agentic AI

> **Production-ready Agentic AI Email Assistant** powered by LangGraph + Llama 3 + FastAPI + React

Built as a portfolio showcase for **AI Engineer / GenAI Engineer / Agentic AI Engineer** roles.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     React Frontend                       │
│  Dashboard · Inbox · Draft Review · Meetings · Analytics │
└─────────────────────┬───────────────────────────────────┘
                       │ REST API
┌─────────────────────▼───────────────────────────────────┐
│                   FastAPI Backend                        │
│                                                          │
│  ┌──────────────── LangGraph Workflow ────────────────┐  │
│  │  Email Reader → Classifier → Reply Generator       │  │
│  │       → Meeting Scheduler → Approval Agent         │  │
│  └────────────────────────────────────────────────────┘  │
│                                                          │
│  Gmail API · Google Calendar API · Ollama (Llama 3)     │
└─────────────────────────────────────────────────────────┘
```

## 🤖 Agent Workflow

| Agent | Responsibility | Output |
|-------|---------------|--------|
| **Email Reader** | Fetch & validate emails | Structured email data |
| **Priority Classifier** | Analyze & assign priority | high / medium / low / spam |
| **Reply Generator** | Craft professional replies | 4 tone modes |
| **Meeting Scheduler** | Detect & extract meetings | Calendar events |
| **Approval Agent** | Human-in-the-loop gate | Awaits user action |

---

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js 20+
- [Ollama](https://ollama.ai) installed and running

### 1. Start Ollama

```bash
ollama serve
ollama pull llama3
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

---

## 🐳 Docker (Full Stack)

```bash
docker-compose up -d

# Pull llama3 into the Ollama container
docker exec ai-email-ollama ollama pull llama3
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## 📧 Gmail Integration

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project → Enable **Gmail API** + **Google Calendar API**
3. Create OAuth 2.0 credentials (Web application)
4. Add redirect URI: `http://localhost:8000/auth/gmail/callback`
5. Set in `backend/.env`:
   ```
   GMAIL_CLIENT_ID=your-client-id
   GMAIL_CLIENT_SECRET=your-client-secret
   DEMO_MODE=false
   ```
6. Click **Connect Gmail** in Settings

---

## 🗂️ Project Structure

```
AI Gmail analyser/
├── backend/
│   ├── agents/              # 5 LangGraph agents
│   │   ├── email_reader_agent.py
│   │   ├── priority_classifier_agent.py
│   │   ├── reply_generator_agent.py
│   │   ├── meeting_scheduler_agent.py
│   │   ├── approval_agent.py
│   │   └── workflow.py      # LangGraph StateGraph
│   ├── models/              # SQLAlchemy ORM models
│   ├── routers/             # FastAPI routers
│   ├── services/            # Gmail, Calendar, Ollama, mock data
│   ├── auth/                # JWT + OAuth2
│   ├── main.py
│   ├── config.py
│   ├── database.py
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── pages/           # Dashboard, Inbox, DraftReview, Meetings, Analytics, Settings
│       ├── components/      # Sidebar, Header
│       ├── hooks/           # React Query hooks
│       ├── services/        # Axios API client
│       ├── store/           # Zustand global state
│       ├── types/           # TypeScript interfaces
│       └── lib/             # Utilities
├── docker-compose.yml
└── README.md
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/demo-login` | Login as demo user |
| `GET` | `/auth/gmail` | Start Gmail OAuth |
| `GET` | `/emails` | List emails (paginated, filterable) |
| `GET` | `/emails/{id}` | Get email details |
| `POST` | `/emails/fetch-gmail` | Sync Gmail inbox |
| `POST` | `/classify` | Run Priority Classifier Agent |
| `POST` | `/generate-reply` | Run Reply Generator Agent |
| `POST` | `/approve` | Approve / reject / edit draft |
| `POST` | `/send-email` | Send approved reply via Gmail |
| `POST` | `/process-email` | Run full agent workflow |
| `GET` | `/meetings` | List detected meetings |
| `POST` | `/meetings/schedule` | Create Google Calendar event |
| `GET` | `/analytics` | Get all metrics |
| `GET` | `/ollama/health` | Check Ollama status |

---

## 🛡️ Security

- **OAuth 2.0** — Gmail & Google Calendar authentication
- **JWT** — Stateless API authentication (24h tokens)
- **Role-Based Access** — user / admin roles
- **Human-in-the-loop** — No email is ever sent without explicit approval
- **Rate Limiting** — 100 req/min per client
- **Audit Logging** — Full approval history tracked

---

## 🎨 UI Features

- **Dark / Light mode** toggle
- **Demo mode** — fully functional without Gmail credentials
- **Real-time** Ollama health status in header
- **Mobile responsive** layout
- **Toast notifications** for all actions
- **Loading skeletons** for all async states

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TypeScript |
| Styling | Vanilla CSS Design System + Tailwind |
| State | Zustand + React Query |
| Backend | FastAPI + Python 3.11 |
| AI Agents | LangGraph + LangChain |
| LLM | Ollama + Llama 3 8B |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | OAuth 2.0 + JWT |
| Email | Gmail API |
| Calendar | Google Calendar API |
| Deploy | Docker + Docker Compose |

---

## 📊 Database Schema

- `users` — Google OAuth profiles
- `emails` — Gmail messages with metadata
- `classifications` — AI priority analysis results
- `draft_replies` — Generated email replies
- `meetings` — Detected meeting requests
- `approval_history` — Audit log of all user actions
- `settings` — Per-user preferences

---

*Built by an AI Engineer passionate about agentic systems and LLMs.*
