import { Platform, ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ScreenProps = ViewProps & {
  children: React.ReactNode;
  scroll?: boolean;
  tab?: boolean;
  header?: boolean;
};

export function Screen({ children, scroll = true, tab = false, header = false, style }: ScreenProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const paddingTop = header ? Spacing.three : Platform.OS === 'web' ? Spacing.four : insets.top + Spacing.three;
  const paddingBottom = tab
    ? (Platform.OS === 'web' ? 96 : insets.bottom + BottomTabInset + Spacing.three)
    : insets.bottom + Spacing.four;

  const body = (
    <View style={[styles.content, { paddingTop, paddingBottom }, style]}>
      {children}
    </View>
  );

  if (!scroll) {
    return <View style={[styles.fill, { backgroundColor: theme.background }]}>{body}</View>;
  }

  return (
    <ScrollView
      style={[styles.fill, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.grow}
      keyboardShouldPersistTaps="handled">
      {body}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  grow: {
    flexGrow: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
});
