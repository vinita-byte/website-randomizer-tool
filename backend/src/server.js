import express from "express";
import cors from "cors";
import { QUOTES } from "./quotes.js";

const app = express();
const PORT = process.env.PORT || 3001;

// CORS: allow the configured frontend origin(s), or all origins if none set.
// ALLOWED_ORIGINS is a comma-separated list, e.g. "https://foo.vercel.app,https://bar.com"
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length === 0 ? true : allowedOrigins,
  })
);
app.use(express.json());

// In-memory analytics. Resets on redeploy — fine for a lightweight tool.
const stats = {
  totalSpins: 0,
  perQuote: Object.fromEntries(QUOTES.map((q) => [q.id, 0])),
  startedAt: new Date().toISOString(),
};

function pickRandom() {
  return QUOTES[Math.floor(Math.random() * QUOTES.length)];
}

// Health check for Railway.
app.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// Full quote catalog.
app.get("/api/quotes", (_req, res) => {
  res.json({ count: QUOTES.length, quotes: QUOTES });
});

// Server-side randomization. Records the spin.
app.get("/api/random", (_req, res) => {
  const chosen = pickRandom();
  stats.totalSpins += 1;
  stats.perQuote[chosen.id] += 1;
  res.json(chosen);
});

// Explicit spin logging (used when the client animates locally but wants to
// record the landed result server-side).
app.post("/api/spin", (req, res) => {
  const { id } = req.body || {};
  const match = QUOTES.find((q) => q.id === id);
  if (!match) {
    return res.status(400).json({ error: "Unknown quote id" });
  }
  stats.totalSpins += 1;
  stats.perQuote[match.id] += 1;
  res.json({ ok: true, totalSpins: stats.totalSpins });
});

// Aggregate analytics.
app.get("/api/stats", (_req, res) => {
  const mostPopular = QUOTES.map((q) => ({ ...q, spins: stats.perQuote[q.id] })).sort(
    (a, b) => b.spins - a.spins
  )[0];
  res.json({
    totalSpins: stats.totalSpins,
    startedAt: stats.startedAt,
    mostPopular: stats.totalSpins > 0 ? mostPopular : null,
  });
});

app.get("/", (_req, res) => {
  res.json({
    name: "Quote Randomizer API",
    endpoints: ["/health", "/api/quotes", "/api/random", "/api/spin", "/api/stats"],
  });
});

app.listen(PORT, () => {
  console.log(`Quote Randomizer API listening on port ${PORT}`);
});
