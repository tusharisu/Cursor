import { create } from "zustand";

export type ChartPane = {
  id: string;
  symbol: string;
  interval: string; // 1m,5m,1h,1d
};

export type ChartLayoutState = {
  panes: ChartPane[];
  activePaneId?: string;
  setActive: (id: string) => void;
  setSymbol: (id: string, symbol: string) => void;
  setInterval: (id: string, interval: string) => void;
  setLayout: (panes: ChartPane[]) => void;
  setGrid: (preset: "1x1" | "2x2") => void;
};

export const useChartLayout = create<ChartLayoutState>((set) => ({
  panes: [
    { id: "p1", symbol: "AAPL", interval: "1h" },
  ],
  activePaneId: "p1",
  setActive: (id) => set({ activePaneId: id }),
  setSymbol: (id, symbol) =>
    set((s) => ({ panes: s.panes.map((p) => (p.id === id ? { ...p, symbol } : p)) })),
  setInterval: (id, interval) =>
    set((s) => ({ panes: s.panes.map((p) => (p.id === id ? { ...p, interval } : p)) })),
  setLayout: (panes) => set({ panes }),
  setGrid: (preset) =>
    set((s) => {
      if (preset === "1x1") {
        return { panes: [s.panes[0] ?? { id: "p1", symbol: "AAPL", interval: "1h" }], activePaneId: (s.panes[0]?.id ?? "p1") };
      }
      if (preset === "2x2") {
        const base = s.panes[0] ?? { id: "p1", symbol: "AAPL", interval: "1h" };
        return {
          panes: [
            base,
            { id: "p2", symbol: base.symbol, interval: base.interval },
            { id: "p3", symbol: base.symbol, interval: base.interval },
            { id: "p4", symbol: base.symbol, interval: base.interval },
          ],
          activePaneId: base.id,
        };
      }
      return {} as any;
    }),
}));
