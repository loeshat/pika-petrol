/**
 * Cost per month — SVG bar chart.
 */
import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { G, Rect, Line, Text as SvgText } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

interface CostPerMonthChartProps {
  data: { label: string; value: number }[];
}

const PAD = { top: 12, right: 12, bottom: 28, left: 44 };
const HEIGHT = 180;
const TICKS = 4;
const BAR_RADIUS = 3;

export function CostPerMonthChart({ data }: CostPerMonthChartProps) {
  const [width, setWidth] = useState(0);

  if (data.length === 0) return null;

  const maxY = Math.max(...data.map((d) => d.value), 1);

  const cw = Math.max(0, width - PAD.left - PAD.right);
  const ch = HEIGHT - PAD.top - PAD.bottom;

  const barSlot = cw / data.length;
  const barW = Math.max(4, barSlot * 0.6);
  const toBarX = (i: number) => PAD.left + i * barSlot + (barSlot - barW) / 2;
  const toBarH = (v: number) => (v / maxY) * ch;

  return (
    <View>
      <Text style={styles.yLabel}>AUD</Text>
      <View style={styles.container} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={HEIGHT}>
            {/* Grid lines + Y labels */}
            {Array.from({ length: TICKS + 1 }, (_, i) => {
              const y = PAD.top + (i / TICKS) * ch;
              const val = maxY - (i / TICKS) * maxY;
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
                    {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val.toFixed(0)}
                  </SvgText>
                </G>
              );
            })}
            {/* Bars + X labels */}
            {data.map((d, i) => {
              const bh = toBarH(d.value);
              const bx = toBarX(i);
              const by = PAD.top + ch - bh;
              return (
                <G key={i}>
                  <Rect
                    x={bx}
                    y={by}
                    width={barW}
                    height={Math.max(bh, 1)}
                    rx={BAR_RADIUS}
                    ry={BAR_RADIUS}
                    fill={tokens.color.primary}
                  />
                  <SvgText
                    x={bx + barW / 2}
                    y={HEIGHT - PAD.bottom + 14}
                    textAnchor="middle"
                    fontSize={9}
                    fill={tokens.color.textMuted}
                    fontFamily={tokens.font.body}
                  >
                    {d.label.slice(0, 3)}
                  </SvgText>
                </G>
              );
            })}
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
