import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { ProductCard } from '@/components/product-card';
import { MessageBlock } from '@/components/feedback';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { useAuth } from '@/features/auth';
import { useCatalog } from '@/hooks/use-catalog';

export default function FavoritesScreen() {
  const { products, loading, error } = useCatalog();
  const { favoriteIds, toggleFavoriteId, activeImageUri } = useAppState();
  const { email } = useAuth();
  const favorites = useMemo(
    () => (products ?? []).filter((product) => favoriteIds.includes(product.id)),
    [favoriteIds, products],
  );

  return (
    <Screen tab>
      <ThemedText type="subtitle" style={{ fontSize: 34, lineHeight: 40 }}>
        Favorieten
      </ThemedText>
      {loading ? <ThemedText type="small">Producten laden...</ThemedText> : null}
      {error ? <MessageBlock title="Favorieten laden mislukt" body={error} /> : null}
      {!loading && favorites.length === 0 ? (
        <MessageBlock
          title="Nog geen favorieten"
          body={
            email
              ? 'Tik op het hartje bij een vloer om hem te bewaren in je account.'
              : 'Tik op het hartje bij een vloer om hem te bewaren op dit toestel.'
          }
        />
      ) : null}
      <View style={{ gap: 16 }}>
        {favorites.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            favorite
            onOpen={() => router.push({ pathname: '/product/[id]', params: { id: product.id } })}
            onToggleFavorite={() => toggleFavoriteId(product.id)}
            onPreview={() => {
              if (!activeImageUri) {
                router.push('/photo');
                return;
              }
              router.push({ pathname: '/preview/[productId]', params: { productId: product.id } });
            }}
          />
        ))}
      </View>
    </Screen>
  );
}
