import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/buttons';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

export default function HomeScreen() {
  return (
    <Screen tab>
      <View style={styles.hero}>
        <ThemedText type="small" themeColor="textSecondary">
          AI INTERIOR
        </ThemedText>
        <ThemedText type="subtitle" style={styles.title}>
          Geef je ruimte een nieuwe look.
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          Maak een foto van je kamer en ontdek hoe verschillende vloeren eruitzien.
        </ThemedText>
      </View>
      <View style={styles.actions}>
        <PrimaryButton label="Nieuwe ruimte" onPress={() => router.push({ pathname: '/photo', params: { source: 'choose' } })} />
        <SecondaryButton label="Foto kiezen" onPress={() => router.push({ pathname: '/photo', params: { source: 'library' } })} />
        <SecondaryButton label="Foto maken" onPress={() => router.push({ pathname: '/photo', params: { source: 'camera' } })} />
        <SecondaryButton label="Mijn favorieten" onPress={() => router.push('/favorites')} />
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        De vloeren in deze versie zijn demoproducten van Demo Woonhuis. Het zijn geen echte winkelvloeren.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: Spacing.two,
    paddingTop: Spacing.four,
  },
  title: {
    fontSize: 36,
    lineHeight: 42,
  },
  actions: {
    gap: Spacing.two,
  },
});
