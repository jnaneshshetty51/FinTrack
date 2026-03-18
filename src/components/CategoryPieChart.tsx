import React from 'react';
import { View } from 'react-native';
import { VictoryPie } from 'victory-native';
import { CategoryBreakdown } from '../types';
import { getCategoryMeta } from '../utils/categories';

interface CategoryPieChartProps {
  breakdown: CategoryBreakdown[];
  size?: number;
}

export default function CategoryPieChart({
  breakdown,
  size = 240,
}: CategoryPieChartProps) {
  const data = breakdown.map((item) => {
    const meta = getCategoryMeta(item.category);
    return {
      x: meta.label,
      y: item.total,
      color: meta.hexColor,
    };
  });

  if (data.length === 0) return null;

  return (
    <View style={{ alignItems: 'center' }}>
      <VictoryPie
        data={data}
        width={size}
        height={size}
        innerRadius={size * 0.28}
        colorScale={data.map((d) => d.color)}
        labels={() => null}
        padding={16}
        style={{
          data: {
            stroke: 'transparent',
            strokeWidth: 0,
          },
        }}
      />
    </View>
  );
}
