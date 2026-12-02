export function dutchAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login') || lower.includes('invalid credentials')) {
    return 'E-mail of wachtwoord klopt niet.';
  }
  if (lower.includes('already registered') || lower.includes('already been registered')) {
    return 'Dit e-mailadres heeft al een account. Log in.';
  }
  if (lower.includes('password')) {
    return 'Kies een wachtwoord van minstens 6 tekens.';
  }
  if (lower.includes('email')) {
    return 'Vul een geldig e-mailadres in.';
  }
  if (lower.includes('network') || lower.includes('fetch') || lower.includes('failed to')) {
    return 'Geen internet. Probeer het opnieuw.';
  }
  return 'Dit lukt nu niet. Probeer het opnieuw.';
}
