import NetInfo from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function OfflineBanner() {
  const theme = useTheme();
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const subscription = NetInfo.addEventListener((state) => {
      setOffline(state.isConnected === false);
    });
    return () => {
      subscription();
    };
  }, []);

  if (!offline) return null;

  return (
    <View style={[styles.banner, { backgroundColor: theme.backgroundSelected }]}>
      <ThemedText type="small">
        {'Geen internet. Demoproducten blijven beschikbaar. Een AI-voorbeeld lukt pas als er weer verbinding is.'}
      </ThemedText>
    </View>
  );
}

export function MessageBlock({ title, body }: { title: string; body: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.message, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <ThemedText type="smallBold">{title}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {body}
      </ThemedText>
    </View>
  );
}

export function ProductSkeleton() {
  const theme = useTheme();
  return (
    <View style={styles.skeletonList}>
      {Array.from({ length: 3 }, (_, index) => (
        <View key={index} style={[styles.skeleton, { backgroundColor: theme.backgroundSelected }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  message: {
    borderWidth: 1,
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  skeletonList: {
    gap: Spacing.three,
  },
  skeleton: {
    height: 280,
    borderRadius: 24,
  },
});
