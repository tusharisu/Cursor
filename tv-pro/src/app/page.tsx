"use client";
import ChartPane from "@/components/Chart";
import { Toolbar } from "@/components/Toolbar";
import { Watchlist } from "@/components/Watchlist";
import { useChartLayout } from "@/store/chartStore";

export default function Home() {
  const panes = useChartLayout((s) => s.panes);
  const setActive = useChartLayout((s) => s.setActive);
  const activePaneId = useChartLayout((s) => s.activePaneId);
  const setGrid = useChartLayout((s) => s.setGrid);

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      <Watchlist />
      <div className="flex-1 flex flex-col">
        {activePaneId && <Toolbar paneId={activePaneId} />}
        <div className="p-2 flex gap-2 border-b border-zinc-200">
          <button onClick={() => setGrid("1x1")} className="px-2 py-1 border rounded text-sm">1x1</button>
          <button onClick={() => setGrid("2x2")} className="px-2 py-1 border rounded text-sm">2x2</button>
        </div>
        <div className={`flex-1 grid ${panes.length === 4 ? "grid-cols-2 grid-rows-2" : "grid-cols-1"} gap-1 p-1`}>
          {panes.map((p) => (
            <div
              key={p.id}
              onClick={() => setActive(p.id)}
              className={`relative border ${activePaneId === p.id ? "border-black" : "border-zinc-200"}`}
            >
              <ChartPane paneId={p.id} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
