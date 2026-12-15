import { beforeEach, describe, expect, it } from 'vitest';
import {
  formatCompactUsd,
  formatPercentChange,
  formatUsd,
} from '../src/core/utils/formatters';
import { FALLBACK_MARKET_ASSETS } from '../src/features/market/api/fallbackSnapshot';
import { fetchMarketFeed } from '../src/features/market/api/marketApiClient';
import { filterAndSortAssets } from '../src/features/market/domain/marketAsset';
import { useWatchlistStore } from '../src/features/market/store/watchlistStore';

describe('Market API & Zod Validation', () => {
  it('parses valid live payload and normalizes ticker symbols', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(
        JSON.stringify([
          {
            id: 'bitcoin',
            symbol: 'btc',
            name: 'Bitcoin',
            current_price: 99000,
            price_change_percentage_24h: 3.5,
            market_cap: 1950000000000,
            total_volume: 45000000000,
            sparkline_in_7d: { price: [96000, 97500, 99000] },
          },
        ]),
        { status: 200 },
      );

    const result = await fetchMarketFeed(mockFetch);

    expect(result.source).toBe('live');
    expect(result.assets).toHaveLength(1);
    expect(result.assets[0].symbol).toBe('BTC');
    expect(result.assets[0].currentPriceUsd).toBe(99000);
  });

  it('falls back to snapshot on HTTP 429 rate-limit response', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response('Too Many Requests', { status: 429 });

    const result = await fetchMarketFeed(mockFetch);

    expect(result.source).toBe('fallback');
    expect(result.assets.length).toBeGreaterThan(3);
  });

  it('falls back to snapshot when Zod rejects malformed JSON schema', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify([{ invalid_field: true }]), { status: 200 });

    const result = await fetchMarketFeed(mockFetch);

    expect(result.source).toBe('fallback');
  });

  it('falls back to snapshot when network request rejects offline', async () => {
    const mockFetch: typeof fetch = async () => {
      throw new Error('Network unreachable');
    };

    const result = await fetchMarketFeed(mockFetch);

    expect(result.source).toBe('fallback');
  });
});

describe('Domain Filtering, Sorting & Zustand Store', () => {
  beforeEach(() => {
    useWatchlistStore.getState().reset();
  });

  it('filters assets by name or ticker query case-insensitively', () => {
    const matches = filterAndSortAssets(FALLBACK_MARKET_ASSETS, {
      query: 'sol',
      filterMode: 'all',
      watchlistIds: [],
      sortBy: 'marketCap',
    });

    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe('solana');
  });

  it('filters strictly to watchlist and sorts by 24h gainers', () => {
    const matches = filterAndSortAssets(FALLBACK_MARKET_ASSETS, {
      query: '',
      filterMode: 'watchlist',
      watchlistIds: ['bitcoin', 'solana'],
      sortBy: 'change24h',
    });

    expect(matches.map((a) => a.symbol)).toEqual(['SOL', 'BTC']);
  });

  it('toggles watchlist items cleanly in Zustand store', () => {
    useWatchlistStore.getState().toggleWatchlist('cardano');
    expect(useWatchlistStore.getState().watchlistIds).toContain('cardano');

    useWatchlistStore.getState().toggleWatchlist('bitcoin');
    expect(useWatchlistStore.getState().watchlistIds).not.toContain('bitcoin');
  });

  it('formats USD prices, compact market caps, and signed percentages', () => {
    expect(formatUsd(98420.5)).toBe('$98,420.50');
    expect(formatUsd(0.3456)).toBe('$0.3456');
    expect(formatCompactUsd(1_945_000_000_000)).toBe('$1.95T');
    expect(formatPercentChange(4.12)).toBe('+4.12%');
    expect(formatPercentChange(-1.5)).toBe('-1.50%');
  });
});
