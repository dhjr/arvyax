# ArvyaX - AI-Assisted Journal System

An immersive journal system for nature session enthusiasts, featuring AI-powered emotion analysis and mental state insights.

## Features
- Nature-themed premium UI (Forest, Ocean, Mountain themes).
- Real-time LLM Emotion Analysis (Groq / Llama 3).
- Mental health insights and statistics.
- Responsive design with Framer Motion animations.
- Backend rate limiting and analysis caching.

## Tech Stack
- **Frontend**: Next.js, Tailwind CSS, Framer Motion, Lucide React.
- **Backend**: Node.js, Express, MongoDB, Groq AI.

## Prerequisites
- Node.js (v18+)
- MongoDB (running locally or a URI)
- Groq API Key

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your MONGODB_URI and GROQ_API_KEY
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Docker Setup (Bonus)
```bash
docker-compose up --build
```

## API Endpoints
- `POST /api/journal`: Create a new journal entry (triggers AI analysis).
- `GET /api/journal/:userId`: Get all entries for a user.
- `GET /api/journal/insights/:userId`: Get aggregated emotional insights.
- `POST /api/journal/analyze`: Get ad-hoc LLM analysis for text.
