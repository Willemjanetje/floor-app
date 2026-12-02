import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ProductCard } from '@/components/product-card';
import { Screen } from '@/components/screen';
import { MessageBlock, ProductSkeleton } from '@/components/feedback';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import { useCatalog } from '@/hooks/use-catalog';
import { useTheme } from '@/hooks/use-theme';
import { applyFilters, countActiveFilters } from '@/lib/filters';
import { searchProducts } from '@/lib/search';

export default function DiscoverScreen() {
  const theme = useTheme();
  const { products, loading, error, reload } = useCatalog();
  const { filters, favoriteIds, toggleFavoriteId, activeImageUri } = useAppState();
  const [query, setQuery] = useState('');
  const filterKey = `${JSON.stringify(filters)}|${query}`;
  const [seenKey, setSeenKey] = useState(filterKey);
  const [updating, setUpdating] = useState(false);
  if (products && filterKey !== seenKey) {
    setSeenKey(filterKey);
    setUpdating(true);
  }

  useEffect(() => {
    if (!updating) return;
    const timer = setTimeout(() => setUpdating(false), 250);
    return () => clearTimeout(timer);
  }, [updating, seenKey]);

  const visible = useMemo(() => {
    if (!products) return [];
    return searchProducts(applyFilters(products, filters), query);
  }, [filters, products, query]);

  function openPreview(productId: string) {
    if (!activeImageUri) {
      router.push('/photo');
      return;
    }
    router.push({ pathname: '/preview/[productId]', params: { productId } });
  }

  return (
    <Screen tab>
      <ThemedText type="subtitle" style={styles.title}>
        Ontdek
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        Dit zijn demoproducten van Demo Woonhuis. Prijzen zijn voorbeelden, geen actuele winkelprijzen.
      </ThemedText>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Zoek, bijvoorbeeld visgraat of lichte eiken vloer"
        placeholderTextColor={theme.textSecondary}
        style={[styles.search, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
      />
      <Pressable accessibilityRole="button" onPress={() => router.push('/filters')} style={[styles.filterButton, { borderColor: theme.border }]}>
        <ThemedText type="smallBold">Filters ({countActiveFilters(filters)})</ThemedText>
      </Pressable>
      {loading ? (
        <View style={styles.gap}>
          <ThemedText type="small">Producten laden...</ThemedText>
          <ProductSkeleton />
        </View>
      ) : null}
      {error ? (
        <View style={styles.gap}>
          <MessageBlock title="Producten laden mislukt" body={error} />
          <Pressable accessibilityRole="button" onPress={() => void reload()}>
            <ThemedText type="smallBold">Opnieuw proberen</ThemedText>
          </Pressable>
        </View>
      ) : null}
      {updating && !loading ? <ThemedText type="small">Resultaten bijwerken...</ThemedText> : null}
      {!loading && !error && visible.length === 0 ? (
        <MessageBlock title="Geen resultaten" body="Pas je zoekwoord of filters aan." />
      ) : null}
      <View style={styles.gap}>
        {visible.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            favorite={favoriteIds.includes(product.id)}
            onOpen={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
            onToggleFavorite={() => toggleFavoriteId(product.id)}
            onPreview={() => openPreview(product.id)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 34,
    lineHeight: 40,
  },
  search: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
  filterButton: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gap: {
    gap: Spacing.three,
  },
});
