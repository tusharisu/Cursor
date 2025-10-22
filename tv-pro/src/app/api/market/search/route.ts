import { NextRequest } from "next/server";
import { SymbolSuggestion } from "@/types/market";

function json(data: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(data), {
    headers: { "content-type": "application/json" },
    ...init,
  });
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  if (!q) return json({ suggestions: [] });

  const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&lang=en-US&region=US`;
  const r = await fetch(url, { headers: { accept: "application/json" } });
  if (!r.ok) return json({ suggestions: [] });
  const data = (await r.json()) as any;
  const quotes: any[] = data?.quotes ?? [];
  const suggestions: SymbolSuggestion[] = quotes.slice(0, 20).map((q: any) => ({
    symbol: q.symbol,
    name: q.shortname ?? q.longname ?? undefined,
    exchange: q.exchDisp ?? undefined,
    type: q.quoteType ?? undefined,
    currency: q.currency ?? undefined,
  }));
  return json({ suggestions });
}
