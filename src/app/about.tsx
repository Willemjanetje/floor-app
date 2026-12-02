import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

export default function AboutScreen() {
  return (
    <Screen header>
      <ThemedText type="subtitle" style={{ fontSize: 32, lineHeight: 38 }}>
        AI Interior
      </ThemedText>
      <ThemedText>
        Een eerste versie waarmee je een foto van een kamer maakt en demovloeren in die kamer bekijkt.
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        Wat nu werkt: foto, democatalogus, filters, zoeken, favorieten, een vloervoorbeeld, vergelijken en een account als cloud is ingesteld. Het voorbeeld is een demokleur, of een AI-beeld als het programma op je computer draait.
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        Wat later komt: een officiële winkel, en andere interieuronderdelen zoals muren en meubels. Die onderdelen zijn in de app zichtbaar als Binnenkort.
      </ThemedText>
    </Screen>
  );
}
