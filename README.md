# PromptUp — Multi-AI Model Comparison Platform

PromptUp sends one prompt to multiple AI providers concurrently and displays their answers side by side. This is a runnable full-stack starter built with React, Spring Boot, Java, and MySQL.

## Features
- Modern responsive React workspace
- Compare multiple providers in one request
- Concurrent provider calls using Java `CompletableFuture`
- Per-provider latency and error display
- Save successful/partial comparisons to MySQL
- Browse and reopen recent history
- API keys remain on the backend (never put them in React)
- Provider configuration through environment variables

> This is an MVP foundation, not a finished commercial SaaS. Authentication, rate limiting, billing, and production-grade observability should be added before public deployment.

## Requirements
- Java 17+
- Node.js 20+
- MySQL 8+
- Maven 3.9+ (or use your IDE's Maven support)

## 1. Database
Create a database:
```sql
CREATE DATABASE promptup;
```
The backend uses `ddl-auto=update` for local development.

## 2. Configure backend
Copy `backend/.env.example` to `backend/.env` (or export the variables in your terminal). Spring Boot does not automatically load `.env`; export the values or set them in your IDE run configuration.

Required:
- `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
- At least one provider API key

Supported providers:
- `GEMINI_API_KEY` — Google Gemini
- `GROQ_API_KEY` — Groq (OpenAI-compatible API)

Optional:
- `GEMINI_MODEL` (default `gemini-2.0-flash`)
- `GROQ_MODEL` (default `llama-3.3-70b-versatile`)

You can use either provider alone or both. If only one key is configured, the UI will still work with that provider.

## 3. Start backend
```bash
cd backend
mvn spring-boot:run
```
Backend: `http://localhost:8080`

## 4. Start frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend: `http://localhost:5173`

## API
- `GET /api/providers` — list configured providers
- `POST /api/compare` — compare prompt across selected providers
- `GET /api/history` — latest 30 saved comparisons
- `GET /api/history/{id}` — fetch one comparison
- `DELETE /api/history/{id}` — delete one comparison
- `GET /api/health` — health check

Example request:
```json
{
  "prompt": "Explain Java interfaces with a simple example.",
  "providers": ["gemini", "groq"]
}
```

## Important security notes
- Never commit API keys. `backend/.env` is ignored by Git.
- Do not expose provider keys in frontend environment variables.
- Configure CORS, HTTPS, authentication, per-user data ownership, rate limiting, and request-size limits before deploying publicly.
- Provider availability, model names, quotas, and pricing can change. Check each provider's current documentation.
