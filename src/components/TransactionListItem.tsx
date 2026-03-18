import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Image,
  Modal,
  useColorScheme,
} from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { Ionicons } from '@expo/vector-icons';
import { Expense } from '../types';
import { getCategoryMeta } from '../utils/categories';
import { formatCurrency, formatDate } from '../utils/formatters';

interface TransactionListItemProps {
  expense: Expense;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
}

export default function TransactionListItem({
  expense,
  onDelete,
  onEdit,
}: TransactionListItemProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const meta = getCategoryMeta(expense.category);
  const swipeableRef = useRef<Swipeable>(null);
  const [receiptVisible, setReceiptVisible] = useState(false);

  const renderLeftActions = (
    progress: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0.7, 1],
      extrapolate: 'clamp',
    });
    return (
      <TouchableOpacity
        onPress={() => {
          swipeableRef.current?.close();
          onEdit(expense.id);
        }}
        style={{
          backgroundColor: '#6C63FF',
          justifyContent: 'center',
          alignItems: 'center',
          width: 80,
          marginBottom: 1,
        }}
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <Ionicons name="pencil" size={20} color="#FFFFFF" />
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>
  ) => {
    const scale = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [0.7, 1],
      extrapolate: 'clamp',
    });
    return (
      <TouchableOpacity
        onPress={() => {
          swipeableRef.current?.close();
          onDelete(expense.id);
        }}
        style={{
          backgroundColor: '#FF4444',
          justifyContent: 'center',
          alignItems: 'center',
          width: 80,
          marginBottom: 1,
        }}
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <Ionicons name="trash" size={22} color="#FFFFFF" />
        </Animated.View>
      </TouchableOpacity>
    );
  };

  return (
    <>
    <Swipeable
      ref={swipeableRef}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      overshootLeft={false}
      overshootRight={false}
      friction={2}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF',
          paddingHorizontal: 16,
          paddingVertical: 14,
          marginBottom: 1,
        }}
      >
        <TouchableOpacity
          onPress={() => expense.receiptUri && setReceiptVisible(true)}
          activeOpacity={expense.receiptUri ? 0.7 : 1}
          style={{ marginRight: 12 }}
        >
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: meta.hexColor + '22',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={meta.iconName as any} size={20} color={meta.hexColor} />
          </View>
          {expense.receiptUri && (
            <View
              style={{
                position: 'absolute',
                bottom: -4,
                right: -4,
                width: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: '#6C63FF',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1.5,
                borderColor: isDark ? '#1A1A1A' : '#FFFFFF',
              }}
            >
              <Ionicons name="camera" size={9} color="#FFFFFF" />
            </View>
          )}
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: isDark ? '#F9FAFB' : '#111827',
              fontSize: 15,
              fontWeight: '600',
            }}
          >
            {expense.payee ? expense.payee : meta.label}
          </Text>
          <Text
            style={{
              color: isDark ? '#9CA3AF' : '#6B7280',
              fontSize: 12,
              marginTop: 2,
            }}
            numberOfLines={1}
          >
            {expense.payee ? meta.label : (expense.note || formatDate(expense.date))}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text
            style={{
              color: isDark ? '#F9FAFB' : '#111827',
              fontSize: 15,
              fontWeight: '700',
            }}
          >
            {formatCurrency(expense.amount)}
          </Text>
          <Text
            style={{
              color: isDark ? '#6B7280' : '#9CA3AF',
              fontSize: 11,
              marginTop: 2,
            }}
          >
            {formatDate(expense.date)}
          </Text>
        </View>
      </View>
    </Swipeable>

    {expense.receiptUri && (
      <Modal
        visible={receiptVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setReceiptVisible(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.9)',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <TouchableOpacity
            onPress={() => setReceiptVisible(false)}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={{
              position: 'absolute',
              top: 56,
              right: 20,
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: 'rgba(255,255,255,0.15)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="close" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <Image
            source={{ uri: expense.receiptUri }}
            style={{ width: '90%', height: 300, resizeMode: 'contain' }}
          />
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 12 }}>
            {meta.label} · {formatCurrency(expense.amount)}
          </Text>
        </View>
      </Modal>
    )}
    </>
  );
}
