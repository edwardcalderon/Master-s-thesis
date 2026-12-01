export const POOL_ADDRESS = "0xb4e16d0168e52d35cacd2c6185b44281ec28c9dc";
export const POLL_INTERVAL_MS = 30_000;
export const MAX_INGESTION_SKEW_MS = 10_000;

export type CexTick = {
  price: number;
  receivedAt: number;
};

export type DexPoolSnapshot = {
  priceUsd: number;
  liquidityUsd: number;
  volume24hUsd: number;
  receivedAt: number;
};

export type MarketSnapshot = {
  cex: CexTick | null;
  dex: DexPoolSnapshot | null;
  cexState: "live" | "stale" | "unavailable";
  dexState: "live" | "stale" | "unavailable";
  lastRefreshAt: number;
};

type BinanceTicker = { price?: string };

type GeckoToken = {
  id?: string;
  attributes?: { symbol?: string };
};

type GeckoPool = {
  attributes?: {
    base_token_price_usd?: string;
    quote_token_price_usd?: string;
    reserve_in_usd?: string;
    volume_usd?: { h24?: string };
  };
  relationships?: {
    base_token?: { data?: { id?: string } };
    quote_token?: { data?: { id?: string } };
  };
};

type GeckoPoolResponse = {
  data?: GeckoPool;
  included?: GeckoToken[];
};

async function readJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9_000);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Market source returned ${response.status}`);
    }
    return await response.json() as T;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchCexTick(): Promise<CexTick> {
  const ticker = await readJson<BinanceTicker>("https://api.binance.com/api/v3/ticker/price?symbol=ETHUSDT");
  const price = Number(ticker.price);
  if (!Number.isFinite(price) || price <= 0) {
    throw new Error("CEX response did not include a valid ETH/USDT price");
  }
  return { price, receivedAt: Date.now() };
}

export async function fetchDexPool(): Promise<DexPoolSnapshot> {
  const response = await readJson<GeckoPoolResponse>(
    `https://api.geckoterminal.com/api/v2/networks/eth/pools/${POOL_ADDRESS}?include=base_token,quote_token`
  );
  const pool = response.data;
  if (!pool?.attributes) throw new Error("DEX source did not return the selected pool");

  const included = new Map((response.included ?? []).map((token) => [token.id, token]));
  const baseId = pool.relationships?.base_token?.data?.id;
  const quoteId = pool.relationships?.quote_token?.data?.id;
  const baseSymbol = included.get(baseId)?.attributes?.symbol?.toUpperCase();
  const quoteSymbol = included.get(quoteId)?.attributes?.symbol?.toUpperCase();
  const stableSymbols = ["USDC", "USDT"];
  const baseIsEth = baseSymbol === "WETH" || baseSymbol === "ETH";
  const quoteIsEth = quoteSymbol === "WETH" || quoteSymbol === "ETH";
  const hasStableQuote = stableSymbols.includes(baseSymbol ?? "") || stableSymbols.includes(quoteSymbol ?? "");
  const priceUsd = baseIsEth
    ? Number(pool.attributes.base_token_price_usd)
    : quoteIsEth
      ? Number(pool.attributes.quote_token_price_usd)
      : Number.NaN;

  if (!hasStableQuote || !Number.isFinite(priceUsd) || priceUsd <= 0) {
    throw new Error("The selected DEX pool did not return the expected ETH/stablecoin prices");
  }

  return {
    priceUsd,
    liquidityUsd: Number(pool.attributes.reserve_in_usd) || 0,
    volume24hUsd: Number(pool.attributes.volume_usd?.h24) || 0,
    receivedAt: Date.now()
  };
}

export async function refreshMarket(previous: MarketSnapshot | null): Promise<MarketSnapshot> {
  const [cexResult, dexResult] = await Promise.allSettled([fetchCexTick(), fetchDexPool()]);
  const now = Date.now();

  return {
    cex: cexResult.status === "fulfilled" ? cexResult.value : previous?.cex ?? null,
    dex: dexResult.status === "fulfilled" ? dexResult.value : previous?.dex ?? null,
    cexState: cexResult.status === "fulfilled" ? "live" : previous?.cex ? "stale" : "unavailable",
    dexState: dexResult.status === "fulfilled" ? "live" : previous?.dex ? "stale" : "unavailable",
    lastRefreshAt: now
  };
}

export function formatUsd(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

export function formatCompactUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2
  }).format(value);
}
