export type Candle = {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
};

export type CandlesResponse = {
  symbol: string;
  interval: string;
  range: string;
  candles: Candle[];
};

export type SymbolSuggestion = {
  symbol: string;
  name?: string;
  exchange?: string;
  type?: string;
  currency?: string;
};
