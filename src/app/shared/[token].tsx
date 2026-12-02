import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { MessageBlock } from '@/components/feedback';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { fetchSharedRoom } from '@/services/cloud/sync';
import { supabase } from '@/services/supabase/client';
import type { SavedRoom } from '@/types/room';

export default function SharedRoomScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const [room, setRoom] = useState<SavedRoom | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!token || !supabase) return;
    let alive = true;
    fetchSharedRoom(supabase, token)
      .then((next) => {
        if (!alive) return;
        if (!next) {
          setFailed(true);
          return;
        }
        setRoom(next);
        setFailed(false);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [token]);

  const unavailable = !token || !supabase || failed;

  return (
    <Screen header>
      <ThemedText themeColor="textSecondary">Dit is een gedeelde ruimte. Je kunt hem alleen bekijken.</ThemedText>
      {unavailable ? <MessageBlock title="Link werkt niet" body="Deze ruimte is niet gevonden, of cloud is nog niet ingesteld." /> : null}
      {room ? (
        <>
          {room.imageUri ? <Image source={{ uri: room.imageUri }} style={styles.image} contentFit="cover" /> : null}
          <ThemedText type="subtitle">{room.name}</ThemedText>
          <ThemedText themeColor="textSecondary">
            {room.visualizations.length === 1
              ? '1 opgeslagen vloer'
              : `${room.visualizations.length} opgeslagen vloeren`}
          </ThemedText>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: {
    height: 220,
    width: '100%',
    borderRadius: 20,
    marginTop: Spacing.two,
  },
});
