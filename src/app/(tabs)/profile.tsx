import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { SecondaryButton } from '@/components/buttons';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth';
import { useTheme } from '@/hooks/use-theme';

const LINKS = [
  { href: '/rooms' as const, label: 'Mijn ruimtes' },
  { href: '/favorites' as const, label: 'Mijn favorieten' },
  { href: '/settings' as const, label: 'Instellingen' },
  { href: '/privacy' as const, label: 'Privacy' },
  { href: '/about' as const, label: 'Over de app' },
];

export default function ProfileScreen() {
  const theme = useTheme();
  const { configured, email, signOut } = useAuth();

  return (
    <Screen tab>
      <ThemedText type="subtitle" style={styles.title}>
        Profiel
      </ThemedText>
      {!configured ? (
        <ThemedText themeColor="textSecondary">
          Cloud is nog niet ingesteld. Favorieten en ruimtes blijven op dit toestel.
        </ThemedText>
      ) : email ? (
        <>
          <ThemedText themeColor="textSecondary">Je bent ingelogd als {email}.</ThemedText>
          <SecondaryButton label="Uitloggen" onPress={() => void signOut()} />
        </>
      ) : (
        <>
          <ThemedText themeColor="textSecondary">
            Zonder account blijven favorieten en ruimtes op dit toestel.
          </ThemedText>
          <SecondaryButton label="Inloggen" onPress={() => router.push('/login')} />
          <SecondaryButton label="Account maken" onPress={() => router.push('/register')} />
        </>
      )}
      {LINKS.map((link) => (
        <Pressable
          key={link.href}
          accessibilityRole="button"
          onPress={() => router.push(link.href)}
          style={[styles.row, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <ThemedText type="smallBold">{link.label}</ThemedText>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 34,
    lineHeight: 40,
  },
  row: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
});
