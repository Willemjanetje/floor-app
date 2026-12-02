import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { SecondaryButton } from '@/components/buttons';
import { MessageBlock } from '@/components/feedback';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import { useTheme } from '@/hooks/use-theme';
import { CATEGORY_LABELS } from '@/lib/labels';
import type { InteriorCategory } from '@/types/product';

const ACTIVE: ('floor' | 'rug')[] = ['floor', 'rug'];
const LATER: InteriorCategory[] = ['wall', 'sofa', 'furniture', 'curtain', 'lighting', 'decoration'];

export default function RoomScreen() {
  const theme = useTheme();
  const { activeImageUri, setKind } = useAppState();

  function choose(kind: 'floor' | 'rug') {
    setKind(kind);
    router.push('/discover');
  }

  return (
    <Screen header>
      {activeImageUri ? (
        <Image source={{ uri: activeImageUri }} style={styles.photo} contentFit="cover" />
      ) : (
        <MessageBlock title="Geen foto" body="Kies eerst een foto van je kamer." />
      )}
      {!activeImageUri ? <SecondaryButton label="Foto kiezen" onPress={() => router.push('/photo')} /> : null}
      <ThemedText type="smallBold">Wat wil je aanpassen?</ThemedText>
      <View style={styles.grid}>
        {ACTIVE.map((kind) => (
          <Pressable
            key={kind}
            accessibilityRole="button"
            onPress={() => choose(kind)}
            style={[styles.choice, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
            <ThemedText type="smallBold">{CATEGORY_LABELS[kind]}</ThemedText>
          </Pressable>
        ))}
        {LATER.map((kind) => (
          <View key={kind} style={[styles.choice, { backgroundColor: theme.backgroundSelected, borderColor: theme.border }]}>
            <ThemedText type="small" themeColor="textSecondary">
              {CATEGORY_LABELS[kind]}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Binnenkort
            </ThemedText>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    height: 320,
    borderRadius: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  choice: {
    width: '47%',
    minHeight: 84,
    borderRadius: 18,
    borderWidth: 1,
    padding: Spacing.three,
    justifyContent: 'center',
    gap: Spacing.one,
  },
});
