import React from 'react';
import { ScrollView, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'react-native';
import { CategoryKey } from '../types';
import { getAllCategoryKeys, getCategoryMeta } from '../utils/categories';

interface CategoryPickerProps {
  selected: CategoryKey;
  onSelect: (category: CategoryKey) => void;
}

export default function CategoryPicker({ selected, onSelect }: CategoryPickerProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const keys = getAllCategoryKeys();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 4 }}
    >
      {keys.map((key) => {
        const meta = getCategoryMeta(key);
        const isSelected = key === selected;
        return (
          <TouchableOpacity
            key={key}
            onPress={() => onSelect(key)}
            activeOpacity={0.75}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 24,
              marginRight: 10,
              backgroundColor: isSelected
                ? meta.hexColor
                : isDark
                ? '#252525'
                : '#F3F4F6',
              borderWidth: isSelected ? 0 : 1,
              borderColor: isDark ? '#374151' : '#E5E7EB',
            }}
          >
            <Ionicons
              name={meta.iconName as any}
              size={14}
              color={isSelected ? '#FFFFFF' : meta.hexColor}
            />
            <Text
              style={{
                color: isSelected ? '#FFFFFF' : isDark ? '#D1D5DB' : '#374151',
                fontSize: 13,
                fontWeight: '600',
                marginLeft: 6,
              }}
            >
              {meta.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
