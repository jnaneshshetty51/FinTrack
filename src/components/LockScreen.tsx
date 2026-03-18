import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  useColorScheme,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { Ionicons } from '@expo/vector-icons';
import PinPad from './PinPad';

export const PIN_STORE_KEY = 'fintrack_pin';

interface LockScreenProps {
  lockType: 'biometric' | 'pin';
  onUnlock: () => void;
}

export default function LockScreen({ lockType, onUnlock }: LockScreenProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [showPin, setShowPin] = useState(lockType === 'pin');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 12, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -12, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const tryBiometric = async () => {
    setError('');
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock FinTrack',
        cancelLabel: 'Use PIN',
        fallbackLabel: 'Use PIN',
        disableDeviceFallback: false,
      });
      if (result.success) {
        onUnlock();
      } else {
        // User cancelled or failed — show PIN fallback
        setShowPin(true);
      }
    } catch {
      setShowPin(true);
    }
  };

  useEffect(() => {
    if (lockType === 'biometric') {
      tryBiometric();
    }
  }, []);

  const handleDigit = async (d: string) => {
    if (pin.length >= 4) return;
    const newPin = pin + d;
    setPin(newPin);
    setError('');
    if (newPin.length === 4) {
      const stored = await SecureStore.getItemAsync(PIN_STORE_KEY);
      if (newPin === stored) {
        onUnlock();
      } else {
        shake();
        setError('Incorrect PIN. Try again.');
        setPin('');
      }
    }
  };

  const handleDelete = () => {
    setPin((p) => p.slice(0, -1));
    setError('');
  };

  const bg = isDark ? '#0F0F0F' : '#F8F9FA';
  const textColor = isDark ? '#F9FAFB' : '#111827';
  const subColor = isDark ? '#9CA3AF' : '#6B7280';

  return (
    <View style={{ flex: 1, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      {/* Logo */}
      <View
        style={{
          width: 72, height: 72, borderRadius: 20,
          backgroundColor: '#6C63FF22',
          alignItems: 'center', justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        <Ionicons name="lock-closed" size={32} color="#6C63FF" />
      </View>

      <Text style={{ color: textColor, fontSize: 22, fontWeight: '700', marginBottom: 6 }}>
        FinTrack Locked
      </Text>
      <Text style={{ color: subColor, fontSize: 14, marginBottom: 40, textAlign: 'center' }}>
        {showPin ? 'Enter your PIN to continue' : 'Verify your identity to continue'}
      </Text>

      {showPin ? (
        <PinPad
          pin={pin}
          onDigit={handleDigit}
          onDelete={handleDelete}
          shake={shakeAnim}
          error={error}
        />
      ) : (
        <TouchableOpacity
          onPress={tryBiometric}
          style={{
            flexDirection: 'row', alignItems: 'center', gap: 8,
            backgroundColor: '#6C63FF',
            paddingHorizontal: 28, paddingVertical: 14,
            borderRadius: 14,
          }}
        >
          <Ionicons name="finger-print" size={22} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '600' }}>
            Use Biometrics
          </Text>
        </TouchableOpacity>
      )}

      {lockType === 'biometric' && showPin && (
        <TouchableOpacity onPress={tryBiometric} style={{ marginTop: 24 }}>
          <Text style={{ color: '#6C63FF', fontSize: 14, fontWeight: '500' }}>
            Try biometrics again
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
