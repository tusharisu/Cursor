"use client";
import { useEffect, useState } from "react";
import { useChartLayout } from "@/store/chartStore";

export function Watchlist() {
  const [symbols, setSymbols] = useState<string[]>([]);
  const setSymbol = useChartLayout((s) => s.setSymbol);
  const activePaneId = useChartLayout((s) => s.activePaneId)!;

  useEffect(() => {
    async function load() {
      const r = await fetch("/api/watchlists");
      if (!r.ok) return;
      const data = await r.json();
      const first = data.lists?.[0];
      if (first) {
        setSymbols(first.items.map((i: any) => i.symbol));
      } else {
        // bootstrap default list
        const defaults = ["AAPL", "MSFT", "NVDA", "SPY", "BTC-USD"]; 
        const created = await fetch("/api/watchlists", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name: "My Watchlist" }),
        });
        if (created.ok) {
          const d = await created.json();
          for (const [idx, sym] of defaults.entries()) {
            await fetch(`/api/watchlists?id=${d.list.id}&action=add`, {
              method: "PUT",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ symbol: sym }),
            });
          }
          setSymbols(defaults);
        }
      }
    }
    load();
  }, []);

  return (
    <div className="w-64 border-r border-zinc-200 h-full flex flex-col">
      <div className="p-2 font-semibold">Watchlist</div>
      <div className="flex-1 overflow-auto">
        {symbols.map((sym) => (
          <button
            key={sym}
            onClick={() => setSymbol(activePaneId, sym)}
            className="w-full text-left px-3 py-2 hover:bg-zinc-100"
          >
            {sym}
          </button>
        ))}
      </div>
    </div>
  );
}
