# Website Randomizer Tool

Website Randomizer Tool is an interactive quote generator that spins through a curated set of movie-inspired quotes and returns one prompt-style result, along with a "great for" theme that helps connect the quote to topics like entrepreneurship, AI, productivity, investing, and innovation. The frontend is deployed on Vercel, and it can run either as a fully connected app with a Render-hosted API or as a standalone experience using the bundled fallback quote catalog.

Live demo: https://website-randomizer-tool.vercel.app

## Key Features

- Slot-machine-style quote randomizer with an animated intro and spin interaction.
- Curated catalog of 20 quotes, each paired with a practical topic or content angle.
- Backend-powered random selection when the API is available.
- Offline-friendly fallback quotes so the frontend still works if the API is unreachable.
- Lightweight spin analytics through the backend, including total spins and most popular quote.
- Vercel-ready frontend configuration and Render blueprint for the API service.

## How It Works

The app is split into a Vite React frontend and a small Express backend.

- The frontend lives in `src/` and renders the quote randomizer UI from `src/app/App.tsx`.
- `src/app/api.ts` reads `VITE_API_URL` at build time and calls the backend for quote data and random selections.
- If `VITE_API_URL` is empty or the backend request fails, the frontend uses the bundled quote list inside `App.tsx`.
- The backend lives in `backend/` and serves the quote catalog from `backend/src/quotes.js`.
- `backend/src/server.js` exposes API routes for health checks, quote listing, random quote selection, spin logging, and simple in-memory stats.
- `render.yaml` defines a Render web service named `quote-randomizer-api` with `backend` as the service root.

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Express
- Render for the backend API
- Vercel for the frontend

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── quotes.js
│   │   └── server.js
│   └── package.json
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   └── api.ts
│   ├── main.tsx
│   └── styles/
├── .env.example
├── render.yaml
├── vercel.json
└── package.json
```

## API Endpoints

When the backend is running, it provides:

- `GET /health` - returns API health and uptime.
- `GET /api/quotes` - returns the full quote catalog.
- `GET /api/random` - returns a random quote and records the spin.
- `POST /api/spin` - records a known landed quote by ID.
- `GET /api/stats` - returns total spins and the current most popular quote.

## Setup

### Prerequisites

- Node.js 18 or newer
- npm

### Run the Frontend

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

If you want to connect the frontend to the deployed backend, keep `VITE_API_URL` set to the Render API URL. If you want to test the frontend without a backend, leave `VITE_API_URL` empty.

Start the dev server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

### Run the Backend

Open the backend folder:

```bash
cd backend
```

Install backend dependencies:

```bash
npm install
```

Start the API:

```bash
npm run dev
```

By default, the backend runs on port `3001`.

## Deployment Notes

The frontend is configured for Vercel through `vercel.json`. The backend can be deployed on Render using the included `render.yaml` blueprint, which sets:

- Service name: `quote-randomizer-api`
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/health`
- Allowed frontend origin: `https://website-randomizer-tool.vercel.app`

For production, set the frontend environment variable:

```text
VITE_API_URL=https://quote-randomizer-api.onrender.com
```

## Portfolio Summary

Website Randomizer Tool is a playful React and Express app that turns a simple quote catalog into an interactive slot-machine-style generator. It uses a Vercel frontend, a Render-hosted API, graceful offline fallback data, and lightweight spin analytics to make the experience feel polished while staying easy to deploy and maintain.
