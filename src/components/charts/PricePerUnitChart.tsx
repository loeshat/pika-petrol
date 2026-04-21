/**
 * Price per litre over time — SVG line chart.
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { G, Line, Polyline, Circle, Text as SvgText } from 'react-native-svg';
import { tokens } from '@/theme/tokens';
import type { ChartPoint } from '@/features/analytics/hooks';

interface PricePerUnitChartProps {
  data: ChartPoint[];
}

const PAD = { top: 12, right: 12, bottom: 20, left: 44 };
const HEIGHT = 180;
const TICKS = 4;

export function PricePerUnitChart({ data }: PricePerUnitChartProps) {
  const [width, setWidth] = useState(0);

  if (data.length < 2) return null;

  const values = data.map((d) => d.y);
  const minY = Math.min(...values);
  const maxY = Math.max(...values);
  const range = maxY - minY || 1;

  const cw = Math.max(0, width - PAD.left - PAD.right);
  const ch = HEIGHT - PAD.top - PAD.bottom;

  const toX = (i: number) => PAD.left + (i / (data.length - 1)) * cw;
  const toY = (v: number) => PAD.top + (1 - (v - minY) / range) * ch;

  const pointsStr = data.map((d, i) => `${toX(i)},${toY(d.y)}`).join(' ');

  return (
    <View>
      <Text style={styles.yLabel}>$/L</Text>
      <View style={styles.container} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={HEIGHT}>
            {Array.from({ length: TICKS + 1 }, (_, i) => {
              const y = PAD.top + (i / TICKS) * ch;
              const val = maxY - (i / TICKS) * range;
              return (
                <G key={i}>
                  <Line
                    x1={PAD.left}
                    y1={y}
                    x2={width - PAD.right}
                    y2={y}
                    stroke={tokens.color.border}
                    strokeWidth={0.5}
                  />
                  <SvgText
                    x={PAD.left - 4}
                    y={y + 4}
                    textAnchor="end"
                    fontSize={9}
                    fill={tokens.color.textMuted}
                    fontFamily={tokens.font.body}
                  >
                    {val.toFixed(2)}
                  </SvgText>
                </G>
              );
            })}
            <Line
              x1={PAD.left}
              y1={HEIGHT - PAD.bottom}
              x2={width - PAD.right}
              y2={HEIGHT - PAD.bottom}
              stroke={tokens.color.border}
              strokeWidth={0.5}
            />
            <Polyline
              points={pointsStr}
              fill="none"
              stroke={tokens.color.warning}
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {data.map((d, i) => (
              <Circle key={i} cx={toX(i)} cy={toY(d.y)} r={3} fill={tokens.color.warning} />
            ))}
          </Svg>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  yLabel: {
    fontFamily: tokens.font.body,
    fontSize: 11,
    color: tokens.color.textMuted,
    marginBottom: tokens.spacing.xs,
  },
  container: { width: '100%', height: HEIGHT },
});
