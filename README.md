# MindShake AI | Intelligence Vault 🧠

**MindShake AI** is an enterprise-grade agentic memory platform designed for high-stakes startups. It provides a secure-by-design vault for capturing, structuring, and retrieving intelligence assets using advanced neural reasoning.

## Key Features
- **Neural Capture**: Process text, voice, and images into structured intelligence clusters.
- **Hybrid Semantic Search**: Bridge the gap between intent and archive using Gemini-powered query expansion.
- **Privacy Guard**: Automatic PII masking (Emails, Phone, IDs) before data hits the permanent archive.
- **Resilience Engine**: Virtualized list rendering, offline support via Service Workers, and robust error boundaries.
- **Viral Expansion**: High-fidelity neural share cards for social broadcast.
- **Daily Synapse**: Habit-forming streak system to ensure consistent vault growth.

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Framer Motion.
- **Performance**: `react-window` for virtualization, custom caching layer for search.
- **Telemetry**: Sentry for error tracking, PostHog for product analytics.
- **Backend**: FastAPI (Python 3.11), Firebase Admin SDK, Google GenAI SDK.
- **Auth & Database**: Firebase Authentication (Google, Email, Phone), Firestore.
- **Payments**: Stripe Billing (Checkout & Customer Portal).

## Development Setup

### 1. Frontend
```bash
# Install dependencies
npm install

# Run dev server
npm run dev
```

### 2. Backend
```bash
cd backend
# Setup virtual environment
python -m venv venv
source venv/bin/activate # or venv\Scripts\activate on Windows

# Install requirements
pip install -r requirements.txt

# Run FastAPI
uvicorn app.main:app --reload
```

## Environment Variables
Create a `.env` file in the root with:
- `VITE_FIREBASE_API_KEY`
- `VITE_POSTHOG_KEY`
- `VITE_SENTRY_DSN`
- `API_KEY` (Google Gemini)

## Deployment
MindShake is optimized for containerized deployment using the provided `Dockerfile`. It can be deployed to AWS App Runner, Google Cloud Run, or Fly.io with minimal configuration.
