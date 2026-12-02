import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { BeforeAfter } from '@/components/before-after';
import { PrimaryButton, SecondaryButton } from '@/components/buttons';
import { MessageBlock } from '@/components/feedback';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import { useCatalog } from '@/hooks/use-catalog';
import { useTheme } from '@/hooks/use-theme';
import { toUserMessage } from '@/lib/app-error';
import { formatPrice, PATTERN_LABELS, SURFACE_LABELS } from '@/lib/labels';
import { openProductShop } from '@/lib/open-product-shop';
import { previewMode } from '@/lib/preview-mode';
import {
  generateDemoFloorPreview,
  generateFloorPreview,
  isRealPreviewConfigured,
} from '@/services/visualization/visualization-service';
import type { PreviewResult } from '@/types/room';

function one(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default function PreviewScreen() {
  const params = useLocalSearchParams<{ productId: string }>();
  const productId = one(params.productId);
  const theme = useTheme();
  const { products, loading } = useCatalog();
  const product = products?.find((item) => item.id === productId);
  const { activeImageUri, toggleFavoriteId, favoriteIds, addCompareId, saveRoom, realPreviewChoice, setRealPreviewChoice } =
    useAppState();
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [roomName, setRoomName] = useState('Mijn woonkamer');
  const [saved, setSaved] = useState(false);
  const mode = previewMode(isRealPreviewConfigured(), realPreviewChoice);
  const requestKey = `${product?.id ?? ''}:${activeImageUri ?? ''}:${attempt}:${mode}`;
  const [handledKey, setHandledKey] = useState(requestKey);
  if (requestKey !== handledKey) {
    setHandledKey(requestKey);
    setResult(null);
    setError(null);
    setSaved(false);
  }

  useEffect(() => {
    if (!product || !activeImageUri || mode === 'ask') return;
    let alive = true;
    const requestPreview = mode === 'real' ? generateFloorPreview : generateDemoFloorPreview;
    requestPreview({
      roomImageUri: activeImageUri,
      productId: product.id,
      productName: product.name,
      color: product.color,
      details: `${SURFACE_LABELS[product.surface]}, ${product.material}, ${PATTERN_LABELS[product.pattern]}`,
    })
      .then((preview) => {
        if (alive) setResult(preview);
      })
      .catch((caught: unknown) => {
        if (alive) setError(toUserMessage(caught));
      });
    return () => {
      alive = false;
    };
  }, [activeImageUri, handledKey, mode, product]);

  function save() {
    if (!activeImageUri || !result || !product) return;
    saveRoom({
      name: roomName,
      imageUri: activeImageUri,
      visualization: {
        id: result.id,
        productId: product.id,
        tint: result.tint,
        createdAt: result.createdAt,
      },
    });
    setSaved(true);
  }

  return (
    <Screen header>
      {mode === 'ask' && product && activeImageUri ? (
        <View style={styles.block}>
          <MessageBlock
            title="Foto versturen?"
            body="Voor een echt vloervoorbeeld gaat deze foto eerst naar een programma op jouw computer en daarna naar OpenAI. Alleen om de gekozen demovloer te laten zien. De winkel blijft een demo. Zonder deze keuze blijft de foto op dit toestel."
          />
          <PrimaryButton label="Foto versturen voor een AI-voorbeeld" onPress={() => setRealPreviewChoice('allow')} />
          <SecondaryButton label="Demovoorbeeld houden" onPress={() => setRealPreviewChoice('demo')} />
        </View>
      ) : null}
      {loading || (mode !== 'ask' && product && activeImageUri && !result && !error) ? (
        <ThemedText type="smallBold">Je nieuwe vloer wordt voorbereid...</ThemedText>
      ) : null}
      {!activeImageUri ? (
        <View style={styles.block}>
          <MessageBlock title="Geen kamerfoto" body="Maak of kies eerst een foto van je kamer." />
          <PrimaryButton label="Foto kiezen" onPress={() => router.push('/photo')} />
        </View>
      ) : null}
      {!loading && !product ? (
        <MessageBlock title="Niet beschikbaar" body="Dit demoproduct is niet meer beschikbaar." />
      ) : null}
      {error ? (
        <View style={styles.block}>
          <MessageBlock title="Voorbeeld mislukt" body={error} />
          <SecondaryButton label="Opnieuw proberen" onPress={() => setAttempt((value) => value + 1)} />
        </View>
      ) : null}
      {result && activeImageUri ? (
        <View style={styles.block}>
          <BeforeAfter uri={activeImageUri} tint={result.tint} afterUri={result.previewImageUri} />
          <ThemedText type="small" themeColor="textSecondary">
            {result.isDemo
              ? mode === 'demo' && isRealPreviewConfigured()
                ? 'Dit is een demovoorbeeld. De foto is op dit toestel gebleven.'
                : 'Dit is een demovoorbeeld. Er is nog geen AI-programma ingesteld, dus meubels en muren worden niet echt opnieuw getekend.'
              : 'Dit is een AI-voorbeeld van de gekozen demovloer, geen foto uit een winkel. Alleen de vloer hoort te veranderen.'}
          </ThemedText>
          {product ? (
            <View style={styles.block}>
              <ThemedText type="smallBold">{product.name}</ThemedText>
              <ThemedText type="small">
                {formatPrice(product.price, product.currency)} · {product.retailer}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {product.isDemo
                  ? 'Dit beeld is een voorbeeld van deze gekozen vloer. De knop hieronder hoort bij dit product. Er is nog geen echte winkelpagina. Je kamerfoto gaat niet mee naar de winkel.'
                  : 'Dit beeld is een voorbeeld van deze gekozen vloer. De knop hieronder opent de pagina van dit product. Je kamerfoto gaat niet mee naar de winkel.'}
              </ThemedText>
              <SecondaryButton label={`Bekijk bij ${product.retailer}`} onPress={() => openProductShop(product)} />
            </View>
          ) : null}
          <TextInput
            value={roomName}
            onChangeText={setRoomName}
            placeholder="Naam van de ruimte"
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
          />
          <PrimaryButton label={saved ? 'Opgeslagen' : 'Opslaan'} onPress={save} />
          {product ? (
            <SecondaryButton
              label={favoriteIds.includes(product.id) ? 'Verwijder favoriet' : 'Favoriet'}
              onPress={() => toggleFavoriteId(product.id)}
            />
          ) : null}
          <SecondaryButton
            label="Andere vloer proberen"
            onPress={() => router.push('/discover')}
          />
          <SecondaryButton
            label="Vergelijken"
            onPress={() => {
              if (product) addCompareId(product.id);
              router.push('/compare');
            }}
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: Spacing.two,
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
});
