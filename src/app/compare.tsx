import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { FloorSwatch } from '@/components/floor-swatch';
import { MessageBlock } from '@/components/feedback';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import { useCatalog } from '@/hooks/use-catalog';
import { useTheme } from '@/hooks/use-theme';
import { COLOR_LABELS, formatPrice, STYLE_LABELS, SURFACE_LABELS, SWATCH_COLORS } from '@/lib/labels';

export default function CompareScreen() {
  const theme = useTheme();
  const { products, loading, error } = useCatalog();
  const { compareIds, removeCompareId, activeImageUri } = useAppState();
  const chosen = (products ?? []).filter((product) => compareIds.includes(product.id));

  return (
    <Screen header>
      <ThemedText themeColor="textSecondary">
        Dezelfde kamer, met maximaal drie demovloeren naast elkaar.
      </ThemedText>
      {loading ? <ThemedText type="small">Producten laden...</ThemedText> : null}
      {error ? <MessageBlock title="Vergelijken mislukt" body={error} /> : null}
      {!loading && chosen.length === 0 ? (
        <MessageBlock title="Nog niets om te vergelijken" body="Open een vloer in je kamer en kies Vergelijken." />
      ) : null}
      {!activeImageUri && chosen.length > 0 ? (
        <MessageBlock title="Geen kamerfoto" body="De productgegevens staan hier wel. Maak een foto om de vloer in je kamer te zien." />
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {chosen.map((product) => (
          <View
            key={product.id}
            style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
            <View style={styles.swatch}>
              <FloorSwatch color={product.color} pattern={product.pattern} />
              {activeImageUri ? (
                <View style={[styles.tint, { backgroundColor: SWATCH_COLORS[product.color] }]} />
              ) : null}
            </View>
            <ThemedText type="smallBold">{product.name}</ThemedText>
            <ThemedText type="small">{formatPrice(product.price, product.currency)}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {product.retailer}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {product.material} · {STYLE_LABELS[product.style]} · {COLOR_LABELS[product.color]} · {SURFACE_LABELS[product.surface]}
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}>
              <ThemedText type="smallBold">Bekijk product</ThemedText>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => removeCompareId(product.id)}>
              <ThemedText type="small">Haal weg</ThemedText>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: Spacing.three,
    paddingBottom: Spacing.three,
  },
  card: {
    width: 260,
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  swatch: {
    height: 140,
    borderRadius: 16,
    overflow: 'hidden',
  },
  tint: {
    ...StyleSheet.absoluteFill,
    opacity: 0.15,
  },
});
