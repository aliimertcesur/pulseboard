import React from 'react';
import { StyleSheet, View } from 'react-native';
import { palette } from '../../../core/theme/colors';

interface SparklineBarsProps {
  prices: number[];
  isPositive: boolean;
}

export function SparklineBars({ prices, isPositive }: SparklineBarsProps) {
  const sample = prices.slice(-14);
  const min = Math.min(...sample);
  const max = Math.max(...sample);
  const span = max - min;
  const barColor = isPositive ? palette.positive : palette.negative;

  return (
    <View style={styles.container} accessibilityLabel="7 day price trend">
      {sample.map((price, index) => {
        const ratio = span === 0 ? 0.5 : (price - min) / span;
        const barHeight = Math.max(5, Math.round(5 + ratio * 23));
        return (
          <View
            key={`${index}-${price}`}
            style={[
              styles.bar,
              {
                height: barHeight,
                backgroundColor: barColor,
                opacity: 0.45 + ratio * 0.55,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 28,
    gap: 2,
  },
  bar: {
    width: 3,
    borderRadius: 2,
  },
});
