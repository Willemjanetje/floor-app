import { Screen } from '@/components/screen';
import { SecondaryButton } from '@/components/buttons';
import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { useAuth } from '@/features/auth';

export default function PrivacyScreen() {
  const { realPreviewChoice, setRealPreviewChoice } = useAppState();
  const { configured, email } = useAuth();

  return (
    <Screen header>
      <ThemedText type="smallBold">Waar blijft je foto?</ThemedText>
      <ThemedText>
        Een demovoorbeeld blijft op dit toestel. De app stuurt die foto dan nergens heen.
      </ThemedText>
      <ThemedText>
        Een echt AI-voorbeeld gaat alleen weg als jij daar zelf voor kiest. De foto gaat dan eerst naar een programma op jouw computer en daarna naar OpenAI, alleen om de gekozen vloer te laten zien. De geheime sleutel staat op die computer, niet in deze app.
      </ThemedText>
      {configured ? (
        <ThemedText>
          {email
            ? 'Omdat je bent ingelogd, gaan opgeslagen ruimtes en hun foto’s ook naar je account in de cloud (Supabase). Alleen jij kunt die zien, behalve als je zelf een deel-link maakt. Een deel-link is alleen om te bekijken.'
            : 'Als je later inlogt, gaan opgeslagen ruimtes en hun foto’s naar je account in de cloud (Supabase). Zonder account blijven ze op dit toestel.'}
        </ThemedText>
      ) : (
        <ThemedText>Cloud is nog niet ingesteld. Opgeslagen ruimtes blijven dan op dit toestel.</ThemedText>
      )}
      <ThemedText type="smallBold">Hoe lang blijft de foto bewaard?</ThemedText>
      <ThemedText>
        Op dit toestel: tot je de lokale gegevens wist. In je account: zolang het account bestaat. Wissen op dit toestel haalt je account niet leeg; favorieten en ruimtes komen daarna terug uit de cloud.
      </ThemedText>
      <ThemedText type="smallBold">Wat doet de AI met de foto?</ThemedText>
      <ThemedText>
        Alleen de vloer in dezelfde kamer laten zien. Muren en meubels horen hetzelfde te blijven, maar een AI-beeld kan daarvan afwijken. Het blijft een voorbeeld van een demovloer, geen foto uit een winkel.
      </ThemedText>
      <ThemedText type="smallBold">Demoproducten</ThemedText>
      <ThemedText>
        Productnamen en prijzen zijn verzonnen voorbeelden van Demo Woonhuis. Ze komen niet uit een echte winkel, en je kunt hier niets kopen.
      </ThemedText>
      {realPreviewChoice === 'unset' ? null : (
        <SecondaryButton label="Keuze over het AI-voorbeeld opnieuw vragen" onPress={() => setRealPreviewChoice('unset')} />
      )}
    </Screen>
  );
}
