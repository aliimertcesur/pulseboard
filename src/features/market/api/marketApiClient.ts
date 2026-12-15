import { z } from 'zod';
import { MarketAsset, MarketFeedResult } from '../domain/marketAsset';
import { FALLBACK_MARKET_ASSETS } from './fallbackSnapshot';

export const COINGECKO_MARKETS_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=15&page=1&sparkline=true&price_change_percentage=24h';

export const CoinGeckoItemSchema = z.object({
  id: z.string(),
  symbol: z.string(),
  name: z.string(),
  current_price: z.number(),
  price_change_percentage_24h: z.number().nullable().optional(),
  market_cap: z.number().nullable().optional(),
  total_volume: z.number().nullable().optional(),
  sparkline_in_7d: z
    .object({
      price: z.array(z.number()),
    })
    .nullable()
    .optional(),
});

const CoinGeckoResponseSchema = z.array(CoinGeckoItemSchema).min(1);

function downsampleSparkline(prices: number[], maxPoints = 24): number[] {
  if (prices.length <= maxPoints) {
    return prices;
  }
  const step = Math.floor(prices.length / maxPoints);
  const sampled: number[] = [];
  for (let i = 0; i < prices.length; i += step) {
    sampled.push(prices[i]);
  }
  return sampled;
}

export async function fetchMarketFeed(
  fetcher: typeof fetch = fetch,
): Promise<MarketFeedResult> {
  const nowIso = new Date().toISOString();

  try {
    const response = await fetcher(COINGECKO_MARKETS_URL, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      return {
        assets: FALLBACK_MARKET_ASSETS,
        source: 'fallback',
        fetchedAtIso: nowIso,
      };
    }

    const rawJson: unknown = await response.json();
    const parsed = CoinGeckoResponseSchema.safeParse(rawJson);

    if (!parsed.success) {
      return {
        assets: FALLBACK_MARKET_ASSETS,
        source: 'fallback',
        fetchedAtIso: nowIso,
      };
    }

    const assets: MarketAsset[] = parsed.data.map((item) => ({
      id: item.id,
      symbol: item.symbol.toUpperCase(),
      name: item.name,
      currentPriceUsd: item.current_price,
      change24hPercent: item.price_change_percentage_24h ?? 0,
      marketCapUsd: item.market_cap ?? 0,
      volume24hUsd: item.total_volume ?? 0,
      sparkline7d: downsampleSparkline(
        item.sparkline_in_7d?.price ?? [item.current_price],
      ),
    }));

    return {
      assets,
      source: 'live',
      fetchedAtIso: nowIso,
    };
  } catch {
    return {
      assets: FALLBACK_MARKET_ASSETS,
      source: 'fallback',
      fetchedAtIso: nowIso,
    };
  }
}
