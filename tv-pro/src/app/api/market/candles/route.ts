import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { secondsForRange, ttlForInterval, yahooInterval } from "@/lib/time";
import { CandlesResponse } from "@/types/market";

function json(data: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(data), {
    headers: { "content-type": "application/json" },
    ...init,
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const symbol = searchParams.get("symbol")?.toUpperCase();
  const interval = searchParams.get("interval") ?? "1h";
  const range = searchParams.get("range") ?? "1mo";

  if (!symbol) return json({ error: "symbol required" }, { status: 400 });
  const rangeSec = secondsForRange(range);
  if (!rangeSec) return json({ error: "unsupported range" }, { status: 400 });

  const nowSec = Math.floor(Date.now() / 1000);
  const startTs = nowSec - rangeSec;
  const ttlSec = ttlForInterval(interval);

  // Try cache
  const cached = await prisma.candleCache.findFirst({
    where: { symbol, interval, startTs },
    orderBy: { updatedAt: "desc" },
  });
  if (cached) {
    const ageSec = Math.floor((Date.now() - new Date(cached.updatedAt).getTime()) / 1000);
    if (ageSec <= ttlSec) {
      const payload = JSON.parse(Buffer.from(cached.candles).toString("utf-8")) as CandlesResponse;
      return json(payload);
    }
  }

  const yInterval = yahooInterval(interval);
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?interval=${encodeURIComponent(yInterval)}&range=${encodeURIComponent(range)}`;

  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) return json({ error: "upstream error" }, { status: 502 });
  const data = (await res.json()) as any;
  const result = data?.chart?.result?.[0];
  const timestamps: number[] | undefined = result?.timestamp;
  const quote = result?.indicators?.quote?.[0];
  if (!timestamps || !quote) return json({ error: "no data" }, { status: 404 });

  const candles = timestamps.map((t: number, i: number) => ({
    time: t,
    open: Number(quote.open?.[i] ?? 0),
    high: Number(quote.high?.[i] ?? 0),
    low: Number(quote.low?.[i] ?? 0),
    close: Number(quote.close?.[i] ?? 0),
    volume: Number(quote.volume?.[i] ?? 0),
  }));

  const payload: CandlesResponse = { symbol, interval, range, candles };
  const bytes = Buffer.from(JSON.stringify(payload), "utf-8");

  if (cached) {
    await prisma.candleCache.update({ where: { id: cached.id }, data: { candles: bytes } });
  } else {
    await prisma.candleCache.create({ data: { symbol, interval, startTs, candles: bytes } });
  }

  return json(payload, { headers: { "cache-control": "public, max-age=5" } });
}
