import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type BeforeAfterProps = {
  uri: string;
  tint: string;
  afterUri?: string;
};

export function BeforeAfter({ uri, tint, afterUri }: BeforeAfterProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(1);
  const [ratio, setRatio] = useState(0.5);

  function moveTo(locationX: number) {
    setRatio(clamp(locationX / width));
  }

  return (
    <View style={styles.wrap}>
      <View
        style={[styles.frame, { backgroundColor: theme.backgroundSelected }]}
        onLayout={(event) => {
          const next = event.nativeEvent.layout.width;
          setWidth(next || 1);
        }}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={(event) => moveTo(event.nativeEvent.locationX)}
        onResponderMove={(event) => moveTo(event.nativeEvent.locationX)}>
        <Image source={{ uri: afterUri ?? uri }} style={styles.image} contentFit="cover" />
        {afterUri ? null : <View style={[styles.overlay, { backgroundColor: tint }]} />}
        <View style={[styles.beforeClip, { width: width * ratio, pointerEvents: 'none' }]}>
          <Image source={{ uri }} style={[styles.image, { width }]} contentFit="cover" />
        </View>
        <View style={[styles.handle, { left: width * ratio - 1, backgroundColor: theme.accentText, pointerEvents: 'none' }]} />
        <View style={[styles.labels, { pointerEvents: 'none' }]}>
          <ThemedText type="smallBold" style={styles.label}>
            Origineel
          </ThemedText>
          <ThemedText type="smallBold" style={styles.label}>
            Nieuwe vloer
          </ThemedText>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={() => setRatio(0.98)} style={[styles.action, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="smallBold">Origineel bekijken</ThemedText>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setRatio(0.02)} style={[styles.action, { backgroundColor: theme.backgroundElement }]}>
          <ThemedText type="smallBold">Nieuwe vloer bekijken</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

function clamp(value: number): number {
  if (Number.isNaN(value)) return 0.5;
  return Math.min(0.98, Math.max(0.02, value));
}

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.two,
  },
  frame: {
    height: 420,
    borderRadius: 24,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '48%',
    opacity: 0.78,
  },
  beforeClip: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  handle: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
  },
  labels: {
    position: 'absolute',
    left: Spacing.two,
    right: Spacing.two,
    bottom: Spacing.two,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    backgroundColor: 'rgba(28, 25, 23, 0.72)',
    color: '#FFFFFF',
    overflow: 'hidden',
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  action: {
    borderRadius: 999,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
});
