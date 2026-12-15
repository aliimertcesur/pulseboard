import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { palette } from '../../../core/theme/colors';
import {
  formatCompactUsd,
  formatPercentChange,
  formatUsd,
} from '../../../core/utils/formatters';
import {
  filterAndSortAssets,
  MarketAsset,
  SortMode,
} from '../domain/marketAsset';
import { useWatchlistStore } from '../store/watchlistStore';
import { SparklineBars } from './SparklineBars';
import { useMarketFeedQuery } from './useMarketFeedQuery';

export function MarketDashboardScreen() {
  const { data, isLoading, isFetching, refetch } = useMarketFeedQuery();
  const {
    watchlistIds,
    searchQuery,
    filterMode,
    sortBy,
    toggleWatchlist,
    setSearchQuery,
    setFilterMode,
    setSortBy,
  } = useWatchlistStore();

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const assets = data?.assets ?? [];
  const source = data?.source ?? 'live';

  const visibleAssets = useMemo(
    () =>
      filterAndSortAssets(assets, {
        query: searchQuery,
        filterMode,
        watchlistIds,
        sortBy,
      }),
    [assets, searchQuery, filterMode, watchlistIds, sortBy],
  );

  const summary = useMemo(() => {
    const totalCap = assets.reduce((acc, item) => acc + item.marketCapUsd, 0);
    const topGainer = [...assets].sort(
      (a, b) => b.change24hPercent - a.change24hPercent,
    )[0];
    return { totalCap, topGainer };
  }, [assets]);

  return (
    <View style={styles.root}>
      <View style={styles.shell}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>PulseBoard</Text>
            <Text style={styles.subtitle}>
              Real-Time Market & Watchlist Tracker
            </Text>
          </View>
          <View style={styles.headerActions}>
            <View
              style={[
                styles.statusPill,
                {
                  backgroundColor:
                    source === 'live' ? palette.positiveBg : palette.warningBg,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color:
                      source === 'live' ? palette.positive : palette.warning,
                  },
                ]}
              >
                {source === 'live' ? '● LIVE API' : '● CACHED SNAPSHOT'}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                void refetch();
              }}
              style={styles.refreshBtn}
            >
              <Text style={styles.refreshBtnText}>
                {isFetching ? 'Syncing...' : '↻ Refresh'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Tracked Market Cap</Text>
            <Text style={styles.kpiValue}>
              {summary.totalCap > 0
                ? formatCompactUsd(summary.totalCap)
                : '--'}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>24h Top Mover</Text>
            <Text style={[styles.kpiValue, { color: palette.positive }]}>
              {summary.topGainer
                ? `${summary.topGainer.symbol} ${formatPercentChange(summary.topGainer.change24hPercent)}`
                : '--'}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Watchlist</Text>
            <Text style={[styles.kpiValue, { color: palette.accent }]}>
              ★ {watchlistIds.length} Assets
            </Text>
          </View>
        </View>

        <View style={styles.searchBox}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search asset or ticker (e.g. BTC, Solana)..."
            placeholderTextColor={palette.textSecondary}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.controlsRow}>
          <View style={styles.segmentGroup}>
            <Pressable
              onPress={() => setFilterMode('all')}
              style={[
                styles.segmentBtn,
                filterMode === 'all' && styles.segmentBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  filterMode === 'all' && styles.segmentTextActive,
                ]}
              >
                All ({assets.length})
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setFilterMode('watchlist')}
              style={[
                styles.segmentBtn,
                filterMode === 'watchlist' && styles.segmentBtnActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  filterMode === 'watchlist' && styles.segmentTextActive,
                ]}
              >
                ★ Watchlist ({watchlistIds.length})
              </Text>
            </Pressable>
          </View>

          <View style={styles.sortGroup}>
            {(
              [
                ['marketCap', 'Cap'],
                ['change24h', '24h %'],
                ['price', 'Price'],
              ] as Array<[SortMode, string]>
            ).map(([key, label]) => (
              <Pressable
                key={key}
                onPress={() => setSortBy(key)}
                style={[
                  styles.sortChip,
                  sortBy === key && styles.sortChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.sortChipText,
                    sortBy === key && styles.sortChipTextActive,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={palette.accent} />
            <Text style={styles.emptySubtitle}>Loading market feed...</Text>
          </View>
        ) : (
          <FlatList
            data={visibleAssets}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={isFetching}
                onRefresh={() => {
                  void refetch();
                }}
                tintColor={palette.accent}
              />
            }
            ListEmptyComponent={
              <View style={styles.centerState}>
                <Text style={styles.emptyTitle}>No matching assets</Text>
                <Text style={styles.emptySubtitle}>
                  Try clearing your search query or star assets into your
                  watchlist.
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <AssetCard
                asset={item}
                isStarred={watchlistIds.includes(item.id)}
                isExpanded={expandedId === item.id}
                onToggleStar={() => toggleWatchlist(item.id)}
                onToggleExpand={() =>
                  setExpandedId((prev) => (prev === item.id ? null : item.id))
                }
              />
            )}
          />
        )}
      </View>
    </View>
  );
}

interface AssetCardProps {
  asset: MarketAsset;
  isStarred: boolean;
  isExpanded: boolean;
  onToggleStar: () => void;
  onToggleExpand: () => void;
}

function AssetCard({
  asset,
  isStarred,
  isExpanded,
  onToggleStar,
  onToggleExpand,
}: AssetCardProps) {
  const isPositive = asset.change24hPercent >= 0;
  const low7d = Math.min(...asset.sparkline7d);
  const high7d = Math.max(...asset.sparkline7d);
  const unitsPer1k =
    asset.currentPriceUsd > 0 ? 1000 / asset.currentPriceUsd : 0;

  return (
    <Pressable onPress={onToggleExpand} style={styles.card}>
      <View style={styles.cardMainRow}>
        <View style={styles.assetIdentity}>
          <View style={styles.tickerBadge}>
            <Text style={styles.tickerBadgeText}>
              {asset.symbol.slice(0, 4)}
            </Text>
          </View>
          <View>
            <Text style={styles.assetName}>{asset.name}</Text>
            <Text style={styles.assetSymbol}>{asset.symbol}</Text>
          </View>
        </View>

        <SparklineBars
          prices={asset.sparkline7d}
          isPositive={isPositive}
        />

        <View style={styles.priceColumn}>
          <Text style={styles.priceText}>
            {formatUsd(asset.currentPriceUsd)}
          </Text>
          <View
            style={[
              styles.changePill,
              {
                backgroundColor: isPositive
                  ? palette.positiveBg
                  : palette.negativeBg,
              },
            ]}
          >
            <Text
              style={[
                styles.changeText,
                { color: isPositive ? palette.positive : palette.negative },
              ]}
            >
              {formatPercentChange(asset.change24hPercent)}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={onToggleStar}
          hitSlop={10}
          style={styles.starBtn}
          accessibilityLabel={`Toggle ${asset.name} watchlist`}
        >
          <Text
            style={[
              styles.starIcon,
              { color: isStarred ? palette.warning : palette.textSecondary },
            ]}
          >
            {isStarred ? '★' : '☆'}
          </Text>
        </Pressable>
      </View>

      {isExpanded && (
        <View style={styles.drawerRow}>
          <View style={styles.drawerMetric}>
            <Text style={styles.drawerLabel}>Market Cap</Text>
            <Text style={styles.drawerValue}>
              {formatCompactUsd(asset.marketCapUsd)}
            </Text>
          </View>
          <View style={styles.drawerMetric}>
            <Text style={styles.drawerLabel}>24h Volume</Text>
            <Text style={styles.drawerValue}>
              {formatCompactUsd(asset.volume24hUsd)}
            </Text>
          </View>
          <View style={styles.drawerMetric}>
            <Text style={styles.drawerLabel}>7d Range</Text>
            <Text style={styles.drawerValue}>
              {formatUsd(low7d)} – {formatUsd(high7d)}
            </Text>
          </View>
          <View style={styles.drawerMetric}>
            <Text style={styles.drawerLabel}>$1,000 Allocation</Text>
            <Text style={[styles.drawerValue, { color: palette.accent }]}>
              {unitsPer1k >= 1
                ? unitsPer1k.toFixed(2)
                : unitsPer1k.toFixed(5)}{' '}
              {asset.symbol}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: palette.background,
    paddingTop: Platform.OS === 'web' ? 24 : 54,
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  title: {
    color: palette.textPrimary,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: palette.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  refreshBtn: {
    backgroundColor: palette.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: palette.border,
  },
  refreshBtnText: {
    color: palette.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  kpiLabel: {
    color: palette.textSecondary,
    fontSize: 11,
    marginBottom: 4,
  },
  kpiValue: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: palette.textPrimary,
    paddingVertical: 10,
    fontSize: 14,
  },
  clearText: {
    color: palette.textSecondary,
    fontSize: 15,
    paddingLeft: 8,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  segmentGroup: {
    flexDirection: 'row',
    backgroundColor: palette.surface,
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    borderColor: palette.border,
  },
  segmentBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  segmentBtnActive: {
    backgroundColor: palette.surfaceElevated,
  },
  segmentText: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: palette.textPrimary,
  },
  sortGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.border,
  },
  sortChipActive: {
    borderColor: palette.accent,
  },
  sortChipText: {
    color: palette.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  sortChipTextActive: {
    color: palette.accent,
  },
  listContent: {
    paddingBottom: 32,
    gap: 8,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: palette.border,
  },
  cardMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  assetIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  tickerBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: palette.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickerBadgeText: {
    color: palette.accent,
    fontWeight: '800',
    fontSize: 11,
  },
  assetName: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  assetSymbol: {
    color: palette.textSecondary,
    fontSize: 12,
    marginTop: 1,
  },
  priceColumn: {
    alignItems: 'flex-end',
    minWidth: 96,
  },
  priceText: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  changePill: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  changeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  starBtn: {
    paddingLeft: 6,
  },
  starIcon: {
    fontSize: 20,
  },
  drawerRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: palette.border,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  drawerMetric: {
    minWidth: 120,
  },
  drawerLabel: {
    color: palette.textSecondary,
    fontSize: 11,
    marginBottom: 2,
  },
  drawerValue: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  centerState: {
    paddingVertical: 64,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    color: palette.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  emptySubtitle: {
    color: palette.textSecondary,
    fontSize: 13,
    textAlign: 'center',
  },
});
