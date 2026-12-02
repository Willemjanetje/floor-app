import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/buttons';
import { FloorSwatch } from '@/components/floor-swatch';
import { MessageBlock } from '@/components/feedback';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { useCatalog } from '@/hooks/use-catalog';
import { COLOR_LABELS, formatPrice, formatUpdatedAt, PATTERN_LABELS, STYLE_LABELS, SURFACE_LABELS } from '@/lib/labels';
import { openProductShop } from '@/lib/open-product-shop';

function one(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function ProductScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = one(params.id);
  const { products, loading, error } = useCatalog();
  const { favoriteIds, toggleFavoriteId, activeImageUri } = useAppState();
  const product = products?.find((item) => item.id === id);

  function preview() {
    if (!product) return;
    if (!activeImageUri) {
      router.push('/photo');
      return;
    }
    router.push({ pathname: '/preview/[productId]', params: { productId: product.id } });
  }

  return (
    <Screen header>
      {loading ? <ThemedText type="small">Producten laden...</ThemedText> : null}
      {error ? <MessageBlock title="Product laden mislukt" body={error} /> : null}
      {!loading && !product ? (
        <MessageBlock title="Niet beschikbaar" body="Dit demoproduct is niet meer beschikbaar." />
      ) : null}
      {product ? (
        <View style={styles.block}>
          <View style={styles.image}>
            <FloorSwatch color={product.color} pattern={product.pattern} />
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            Demoproduct · {product.retailer}
          </ThemedText>
          <ThemedText type="subtitle" style={styles.title}>
            {product.name}
          </ThemedText>
          <ThemedText type="smallBold">{formatPrice(product.price, product.currency)}</ThemedText>
          <ThemedText>{product.description}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {SURFACE_LABELS[product.surface]} · {product.material} · {COLOR_LABELS[product.color]} · {STYLE_LABELS[product.style]} · {PATTERN_LABELS[product.pattern]}
          </ThemedText>
          {product.dimensions ? (
            <ThemedText type="small" themeColor="textSecondary">
              Afmeting: {product.dimensions}
            </ThemedText>
          ) : null}
          <ThemedText type="small" themeColor="textSecondary">
            Demogegevens van {formatUpdatedAt(product.updatedAt)}. Dit is geen live winkelprijs.
          </ThemedText>
          <PrimaryButton label="Bekijk in mijn kamer" onPress={preview} />
          <SecondaryButton
            label={favoriteIds.includes(product.id) ? 'Verwijder favoriet' : 'Favoriet'}
            onPress={() => toggleFavoriteId(product.id)}
          />
          <SecondaryButton label={`Bekijk bij ${product.retailer}`} onPress={() => openProductShop(product)} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 12,
  },
  image: {
    height: 280,
    borderRadius: 24,
    overflow: 'hidden',
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
  },
});
