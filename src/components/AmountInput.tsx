import React from 'react';
import { View, Text, TextInput, useColorScheme } from 'react-native';

interface AmountInputProps {
  value: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}

export default function AmountInput({ value, onChange, autoFocus }: AmountInputProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 24,
        paddingHorizontal: 16,
      }}
    >
      <Text
        style={{
          color: isDark ? '#6B7280' : '#9CA3AF',
          fontSize: 36,
          fontWeight: '300',
          marginRight: 4,
          lineHeight: 56,
        }}
      >
        ₹
      </Text>
      <TextInput
        value={value}
        onChangeText={(text) => {
          // Only allow digits and one decimal point
          const clean = text.replace(/[^0-9.]/g, '');
          const parts = clean.split('.');
          if (parts.length > 2) return;
          if (parts[1] && parts[1].length > 2) return;
          onChange(clean);
        }}
        keyboardType="decimal-pad"
        placeholder="0"
        placeholderTextColor={isDark ? '#374151' : '#D1D5DB'}
        autoFocus={autoFocus}
        style={{
          color: isDark ? '#F9FAFB' : '#111827',
          fontSize: 52,
          fontWeight: '700',
          minWidth: 80,
          maxWidth: 220,
          textAlign: 'center',
        }}
      />
    </View>
  );
}
