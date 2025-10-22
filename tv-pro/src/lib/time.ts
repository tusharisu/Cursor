export function secondsForRange(range: string): number | null {
  const DAY = 86400;
  const HOUR = 3600;
  const MONTH = DAY * 30;
  const MAP: Record<string, number> = {
    "1d": DAY,
    "5d": DAY * 5,
    "1mo": MONTH,
    "3mo": MONTH * 3,
    "6mo": MONTH * 6,
    "1y": DAY * 365,
    "2y": DAY * 365 * 2,
    "5y": DAY * 365 * 5,
  };
  return MAP[range] ?? null;
}

export function ttlForInterval(interval: string): number {
  // seconds
  switch (interval) {
    case "1m":
    case "2m":
    case "5m":
    case "15m":
    case "30m":
    case "1h":
      return 15; // intraday: 15s TTL
    case "4h":
    case "1d":
      return 600; // 10m
    default:
      return 300;
  }
}

export function yahooInterval(interval: string): string {
  if (interval === "1h") return "60m";
  if (interval === "4h") return "240m";
  return interval;
}
