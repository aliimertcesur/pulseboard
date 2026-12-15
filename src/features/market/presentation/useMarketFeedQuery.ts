import { useQuery } from '@tanstack/react-query';
import { fetchMarketFeed } from '../api/marketApiClient';

export function useMarketFeedQuery() {
  return useQuery({
    queryKey: ['market-feed'],
    queryFn: () => fetchMarketFeed(),
    staleTime: 45_000,
    refetchInterval: 60_000,
  });
}
