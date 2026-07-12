import { useState, useRef, useEffect, useCallback } from "react";
import SoftAurora from "./SoftAurora";
import { fetchQuotes, fetchRandomIndex, type Quote } from "./api";

const RAW_QUOTES = [
  { quote: "Life is like a box of chocolates.", greatFor: "Personal growth, careers, investing" },
  { quote: "Hope is a good thing.", greatFor: "Entrepreneurship, startups, resilience" },
  { quote: "Get busy living, or get busy dying.", greatFor: "Productivity, motivation" },
  { quote: "Why so serious?", greatFor: "Challenging industry assumptions" },
  { quote: "Dreams feel real while we're in them.", greatFor: "AI, virtual reality, psychology" },
  { quote: "Life finds a way.", greatFor: "Innovation, biology, technology" },
  { quote: "With great power comes great responsibility.", greatFor: "AI ethics, leadership, regulation" },
  { quote: "The greatest trick the Devil ever pulled...", greatFor: "Scams, misinformation, cybersecurity" },
  { quote: "Roads? Where we're going, we don't need roads.", greatFor: "Emerging technologies, Web3, future trends" },
  { quote: "Never tell me the odds.", greatFor: "Startups, investing, risk-taking" },
  { quote: "Adventure is out there!", greatFor: "Travel, exploration, entrepreneurship" },
  { quote: "The game has changed.", greatFor: "Industry disruption" },
  { quote: "Power changes everything.", greatFor: "Politics, business, AI" },
  { quote: "Some questions change the world.", greatFor: "Opinion pieces" },
  { quote: "History is written by the victors.", greatFor: "History, geopolitics, branding" },
  { quote: "Nothing stays buried forever.", greatFor: "Investigations, data leaks" },
  { quote: "Every revolution starts with a spark.", greatFor: "Innovation, social change" },
  { quote: "This changes everything.", greatFor: "Product launches, breakthroughs" },
  { quote: "One decision can change everything.", greatFor: "Leadership, career advice" },
  { quote: "The future is not set.", greatFor: "Technology, forecasting" },
];

// Bundled quotes used until the backend responds (and as an offline fallback).
const FALLBACK_QUOTES: Quote[] = RAW_QUOTES.map((q, i) => ({ id: i + 1, ...q }));

const SPIN_DURATION = 2200;
const TICK_INTERVAL_START = 60;
const TICK_INTERVAL_END = 280;

function IntroScreen({ onEnter }: { onEnter: () => void }) {
  const [exiting, setExiting] = useState(false);

  function handleEnter() {
    setExiting(true);
    setTimeout(onEnter, 700);
  }

  return (
    <div
      className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden"
      style={{
        background: "#04080f",
        transition: "opacity 0.7s ease",
        opacity: exiting ? 0 : 1,
      }}
    >
      <div className="absolute inset-0">
        <SoftAurora
          speed={0.5}
          scale={1.8}
          brightness={1.4}
          color1="#00c8ff"
          color2="#1a6ed8"
          noiseFrequency={2.2}
          noiseAmplitude={0.9}
          bandHeight={0.5}
          bandSpread={1.2}
          octaveDecay={0.15}
          layerOffset={1.5}
          colorSpeed={0.8}
          enableMouseInteraction={true}
          mouseInfluence={0.18}
        />
      </div>

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0px, rgba(0,0,0,0.12) 1px, transparent 1px, transparent 3px)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-8 px-6 text-center">
        <div
          className="flex items-center gap-2 px-4 py-1.5 text-xs tracking-[0.3em] uppercase"
          style={{
            border: "1px solid rgba(0,200,255,0.35)",
            borderRadius: "2px",
            color: "#6b8ab0",
            background: "rgba(0,0,0,0.4)",
            fontFamily: "'Share Tech Mono', monospace",
          }}
        >
          <span style={{ color: "#00c8ff" }}>&#9679;</span>
          Sheldon Cooper Approved
        </div>

        <div>
          <h1
            className="font-black tracking-tight leading-none mb-3"
            style={{
              fontFamily: "'Orbitron', monospace",
              fontSize: "clamp(2.2rem, 8vw, 5rem)",
              color: "#ffffff",
              textShadow: "0 0 40px rgba(0,200,255,0.5), 0 0 80px rgba(26,110,216,0.3)",
            }}
          >
            Quote
            <br />
            <span style={{ color: "#00c8ff" }}>Randomizer</span>
          </h1>
          <p
            className="text-sm tracking-widest uppercase"
            style={{ color: "#6b8ab0", fontFamily: "'Share Tech Mono', monospace" }}
          >
            Scientifically optimized for maximum serendipity
          </p>
        </div>

        <button
          onClick={handleEnter}
          className="relative px-12 py-4 tracking-[0.25em] uppercase font-bold"
          style={{
            fontFamily: "'Orbitron', monospace",
            fontSize: "0.95rem",
            background: "linear-gradient(135deg, #1a4080 0%, #1a6ed8 50%, #1a4080 100%)",
            color: "#ffffff",
            border: "2px solid rgba(0,200,255,0.7)",
            borderRadius: "4px",
            cursor: "pointer",
            boxShadow: "0 0 30px rgba(26,110,216,0.5), 0 0 60px rgba(0,200,255,0.15), inset 0 1px 0 rgba(255,255,255,0.15)",
            letterSpacing: "0.25em",
          }}
        >
          Initialize
        </button>

        <p
          className="text-xs tracking-widest"
          style={{ color: "#3a5a80", fontFamily: "'Share Tech Mono', monospace" }}
        >
          20 quotes &nbsp;/&nbsp; INFINITE POSSIBILITIES
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<"intro" | "app">("intro");
  const [quotes, setQuotes] = useState<Quote[]>(FALLBACK_QUOTES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [landed, setLanded] = useState(false);

  const spinRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frameRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load the quote catalog from the backend on mount; keep bundled quotes on failure.
  useEffect(() => {
    let cancelled = false;
    fetchQuotes().then((remote) => {
      if (!cancelled && remote && remote.length > 0) setQuotes(remote);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (frameRef.current) clearTimeout(frameRef.current);
      if (spinRef.current) clearTimeout(spinRef.current);
    };
  }, []);

  const spin = useCallback(async () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setLanded(false);

    // Ask the backend to pick the winner (server-side randomization + analytics);
    // fall back to local randomization if the API is unreachable.
    const remoteIndex = await fetchRandomIndex(quotes);
    const target = remoteIndex ?? Math.floor(Math.random() * quotes.length);
    const start = Date.now();

    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / SPIN_DURATION, 1);
      const eased = progress < 0.7 ? progress / 0.7 : 1;
      const interval = TICK_INTERVAL_START + (TICK_INTERVAL_END - TICK_INTERVAL_START) * eased;

      if (elapsed < SPIN_DURATION - 100) {
        setDisplayIndex((i) => (i + 1) % quotes.length);
        frameRef.current = setTimeout(tick, interval);
      } else {
        setDisplayIndex(target);
        setCurrentIndex(target);
        setIsSpinning(false);
        setLanded(true);
      }
    };

    frameRef.current = setTimeout(tick, TICK_INTERVAL_START);
  }, [isSpinning, quotes]);

  if (screen === "intro") {
    return <IntroScreen onEnter={() => setScreen("app")} />;
  }

  const shown = quotes[displayIndex];
  const current = quotes[currentIndex];

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center p-4"
      style={{
        background: "radial-gradient(ellipse at 50% 40%, #0f1e3a 0%, #070b14 70%)",
        fontFamily: "'Share Tech Mono', monospace",
      }}
    >
      <div
        className="relative w-full max-w-2xl"
        style={{
          background: "linear-gradient(160deg, #1a2a4a 0%, #0d1830 40%, #091220 100%)",
          borderRadius: "12px",
          padding: "3px",
          boxShadow: "0 0 60px rgba(26,110,216,0.25), 0 0 120px rgba(0,0,0,0.8), inset 0 1px 0 rgba(100,160,255,0.15)",
        }}
      >
        <div
          className="relative overflow-hidden"
          style={{
            background: "#080e1c",
            borderRadius: "10px",
            border: "1px solid rgba(26,110,216,0.2)",
          }}
        >
          {/* Header bar */}
          <div
            className="flex items-center justify-between px-5 py-3"
            style={{
              background: "linear-gradient(90deg, #0d1830 0%, #162240 50%, #0d1830 100%)",
              borderBottom: "1px solid rgba(26,110,216,0.25)",
            }}
          >
            <div className="flex items-center gap-2">
              <div
                className="w-2 h-2 rounded-full"
                style={{ background: "#00c8ff", boxShadow: "0 0 6px #00c8ff" }}
              />
              <span
                className="text-xs tracking-widest uppercase"
                style={{ color: "#6b8ab0", fontFamily: "'Orbitron', monospace" }}
              >
                Quote Randomizer v2.0
              </span>
            </div>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: i === 2 ? "#1a6ed8" : "#162038" }}
                />
              ))}
            </div>
          </div>

          {/* Screen area */}
          <div className="relative p-6 pb-4">
            <div className="absolute inset-0 pointer-events-none z-10 crt-scanline" />
            <div
              className="absolute inset-0 pointer-events-none z-10"
              style={{
                backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 1px, transparent 1px, transparent 3px)",
              }}
            />

            <div
              className="text-center mb-4 tracking-[0.3em] text-xs uppercase"
              style={{ color: "#6b8ab0", fontFamily: "'Orbitron', monospace" }}
            >
              Select Your Quote
            </div>

            {/* Slot reel */}
            <div
              className="relative mx-auto mb-4"
              style={{
                background: "linear-gradient(180deg, #04080f 0%, #0a1628 20%, #0d1e36 50%, #0a1628 80%, #04080f 100%)",
                border: "2px solid rgba(26,110,216,0.4)",
                borderRadius: "4px",
                boxShadow: "inset 0 0 30px rgba(0,0,0,0.6), 0 0 20px rgba(26,110,216,0.1)",
                overflow: "hidden",
                minHeight: "110px",
              }}
            >
              <div
                className="absolute inset-x-0 top-0 h-8 z-10 pointer-events-none"
                style={{ background: "linear-gradient(#04080f, transparent)" }}
              />
              <div
                className="absolute inset-x-0 bottom-0 h-8 z-10 pointer-events-none"
                style={{ background: "linear-gradient(transparent, #04080f)" }}
              />

              <div
                className="text-center py-2 px-6 text-xs"
                style={{
                  color: "rgba(26,110,216,0.2)",
                  filter: "blur(1px)",
                  fontFamily: "'Share Tech Mono', monospace",
                }}
              >
                {quotes[(displayIndex + quotes.length - 1) % quotes.length].quote}
              </div>

              <div
                className="text-center px-6 py-4 relative"
                style={{
                  borderTop: "1px solid rgba(26,110,216,0.3)",
                  borderBottom: "1px solid rgba(26,110,216,0.3)",
                  background: isSpinning ? "rgba(26,110,216,0.05)" : "rgba(26,110,216,0.08)",
                  transition: "background 0.3s",
                }}
              >
                {!isSpinning && landed && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: "linear-gradient(90deg, transparent, rgba(0,200,255,0.04), transparent)",
                      animation: "pulse 2s ease-in-out infinite",
                    }}
                  />
                )}
                <p
                  className="font-bold tracking-wide"
                  style={{
                    color: isSpinning ? "#6b8ab0" : "#00c8ff",
                    fontFamily: "'Orbitron', monospace",
                    fontSize: "clamp(0.85rem, 2.5vw, 1.15rem)",
                    lineHeight: 1.4,
                    textShadow: isSpinning ? "none" : "0 0 20px rgba(0,200,255,0.5)",
                    transition: "color 0.2s, text-shadow 0.4s",
                    minHeight: "2.8em",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  &ldquo;{shown.quote}&rdquo;
                </p>
              </div>

              <div
                className="text-center py-2 px-6 text-xs"
                style={{
                  color: "rgba(26,110,216,0.2)",
                  filter: "blur(1px)",
                  fontFamily: "'Share Tech Mono', monospace",
                }}
              >
                {quotes[(displayIndex + 1) % quotes.length].quote}
              </div>
            </div>

            {/* "Great For" tag */}
            <div
              className="text-center mb-6 min-h-[2rem] flex items-center justify-center"
              style={{ transition: "opacity 0.4s", opacity: landed && !isSpinning ? 1 : 0 }}
            >
              <div
                className="inline-flex items-center gap-2 px-4 py-1.5 text-xs tracking-widest uppercase"
                style={{
                  border: "1px solid rgba(0,200,255,0.3)",
                  borderRadius: "2px",
                  color: "#6b8ab0",
                  background: "rgba(0,200,255,0.05)",
                  fontFamily: "'Share Tech Mono', monospace",
                }}
              >
                <span style={{ color: "#00c8ff" }}>&#9658;</span>
                {current.greatFor}
              </div>
            </div>

            <div
              className="mb-5"
              style={{ height: "1px", background: "linear-gradient(90deg, transparent, rgba(26,110,216,0.4), transparent)" }}
            />

            {/* Controls row */}
            <div className="flex items-center justify-between gap-4">
              <div
                className="text-xs tracking-widest"
                style={{ color: "#6b8ab0", fontFamily: "'Share Tech Mono', monospace" }}
              >
                <span style={{ color: "#1a6ed8" }}>IDX:</span>{" "}
                <span style={{ color: "#c8d8f0" }}>
                  {String(displayIndex + 1).padStart(2, "0")}/{quotes.length}
                </span>
              </div>

              <button
                onClick={spin}
                disabled={isSpinning}
                className="relative px-10 py-3 tracking-[0.2em] uppercase font-bold"
                style={{
                  fontFamily: "'Orbitron', monospace",
                  fontSize: "0.9rem",
                  background: isSpinning
                    ? "linear-gradient(135deg, #0d1830, #111e38)"
                    : "linear-gradient(135deg, #1a4080 0%, #1a6ed8 50%, #1a4080 100%)",
                  color: isSpinning ? "#3a5a80" : "#ffffff",
                  border: `2px solid ${isSpinning ? "rgba(26,110,216,0.2)" : "rgba(0,200,255,0.6)"}`,
                  borderRadius: "4px",
                  cursor: isSpinning ? "not-allowed" : "pointer",
                  boxShadow: isSpinning
                    ? "none"
                    : "0 0 20px rgba(26,110,216,0.4), inset 0 1px 0 rgba(255,255,255,0.1)",
                  transition: "all 0.2s",
                  letterSpacing: "0.25em",
                }}
              >
                {isSpinning ? (
                  <span className="flex items-center gap-2">
                    <span
                      className="inline-block w-3 h-3 border-2 rounded-full"
                      style={{
                        borderColor: "#3a5a80",
                        borderTopColor: "transparent",
                        animation: "spin 0.6s linear infinite",
                      }}
                    />
                    Running
                  </span>
                ) : (
                  "Randomize"
                )}
              </button>

              <div
                className="text-xs tracking-widest"
                style={{ color: "#6b8ab0", fontFamily: "'Share Tech Mono', monospace" }}
              >
                <span style={{ color: isSpinning ? "#f59e0b" : "#00c8ff" }}>&#9679;</span>{" "}
                <span style={{ color: "#c8d8f0" }}>{isSpinning ? "SPIN" : "READY"}</span>
              </div>
            </div>
          </div>

          {/* Footer strip */}
          <div
            className="flex items-center justify-center gap-2 py-2"
            style={{
              background: "#040810",
              borderTop: "1px solid rgba(26,110,216,0.15)",
            }}
          >
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full"
                style={{
                  background: i === Math.floor(displayIndex % 12) ? "#1a6ed8" : "#111827",
                  transition: "background 0.1s",
                  boxShadow: i === Math.floor(displayIndex % 12) ? "0 0 4px #1a6ed8" : "none",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        @keyframes scanmove {
          0% { background-position: 0 0; }
          100% { background-position: 0 100px; }
        }
        .crt-scanline {
          background-image: linear-gradient(rgba(0,200,255,0.03) 1px, transparent 1px);
          background-size: 100% 4px;
          animation: scanmove 2s linear infinite;
        }
      `}</style>
    </div>
  );
}
