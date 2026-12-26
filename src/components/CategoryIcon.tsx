import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Category } from '../types';
import { useTheme } from '../theme/ThemeContext';

interface Props {
  category: Category;
  size?: number;
  iconSize?: number;
}

export function CategoryIcon({ category, size = 42, iconSize = 20 }: Props) {
  const { mode } = useTheme();
  const bg = mode === 'dark' ? `${category.color}28` : category.softBg;
  const tint = mode === 'dark' ? lightenHex(category.color, 0.25) : category.color;

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.32),
          backgroundColor: bg,
        },
      ]}
    >
      <Ionicons name={category.icon} size={iconSize} color={tint} />
    </View>
  );
}

function lightenHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.round(((num >> 16) & 255) + (255 - ((num >> 16) & 255)) * factor));
  const g = Math.min(255, Math.round(((num >> 8) & 255) + (255 - ((num >> 8) & 255)) * factor));
  const b = Math.min(255, Math.round((num & 255) + (255 - (num & 255)) * factor));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
