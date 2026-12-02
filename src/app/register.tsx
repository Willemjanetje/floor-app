import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { CredentialsForm } from '@/components/credentials-form';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useAuth } from '@/features/auth';

export default function RegisterScreen() {
  const { signUp } = useAuth();

  return (
    <Screen header>
      <CredentialsForm
        title="Account maken"
        intro="Je e-mail en wachtwoord horen bij dit account. De demovloeren blijven voorbeelden, je kunt hier niets kopen."
        submitLabel="Account maken"
        onSubmit={async (email, password) => {
          const result = await signUp(email, password);
          if (!result.error && !result.confirmEmail) router.back();
          return result;
        }}
        footer={
          <Pressable accessibilityRole="button" onPress={() => router.replace('/login')}>
            <ThemedText type="smallBold">Ik heb al een account. Log in.</ThemedText>
          </Pressable>
        }
      />
    </Screen>
  );
}
