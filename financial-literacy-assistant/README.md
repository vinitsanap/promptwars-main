# FinLite — Financial Literacy Assistant

A full-stack personal finance and financial literacy web app with budgeting, savings goals, debt tracking, and an AI advisor powered by Google Gemini and Supabase.

## Features
- **Dashboard**: Overview of total balance, monthly income, expenses by category, and recent transactions.
- **Budget Planner**: Add and delete income/expense transactions.
- **Savings Goals**: Create financial goals and track funding progress visually.
- **Debt Management**: Log loans/liabilities, track monthly EMI, and monitor repayment progress.
- **AI Financial Advisor**: Chat with a Gemini-powered assistant with conversation history saved to Supabase.

## Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS, Recharts, React Router, Axios
- **Backend**: Node.js, Express 5
- **Database & Auth**: Supabase (Postgres with Row Level Security + Supabase Auth)
- **AI**: Google Gemini API (`@google/generative-ai`, `gemini-2.5-flash`)

## Project Structure
```text
financial-literacy-assistant/
├── client/                  # React + Vite frontend (port 5173)
│   └── src/
│       ├── components/      # Shared Layout & navigation
│       ├── config/          # Axios API client (with JWT refresh)
│       ├── context/         # AuthContext
│       └── pages/           # Dashboard, Budget, Savings, Debt, Chatbot, Login, Register
└── server/                  # Express API backend (port 5000)
    ├── config/              # Supabase client setup
    ├── controllers/         # Auth, transactions, goals, debts, chat handlers
    ├── middleware/          # JWT auth middleware
    ├── routes/              # REST API routes
    └── supabase/
        └── schema.sql       # Tables, RLS policies, and signup trigger
```

## Setup

### 1. Supabase Database
1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste [`server/supabase/schema.sql`](server/supabase/schema.sql), and run it.
3. *(Optional for local dev)* In **Authentication → Sign In / Providers → Email**, disable **Confirm email** for instant signup.

### 2. Backend (`server/`)
```bash
cd financial-literacy-assistant/server
cp .env.example .env   # Fill in SUPABASE_URL, SUPABASE_ANON_KEY, and GEMINI_API_KEY
npm install
npm run dev
```

### 3. Frontend (`client/`)
```bash
cd financial-literacy-assistant/client
npm install
npm run dev
```

Open **http://localhost:5173**. The Vite dev server proxies `/api` requests to **http://localhost:5000**.

## API Endpoints
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Server, Supabase, and Gemini configuration status |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Sign in and receive JWT + refresh token |
| `POST` | `/api/auth/refresh` | Public | Refresh an expired access token |
| `GET` | `/api/auth/me` | Bearer | Get current user profile |
| `POST` | `/api/auth/logout` | Bearer | Sign out current session |
| `GET / POST / DELETE` | `/api/transactions` | Bearer | Manage income & expense transactions |
| `GET / POST / PATCH / DELETE` | `/api/goals` | Bearer | Manage savings goals |
| `GET / POST / DELETE` | `/api/debts` | Bearer | Manage debts / liabilities |
| `GET / POST` | `/api/chat` | Bearer | Retrieve chat history & send AI prompts |
