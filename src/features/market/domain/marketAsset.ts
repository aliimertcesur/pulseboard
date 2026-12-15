export interface MarketAsset {
  id: string;
  symbol: string;
  name: string;
  currentPriceUsd: number;
  change24hPercent: number;
  marketCapUsd: number;
  volume24hUsd: number;
  sparkline7d: number[];
}

export type FeedSource = 'live' | 'fallback';
export type SortMode = 'marketCap' | 'change24h' | 'price';
export type FilterMode = 'all' | 'watchlist';

export interface MarketFeedResult {
  assets: MarketAsset[];
  source: FeedSource;
  fetchedAtIso: string;
}

export interface AssetFilterOptions {
  query: string;
  filterMode: FilterMode;
  watchlistIds: string[];
  sortBy: SortMode;
}

export function filterAndSortAssets(
  assets: MarketAsset[],
  options: AssetFilterOptions,
): MarketAsset[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  const watchSet = new Set(options.watchlistIds);

  const filtered = assets.filter((asset) => {
    if (options.filterMode === 'watchlist' && !watchSet.has(asset.id)) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      asset.name.toLowerCase().includes(normalizedQuery) ||
      asset.symbol.toLowerCase().includes(normalizedQuery)
    );
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'change24h') {
      return b.change24hPercent - a.change24hPercent;
    }
    if (options.sortBy === 'price') {
      return b.currentPriceUsd - a.currentPriceUsd;
    }
    return b.marketCapUsd - a.marketCapUsd;
  });
}
