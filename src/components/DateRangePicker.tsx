import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, useColorScheme } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { parseISO } from 'date-fns';
import { toISODateString, formatDate } from '../utils/formatters';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartChange: (date: string) => void;
  onEndChange: (date: string) => void;
}

export default function DateRangePicker({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
}: DateRangePickerProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [showStart, setShowStart] = useState(false);
  const [showEnd, setShowEnd] = useState(false);

  const rowStyle = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: isDark ? '#252525' : '#F9FAFB',
    borderRadius: 12,
    marginBottom: 10,
  };

  return (
    <View>
      <TouchableOpacity onPress={() => setShowStart(true)} style={rowStyle}>
        <Ionicons
          name="calendar-outline"
          size={18}
          color={isDark ? '#9CA3AF' : '#6B7280'}
          style={{ marginRight: 10 }}
        />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: isDark ? '#6B7280' : '#9CA3AF',
              fontSize: 11,
              marginBottom: 2,
            }}
          >
            From
          </Text>
          <Text
            style={{ color: isDark ? '#F9FAFB' : '#111827', fontSize: 14, fontWeight: '600' }}
          >
            {formatDate(startDate)}
          </Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={isDark ? '#4B5563' : '#D1D5DB'}
        />
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setShowEnd(true)} style={rowStyle}>
        <Ionicons
          name="calendar-outline"
          size={18}
          color={isDark ? '#9CA3AF' : '#6B7280'}
          style={{ marginRight: 10 }}
        />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: isDark ? '#6B7280' : '#9CA3AF',
              fontSize: 11,
              marginBottom: 2,
            }}
          >
            To
          </Text>
          <Text
            style={{ color: isDark ? '#F9FAFB' : '#111827', fontSize: 14, fontWeight: '600' }}
          >
            {formatDate(endDate)}
          </Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={isDark ? '#4B5563' : '#D1D5DB'}
        />
      </TouchableOpacity>

      {showStart && (
        <DateTimePicker
          value={parseISO(startDate)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          maximumDate={parseISO(endDate)}
          onChange={(_, date) => {
            setShowStart(false);
            if (date) onStartChange(toISODateString(date));
          }}
        />
      )}

      {showEnd && (
        <DateTimePicker
          value={parseISO(endDate)}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={parseISO(startDate)}
          maximumDate={new Date()}
          onChange={(_, date) => {
            setShowEnd(false);
            if (date) onEndChange(toISODateString(date));
          }}
        />
      )}
    </View>
  );
}
