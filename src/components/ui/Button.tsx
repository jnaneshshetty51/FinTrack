import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';

type Variant = 'primary' | 'ghost' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const VARIANT_STYLES: Record<Variant, { container: ViewStyle; text: TextStyle }> = {
  primary: {
    container: {
      backgroundColor: '#6C63FF',
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
    },
    text: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  },
  ghost: {
    container: {
      backgroundColor: 'transparent',
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#6C63FF',
    },
    text: { color: '#6C63FF', fontSize: 16, fontWeight: '600' },
  },
  danger: {
    container: {
      backgroundColor: '#FF4444',
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
    },
    text: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  },
};

export default function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
}: ButtonProps) {
  const styles = VARIANT_STYLES[variant];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.75}
      style={[
        styles.container,
        (disabled || loading) && { opacity: 0.5 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? '#6C63FF' : '#FFFFFF'} />
      ) : (
        <Text style={[styles.text, textStyle]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}
