"use client";
import { useState } from "react";
import { useChartLayout } from "@/store/chartStore";

export function Toolbar({ paneId }: { paneId: string }) {
  const pane = useChartLayout((s) => s.panes.find((p) => p.id === paneId)!);
  const setInterval = useChartLayout((s) => s.setInterval);
  const setSymbol = useChartLayout((s) => s.setSymbol);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);

  async function search(q: string) {
    const r = await fetch(`/api/market/search?q=${encodeURIComponent(q)}`);
    if (!r.ok) return setSuggestions([]);
    const data = await r.json();
    setSuggestions(data.suggestions);
  }

  return (
    <div className="flex items-center gap-2 p-2 border-b border-zinc-200">
      <div className="flex items-center gap-1">
        {[
          ["1m"],
          ["5m"],
          ["15m"],
          ["1h"],
          ["4h"],
          ["1d"],
        ].map(([tf]) => (
          <button
            key={tf}
            onClick={() => setInterval(paneId, tf)}
            className={`px-2 py-1 rounded text-sm border ${pane.interval === tf ? "bg-black text-white" : "bg-white"}`}
          >
            {tf}
          </button>
        ))}
      </div>
      <div className="relative">
        <input
          value={query}
          onChange={(e) => {
            const v = e.target.value;
            setQuery(v);
            if (v.length >= 2) search(v);
            else setSuggestions([]);
          }}
          placeholder="Search symbol..."
          className="px-2 py-1 border rounded w-56"
        />
        {suggestions.length > 0 && (
          <div className="absolute z-10 mt-1 max-h-72 overflow-auto w-64 bg-white border shadow">
            {suggestions.map((s) => (
              <button
                key={s.symbol}
                onClick={() => {
                  setSymbol(paneId, s.symbol);
                  setQuery("");
                  setSuggestions([]);
                }}
                className="block w-full text-left px-2 py-1 hover:bg-zinc-100"
              >
                {s.symbol} — {s.name ?? s.exchange ?? s.type}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="ml-auto text-sm text-zinc-500">{pane.symbol}</div>
    </div>
  );
}
