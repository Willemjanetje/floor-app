import { Pressable, StyleSheet, View } from 'react-native';

import { FloorSwatch } from '@/components/floor-swatch';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatPrice, PATTERN_LABELS, SURFACE_LABELS } from '@/lib/labels';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
  favorite: boolean;
  onOpen: () => void;
  onToggleFavorite: () => void;
  onPreview?: () => void;
};

export function ProductCard({ product, favorite, onOpen, onToggleFavorite, onPreview }: ProductCardProps) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <Pressable accessibilityRole="button" onPress={onOpen}>
        <View style={styles.imageWrap}>
          <FloorSwatch color={product.color} pattern={product.pattern} />
          <View style={[styles.badge, { backgroundColor: theme.background }]}>
            <ThemedText type="small">Demo</ThemedText>
          </View>
        </View>
        <View style={styles.body}>
          <ThemedText type="smallBold" style={styles.name}>
            {product.name}
          </ThemedText>
          <ThemedText type="smallBold">{formatPrice(product.price, product.currency)}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {product.retailer} · {SURFACE_LABELS[product.surface]} · {PATTERN_LABELS[product.pattern]}
          </ThemedText>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel="Favoriet" hitSlop={8} onPress={onToggleFavorite}>
          <ThemedText type="subtitle" style={{ fontSize: 22, color: favorite ? theme.danger : theme.textSecondary }}>
            {favorite ? '♥' : '♡'}
          </ThemedText>
        </Pressable>
        {onPreview ? (
          <Pressable accessibilityRole="button" onPress={onPreview} style={[styles.preview, { borderColor: theme.border }]}>
            <ThemedText type="smallBold">Bekijk in mijn kamer</ThemedText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageWrap: {
    height: 220,
  },
  badge: {
    position: 'absolute',
    top: Spacing.two,
    left: Spacing.two,
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  body: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
  name: {
    fontSize: 18,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
  },
  preview: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
