import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { Alert, Pressable, Share, StyleSheet, View } from 'react-native';

import { MessageBlock } from '@/components/feedback';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import { useAuth } from '@/features/auth';
import { useTheme } from '@/hooks/use-theme';

export default function RoomsScreen() {
  const theme = useTheme();
  const { rooms, setDraftImageUri, ensureShareToken } = useAppState();
  const { configured, email } = useAuth();

  function shareRoom(roomId: string) {
    if (!email) {
      Alert.alert('Log eerst in', 'Een deel-link hoort bij je account. Ga naar Profiel om in te loggen.');
      return;
    }
    const token = ensureShareToken(roomId);
    if (!token) return;
    const url = Linking.createURL(`/shared/${token}`);
    void Share.share({ message: `Bekijk mijn ruimte in AI Interior: ${url}` });
  }

  return (
    <Screen header>
      <ThemedText themeColor="textSecondary">
        {email
          ? 'Ruimtes in je account komen ook op je andere toestellen terug.'
          : configured
            ? 'Zonder account blijven ruimtes op dit toestel.'
            : 'Cloud is nog niet ingesteld. Ruimtes blijven op dit toestel.'}
      </ThemedText>
      {rooms.length === 0 ? (
        <MessageBlock title="Nog geen ruimtes" body="Maak een foto, bekijk een vloer en kies Opslaan." />
      ) : null}
      {rooms.map((room) => (
        <View key={room.id} style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setDraftImageUri(room.imageUri);
              router.push('/room');
            }}>
            {room.imageUri ? <Image source={{ uri: room.imageUri }} style={styles.image} contentFit="cover" /> : null}
            <View style={styles.copy}>
              <ThemedText type="smallBold">{room.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {room.visualizations.length === 1
                  ? '1 opgeslagen vloer'
                  : `${room.visualizations.length} opgeslagen vloeren`}
              </ThemedText>
            </View>
          </Pressable>
          {configured ? (
            <Pressable accessibilityRole="button" onPress={() => shareRoom(room.id)} style={styles.share}>
              <ThemedText type="smallBold">Deel</ThemedText>
            </Pressable>
          ) : null}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  image: {
    height: 160,
    width: '100%',
  },
  copy: {
    padding: Spacing.three,
    gap: Spacing.one,
  },
  share: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
  },
});
