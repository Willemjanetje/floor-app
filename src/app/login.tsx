import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { CredentialsForm } from '@/components/credentials-form';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/features/auth';

export default function LoginScreen() {
  const { signIn } = useAuth();

  return (
    <Screen header>
      <CredentialsForm
        title="Inloggen"
        intro="Met een account komen je favorieten en ruimtes op je andere toestellen terug."
        submitLabel="Log in"
        onSubmit={async (email, password) => {
          const result = await signIn(email, password);
          if (!result.error && !result.confirmEmail) router.back();
          return result;
        }}
        footer={
          <Pressable accessibilityRole="button" onPress={() => router.replace('/register')}>
            <ThemedText type="smallBold">Nog geen account? Maak er een.</ThemedText>
          </Pressable>
        }
      />
    </Screen>
  );
}
