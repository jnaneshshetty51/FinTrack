import React from 'react';
import { View, Text, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../store/themeStore';

type Segment = 'light' | 'system' | 'dark';
const SEGMENTS: { key: Segment; label: string; icon: string }[] = [
  { key: 'light', label: 'Light', icon: 'sunny' },
  { key: 'system', label: 'Auto', icon: 'phone-portrait' },
  { key: 'dark', label: 'Dark', icon: 'moon' },
];

export default function ThemeToggle() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { colorScheme: stored, setColorScheme } = useThemeStore();

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: isDark ? '#252525' : '#F3F4F6',
        borderRadius: 12,
        padding: 4,
      }}
    >
      {SEGMENTS.map((seg) => {
        const active = stored === seg.key;
        return (
          <TouchableOpacity
            key={seg.key}
            onPress={() => setColorScheme(seg.key)}
            activeOpacity={0.75}
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 8,
              borderRadius: 9,
              backgroundColor: active ? (isDark ? '#1A1A1A' : '#FFFFFF') : 'transparent',
              gap: 6,
            }}
          >
            <Ionicons
              name={seg.icon as any}
              size={14}
              color={active ? '#6C63FF' : isDark ? '#6B7280' : '#9CA3AF'}
            />
            <Text
              style={{
                color: active ? '#6C63FF' : isDark ? '#6B7280' : '#9CA3AF',
                fontSize: 13,
                fontWeight: active ? '700' : '500',
              }}
            >
              {seg.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
