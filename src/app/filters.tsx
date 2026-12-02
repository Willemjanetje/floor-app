import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/buttons';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useAppState } from '@/features/app-state';
import { useTheme } from '@/hooks/use-theme';
import { EMPTY_FILTERS, parsePriceInput, toggleValue } from '@/lib/filter-state';
import { COLOR_LABELS, PATTERN_LABELS, STYLE_LABELS, SURFACE_LABELS } from '@/lib/labels';
import { PRODUCT_COLORS, PRODUCT_PATTERNS, PRODUCT_STYLES, PRODUCT_SURFACES } from '@/types/product';

export default function FiltersScreen() {
  const theme = useTheme();
  const { filters, setFilters } = useAppState();
  const [minPrice, setMinPrice] = useState(filters.minPrice?.toString() ?? '');
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice?.toString() ?? '');

  function applyPrices(next = filters) {
    setFilters({
      ...next,
      minPrice: parsePriceInput(minPrice),
      maxPrice: parsePriceInput(maxPrice),
    });
  }

  return (
    <Screen header>
      <ThemedText themeColor="textSecondary">Je kunt filters combineren.</ThemedText>
      <ThemedText type="smallBold">Onderdeel</ThemedText>
      <View style={styles.row}>
        <Chip label="Alle" selected={filters.kind === null} onPress={() => setFilters({ ...filters, kind: null })} />
        <Chip label="Vloer" selected={filters.kind === 'floor'} onPress={() => setFilters({ ...filters, kind: 'floor' })} />
        <Chip label="Vloerkleed" selected={filters.kind === 'rug'} onPress={() => setFilters({ ...filters, kind: 'rug' })} />
      </View>
      <FilterGroup
        title="Categorie"
        options={PRODUCT_SURFACES.map((value) => ({ value, label: SURFACE_LABELS[value] }))}
        selected={filters.surfaces}
        onToggle={(value) => setFilters({ ...filters, surfaces: toggleValue(filters.surfaces, value) })}
      />
      <FilterGroup
        title="Kleur"
        options={PRODUCT_COLORS.map((value) => ({ value, label: COLOR_LABELS[value] }))}
        selected={filters.colors}
        onToggle={(value) => setFilters({ ...filters, colors: toggleValue(filters.colors, value) })}
      />
      <FilterGroup
        title="Stijl"
        options={PRODUCT_STYLES.map((value) => ({ value, label: STYLE_LABELS[value] }))}
        selected={filters.styles}
        onToggle={(value) => setFilters({ ...filters, styles: toggleValue(filters.styles, value) })}
      />
      <FilterGroup
        title="Patroon"
        options={PRODUCT_PATTERNS.map((value) => ({ value, label: PATTERN_LABELS[value] }))}
        selected={filters.patterns}
        onToggle={(value) => setFilters({ ...filters, patterns: toggleValue(filters.patterns, value) })}
      />
      <ThemedText type="smallBold">Prijs</ThemedText>
      <View style={styles.prices}>
        <TextInput
          value={minPrice}
          onChangeText={setMinPrice}
          keyboardType="decimal-pad"
          placeholder="Minimum"
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
        />
        <TextInput
          value={maxPrice}
          onChangeText={setMaxPrice}
          keyboardType="decimal-pad"
          placeholder="Maximum"
          placeholderTextColor={theme.textSecondary}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
        />
      </View>
      <PrimaryButton
        label="Toon resultaten"
        onPress={() => {
          applyPrices();
          router.back();
        }}
      />
      <SecondaryButton
        label="Filters wissen"
        onPress={() => {
          setMinPrice('');
          setMaxPrice('');
          setFilters(EMPTY_FILTERS);
        }}
      />
    </Screen>
  );
}

function FilterGroup<T extends string>({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: { value: T; label: string }[];
  selected: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <View style={styles.group}>
      <ThemedText type="smallBold">{title}</ThemedText>
      <View style={styles.row}>
        {options.map((option) => (
          <Chip key={option.value} label={option.label} selected={selected.includes(option.value)} onPress={() => onToggle(option.value)} />
        ))}
      </View>
    </View>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.accent : theme.backgroundElement,
          borderColor: selected ? theme.accent : theme.border,
        },
      ]}>
      <ThemedText type="small" style={{ color: selected ? theme.accentText : theme.text }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  prices: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
});
