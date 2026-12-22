# Financial Literacy Assistant

The Financial Literacy Assistant is a complete full-stack web application designed to help users understand and manage their financial concepts. Learn about saving, budgeting, debt management, and investing in an interactive environment with the help of an AI-powered chatbot!

## Features
- **Dashboard**: Get a complete overview of your income, expenses, savings, and overall financial health.
- **Budget Planner**: Track and categorize your income and expenses.
- **Savings Goals Tracker**: Setup milestones and easily track funding progress visually.
- **Debt Management**: Log liabilities, track EMI, and view remaining balance visually.
- **AI Financial Advisor**: Chat with an AI bot equipped to help manage your finances effectively.

## Tech Stack
- Frontend: React + Vite, Tailwind CSS, Recharts, React Router
- Backend: Node.js, Express, MongoDB (Mongoose)
- Others: Docker, Docker Compose, JWT Authentication, bcrypt, OpenAI API

## Quick Start (with Docker)
1. Provide your OpenAI API key in `docker-compose.yml` (replace `your_openai_api_key_here`). Setup any other env var like your mock JWT Secret.
2. Ensure Docker Desktop is running.
3. Start the application:
   ```bash
   cd financial-literacy-assistant
   docker-compose up --build -d
   ```
4. Access the web app at `http://localhost:3000`. Backend runs at `http://localhost:5000`.

## Quick Start (Manual Run)
### Backend
1. Go to `server/`
2. Configure `.env`: Use `cp .env.example .env` and update the Mongo URI & OpenAI API key.
3. Install dependencies: `npm install`
4. Run server: `npm run dev`

### Frontend
1. Go to `client/`
2. Install dependencies: `npm install`
3. Start React App: `npm run dev`
4. App will start and redirect directly locally (e.g. `localhost:5173`). Have fun exploring your finances!

## Authentication
Upon login, you'll instantly get access to your dashboard and mock/real data depending on what you've put in. 
Password hashes are safely verified, keeping it totally clean and efficient!
