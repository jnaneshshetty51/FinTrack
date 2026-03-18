import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PinPadProps {
  pin: string;
  onDigit: (d: string) => void;
  onDelete: () => void;
  shake: Animated.Value;
  label?: string;
  error?: string;
}

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'del'],
];

export default function PinPad({ pin, onDigit, onDelete, shake, label, error }: PinPadProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';
  const keyBg = isDark ? '#1E1E1E' : '#F3F4F6';

  return (
    <View style={{ alignItems: 'center' }}>
      {label && (
        <Text style={{ color: subColor, fontSize: 14, marginBottom: 20, fontWeight: '500' }}>
          {label}
        </Text>
      )}

      {/* Dot indicators */}
      <Animated.View
        style={{
          flexDirection: 'row',
          marginBottom: 32,
          transform: [{ translateX: shake }],
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <View
            key={i}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              marginHorizontal: 10,
              backgroundColor: i < pin.length
                ? '#6C63FF'
                : (isDark ? '#374151' : '#D1D5DB'),
            }}
          />
        ))}
      </Animated.View>

      {error ? (
        <Text style={{ color: '#EF4444', fontSize: 13, marginBottom: 16, fontWeight: '500' }}>
          {error}
        </Text>
      ) : null}

      {/* Numpad */}
      {ROWS.map((row, rIdx) => (
        <View key={rIdx} style={{ flexDirection: 'row', marginBottom: 12 }}>
          {row.map((key, kIdx) => {
            if (key === '') {
              return <View key={kIdx} style={{ width: 76, marginHorizontal: 8 }} />;
            }
            if (key === 'del') {
              return (
                <TouchableOpacity
                  key={kIdx}
                  onPress={onDelete}
                  style={{
                    width: 76, height: 76, borderRadius: 38,
                    backgroundColor: keyBg,
                    alignItems: 'center', justifyContent: 'center',
                    marginHorizontal: 8,
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="backspace-outline" size={22} color={textColor} />
                </TouchableOpacity>
              );
            }
            return (
              <TouchableOpacity
                key={kIdx}
                onPress={() => onDigit(key)}
                style={{
                  width: 76, height: 76, borderRadius: 38,
                  backgroundColor: keyBg,
                  alignItems: 'center', justifyContent: 'center',
                  marginHorizontal: 8,
                }}
                activeOpacity={0.7}
              >
                <Text style={{ color: textColor, fontSize: 24, fontWeight: '600' }}>{key}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}
