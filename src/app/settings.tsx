import { Alert } from 'react-native';

import { SecondaryButton } from '@/components/buttons';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { useAuth } from '@/features/auth';

export default function SettingsScreen() {
  const { clearLocalData } = useAppState();
  const { configured, email } = useAuth();

  function confirmClear() {
    Alert.alert(
      'Lokale gegevens wissen',
      email
        ? 'Filters en je keuze over het AI-voorbeeld gaan van dit toestel af. Favorieten en ruimtes in je account blijven staan en komen daarna terug.'
        : 'Favorieten, vergelijkingen, opgeslagen ruimtes en je keuze over het AI-voorbeeld worden van dit toestel verwijderd.',
      [
        { text: 'Annuleren', style: 'cancel' },
        { text: 'Wissen', style: 'destructive', onPress: clearLocalData },
      ],
    );
  }

  return (
    <Screen header>
      <ThemedText>
        {email
          ? `Je bent ingelogd als ${email}. Favorieten en ruimtes staan in je account en ook op dit toestel.`
          : configured
            ? 'Zonder account bewaart de app alles alleen op dit toestel. Inloggen kan via Profiel.'
            : 'Cloud is nog niet ingesteld. Alles blijft op dit toestel.'}
      </ThemedText>
      <ThemedText themeColor="textSecondary">
        De vloeren komen van Demo Woonhuis. Dat is geen echte winkel. Een echt vloervoorbeeld kan via een programma op je computer, nadat je daar toestemming voor geeft. De geheime sleutel staat niet in deze app.
      </ThemedText>
      <SecondaryButton label="Wis lokale gegevens" onPress={confirmClear} />
    </Screen>
  );
}
