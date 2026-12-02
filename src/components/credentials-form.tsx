import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { PrimaryButton } from '@/components/buttons';
import { MessageBlock } from '@/components/feedback';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CredentialsFormProps = {
  title: string;
  intro: string;
  submitLabel: string;
  onSubmit: (email: string, password: string) => Promise<{ error?: string; confirmEmail?: boolean }>;
  footer: React.ReactNode;
};

export function CredentialsForm({ title, intro, submitLabel, onSubmit, footer }: CredentialsFormProps) {
  const theme = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email.trim() || !password) {
      setMessage('Vul je e-mailadres en wachtwoord in.');
      return;
    }
    if (password.length < 6) {
      setMessage('Kies een wachtwoord van minstens 6 tekens.');
      return;
    }
    setBusy(true);
    setMessage(null);
    const result = await onSubmit(email, password);
    setBusy(false);
    if (result.confirmEmail) {
      setMessage('Kijk in je e-mail en bevestig het account. Daarna kun je inloggen.');
      return;
    }
    if (result.error) setMessage(result.error);
  }

  return (
    <View style={styles.form}>
      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText themeColor="textSecondary">{intro}</ThemedText>
      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="E-mailadres"
        placeholderTextColor={theme.textSecondary}
        value={email}
        onChangeText={setEmail}
        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
      />
      <TextInput
        autoCapitalize="none"
        autoComplete="password"
        placeholder="Wachtwoord"
        placeholderTextColor={theme.textSecondary}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={[styles.input, { color: theme.text, backgroundColor: theme.backgroundElement, borderColor: theme.border }]}
      />
      {message ? <MessageBlock title="Let op" body={message} /> : null}
      <PrimaryButton label={busy ? 'Even wachten...' : submitLabel} disabled={busy} onPress={() => void submit()} />
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.three,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
});
