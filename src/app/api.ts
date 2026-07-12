// Small API client for the Quote Randomizer backend.
// Falls back gracefully to the bundled quotes if the API is unreachable,
// so the app is always usable even when the backend is down.

export type Quote = { id: number; quote: string; greatFor: string };

// Configured at build time by Vite. Empty string => same-origin / no backend.
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function withTimeout<T>(p: Promise<T>, ms = 4000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await p;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchQuotes(): Promise<Quote[] | null> {
  if (!API_URL) return null;
  try {
    const res = await withTimeout(fetch(`${API_URL}/api/quotes`));
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data.quotes) ? data.quotes : null;
  } catch {
    return null;
  }
}

// Ask the backend for a random quote. Returns its index within `quotes`,
// or null on failure so the caller can randomize locally.
export async function fetchRandomIndex(quotes: Quote[]): Promise<number | null> {
  if (!API_URL) return null;
  try {
    const res = await withTimeout(fetch(`${API_URL}/api/random`));
    if (!res.ok) return null;
    const chosen: Quote = await res.json();
    const idx = quotes.findIndex((q) => q.id === chosen.id);
    return idx >= 0 ? idx : null;
  } catch {
    return null;
  }
}
