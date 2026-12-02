import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ButtonProps = PressableProps & {
  label: string;
};

export function PrimaryButton({ label, disabled, style, ...props }: ButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: theme.accent, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        typeof style === 'function' ? undefined : style,
      ]}
      {...props}>
      <ThemedText type="smallBold" style={{ color: theme.accentText }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export function SecondaryButton({ label, disabled, ...props }: ButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        styles.secondary,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        },
      ]}
      {...props}>
      <ThemedText type="smallBold">{label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  secondary: {
    borderWidth: 1,
  },
});
