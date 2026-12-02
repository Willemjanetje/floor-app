import { router, Slot, usePathname } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TABS = [
  { href: '/', label: 'Home' },
  { href: '/discover', label: 'Ontdek' },
  { href: '/favorites', label: 'Favorieten' },
  { href: '/profile', label: 'Profiel' },
] as const;

export default function AppTabs() {
  const path = usePathname();
  const theme = useTheme();

  return (
    <View style={styles.fill}>
      <Slot />
      <View style={[styles.bar, { backgroundColor: theme.backgroundElement, borderTopColor: theme.border }]}>
        {TABS.map((tab) => {
          const focused = tab.href === '/' ? path === '/' : path.startsWith(tab.href);
          return (
            <Pressable
              key={tab.href}
              accessibilityRole="button"
              onPress={() => router.push(tab.href)}
              style={styles.tab}>
              <ThemedText type="smallBold" style={{ color: focused ? theme.accent : theme.textSecondary }}>
                {tab.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  bar: {
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.two,
  },
  tab: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
  },
});
