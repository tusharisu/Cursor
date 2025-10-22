"use client";
import { useEffect, useRef } from "react";
import { createChart, ColorType, IChartApi, ISeriesApi } from "lightweight-charts";
import { useChartLayout } from "@/store/chartStore";

type Props = { paneId: string };

export default function ChartPane({ paneId }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);

  const pane = useChartLayout((s) => s.panes.find((p) => p.id === paneId)!);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const chart = createChart(container, {
      layout: { background: { type: ColorType.Solid, color: "white" }, textColor: "black" },
      grid: { horzLines: { color: "#eee" }, vertLines: { color: "#eee" } },
      rightPriceScale: { borderColor: "#ccc" },
      timeScale: { borderColor: "#ccc" },
      autoSize: true,
    });
    const series = chart.addCandlestickSeries();
    chartRef.current = chart;
    seriesRef.current = series;

    const resize = () => chart.applyOptions({});
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    return () => {
      ro.disconnect();
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  useEffect(() => {
    let aborted = false;
    async function load() {
      const r = await fetch(`/api/market/candles?symbol=${encodeURIComponent(pane.symbol)}&interval=${encodeURIComponent(pane.interval)}&range=1mo`);
      if (!r.ok) return;
      const data = await r.json();
      if (aborted) return;
      seriesRef.current?.setData(
        data.candles.map((c: any) => ({
          time: c.time,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }))
      );
    }
    load();
    return () => {
      aborted = true;
    };
  }, [pane.symbol, pane.interval]);

  return <div ref={containerRef} className="h-full w-full" />;
}
