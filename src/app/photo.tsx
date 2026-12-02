import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image as ReactNativeImage, Linking, StyleSheet, View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/buttons';
import { MessageBlock } from '@/components/feedback';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useAppState } from '@/features/app-state';
import { AppError, toUserMessage } from '@/lib/app-error';

const MAX_BYTES = 12 * 1024 * 1024;

export default function PhotoScreen() {
  const params = useLocalSearchParams<{ source?: string }>();
  const source = Array.isArray(params.source) ? params.source[0] : params.source;
  const { setDraftImageUri } = useAppState();
  const [uri, setUri] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (source === 'camera') {
      void pick('camera');
    } else if (source === 'library') {
      void pick('library');
    }
  }, [source]);

  async function pick(kind: 'camera' | 'library') {
    setMessage(null);
    try {
      const permission =
        kind === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setMessage(new AppError(kind === 'camera' ? 'camera-denied' : 'library-denied').message);
        return;
      }
      const result =
        kind === 'camera'
          ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 })
          : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset?.uri) {
        setMessage(new AppError('missing-image').message);
        return;
      }
      if (asset.fileSize && asset.fileSize > MAX_BYTES) {
        setMessage(new AppError('image-too-large').message);
        return;
      }
      setUri(asset.uri);
    } catch (error) {
      setMessage(toUserMessage(error));
    }
  }

  function useSample() {
    try {
      const loaded = require('@/assets/images/sample-room.png') as unknown;
      if (typeof loaded === 'string') {
        setUri(loaded);
        setMessage(null);
        return;
      }
      if (typeof loaded === 'object' && loaded && 'uri' in loaded && typeof loaded.uri === 'string') {
        setUri(loaded.uri);
        setMessage(null);
        return;
      }
      const resolve = ReactNativeImage.resolveAssetSource;
      if (typeof resolve === 'function') {
        const resolved = resolve(loaded as number);
        if (resolved?.uri) {
          setUri(resolved.uri);
          setMessage(null);
          return;
        }
      }
      setMessage('De voorbeeldfoto kon niet worden geopend. Kies een foto uit je galerij.');
    } catch {
      setMessage('De voorbeeldfoto kon niet worden geopend. Kies een foto uit je galerij.');
    }
  }

  function continueNext() {
    if (!uri) {
      setMessage(new AppError('missing-image').message);
      return;
    }
    setDraftImageUri(uri);
    router.push('/room');
  }

  return (
    <Screen header>
      <ThemedText themeColor="textSecondary">
        Maak een foto van je kamer of kies er een uit je galerij. De foto blijft op dit toestel, tot je zelf kiest voor een AI-voorbeeld of een ruimte in je account opslaat.
      </ThemedText>
      {uri ? (
        <Image source={{ uri }} style={styles.preview} contentFit="cover" />
      ) : (
        <View style={styles.placeholder}>
          <ThemedText themeColor="textSecondary">Nog geen foto gekozen.</ThemedText>
        </View>
      )}
      {message ? <MessageBlock title="Foto lukt niet" body={message} /> : null}
      {message?.includes('instellingen') ? (
        <SecondaryButton label="Open telefooninstellingen" onPress={() => Linking.openSettings()} />
      ) : null}
      <PrimaryButton label="Foto maken" onPress={() => void pick('camera')} />
      <SecondaryButton label="Foto kiezen" onPress={() => void pick('library')} />
      <SecondaryButton label="Gebruik een voorbeeldfoto" onPress={useSample} />
      <SecondaryButton label="Opnieuw proberen" onPress={() => setUri(null)} />
      <PrimaryButton label="Doorgaan" onPress={continueNext} disabled={!uri} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: '100%',
    height: 360,
    borderRadius: 24,
  },
  placeholder: {
    height: 220,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
