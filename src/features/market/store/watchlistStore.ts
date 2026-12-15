import { create } from 'zustand';
import { FilterMode, SortMode } from '../domain/marketAsset';

export const DEFAULT_WATCHLIST_IDS = ['bitcoin', 'ethereum', 'solana'];

export interface WatchlistState {
  watchlistIds: string[];
  searchQuery: string;
  filterMode: FilterMode;
  sortBy: SortMode;
  toggleWatchlist: (assetId: string) => void;
  setSearchQuery: (query: string) => void;
  setFilterMode: (mode: FilterMode) => void;
  setSortBy: (sortBy: SortMode) => void;
  reset: () => void;
}

export const useWatchlistStore = create<WatchlistState>()((set) => ({
  watchlistIds: DEFAULT_WATCHLIST_IDS,
  searchQuery: '',
  filterMode: 'all',
  sortBy: 'marketCap',
  toggleWatchlist: (assetId) =>
    set((state) => {
      const exists = state.watchlistIds.includes(assetId);
      return {
        watchlistIds: exists
          ? state.watchlistIds.filter((id) => id !== assetId)
          : [...state.watchlistIds, assetId],
      };
    }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setFilterMode: (filterMode) => set({ filterMode }),
  setSortBy: (sortBy) => set({ sortBy }),
  reset: () =>
    set({
      watchlistIds: DEFAULT_WATCHLIST_IDS,
      searchQuery: '',
      filterMode: 'all',
      sortBy: 'marketCap',
    }),
}));
