import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { SWATCH_COLORS } from '@/lib/labels';
import type { ProductColor, ProductPattern } from '@/types/product';

type FloorSwatchProps = {
  color: ProductColor;
  pattern: ProductPattern;
  style?: StyleProp<ViewStyle>;
};

export function FloorSwatch({ color, pattern, style }: FloorSwatchProps) {
  const base = SWATCH_COLORS[color];
  return (
    <View style={[styles.fill, { backgroundColor: base }, style]}>
      {pattern === 'straight' ? <Planks /> : null}
      {pattern === 'herringbone' ? <Diagonal angle="-32deg" /> : null}
      {pattern === 'chevron' ? <Diagonal angle="32deg" /> : null}
      {pattern === 'tile' ? <Tiles /> : null}
      {pattern === 'concrete' ? <View style={[styles.concrete, { backgroundColor: shade(base) }]} /> : null}
    </View>
  );
}

function Planks() {
  return (
    <View style={styles.lines}>
      {Array.from({ length: 7 }, (_, index) => (
        <View key={index} style={[styles.plank, index % 2 === 0 ? styles.plankLight : styles.plankDark]} />
      ))}
    </View>
  );
}

function Tiles() {
  return (
    <View style={styles.tiles}>
      {Array.from({ length: 6 }, (_, index) => (
        <View key={index} style={styles.tile} />
      ))}
    </View>
  );
}

function Diagonal({ angle }: { angle: string }) {
  return (
    <View style={[styles.lines, { transform: [{ rotate: angle }] }]}>
      {Array.from({ length: 10 }, (_, index) => (
        <View key={index} style={[styles.plank, index % 2 === 0 ? styles.plankLight : styles.plankDark]} />
      ))}
    </View>
  );
}

function shade(hex: string): string {
  return hex === '#2C2A28' ? '#3A3835' : 'rgba(255,255,255,0.18)';
}

const styles = StyleSheet.create({
  fill: {
    overflow: 'hidden',
    width: '100%',
    height: '100%',
  },
  lines: {
    flex: 1,
  },
  plank: {
    flex: 1,
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(60, 40, 20, 0.18)',
  },
  plankLight: {
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  plankDark: {
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  tiles: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tile: {
    width: '50%',
    height: '33.33%',
    borderWidth: 2,
    borderColor: 'rgba(60, 40, 20, 0.16)',
  },
  concrete: {
    flex: 1,
    opacity: 0.45,
  },
});
