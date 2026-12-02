import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { OfflineBanner } from '@/components/feedback';
import { Colors } from '@/constants/theme';
import { AppStateProvider } from '@/features/app-state';
import { AuthProvider } from '@/features/auth';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => undefined);
  }, []);

  return (
    <AuthProvider>
      <AppStateProvider>
      <OfflineBanner />
      <Stack
        screenOptions={{
          headerTintColor: colors.accent,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.text },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="photo" options={{ title: 'Foto' }} />
        <Stack.Screen name="room" options={{ title: 'Jouw ruimte' }} />
        <Stack.Screen name="product/[id]" options={{ title: 'Product' }} />
        <Stack.Screen name="preview/[productId]" options={{ title: 'In je kamer' }} />
        <Stack.Screen name="compare" options={{ title: 'Vergelijken' }} />
        <Stack.Screen name="filters" options={{ title: 'Filters', presentation: 'modal' }} />
        <Stack.Screen name="rooms" options={{ title: 'Mijn ruimtes' }} />
        <Stack.Screen name="settings" options={{ title: 'Instellingen' }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy' }} />
        <Stack.Screen name="about" options={{ title: 'Over de app' }} />
        <Stack.Screen name="login" options={{ title: 'Inloggen' }} />
        <Stack.Screen name="register" options={{ title: 'Account' }} />
        <Stack.Screen name="shared/[token]" options={{ title: 'Gedeelde ruimte' }} />
      </Stack>
      </AppStateProvider>
    </AuthProvider>
  );
}
