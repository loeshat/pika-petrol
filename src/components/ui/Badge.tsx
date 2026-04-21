import { View, Text, type ViewStyle } from 'react-native';
import { tokens } from '@/theme/tokens';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  style?: ViewStyle;
}

const variantColors: Record<BadgeVariant, { bg: string; text: string }> = {
  success: { bg: tokens.color.accentSoft, text: tokens.color.accent },
  warning: { bg: '#FEF3C7', text: tokens.color.warning },
  danger: { bg: tokens.color.primarySoft, text: tokens.color.danger },
  info: { bg: tokens.color.surfaceAlt, text: tokens.color.text },
  neutral: { bg: tokens.color.surfaceAlt, text: tokens.color.textMuted },
};

export function Badge({ label, variant = 'neutral', style }: BadgeProps) {
  const { bg, text } = variantColors[variant];

  return (
    <View
      style={[
        {
          backgroundColor: bg,
          paddingHorizontal: tokens.spacing.sm,
          paddingVertical: 2,
          borderRadius: tokens.radius.pill,
          alignSelf: 'flex-start',
        },
        style,
      ]}
    >
      <Text
        style={{
          fontFamily: tokens.font.body,
          fontSize: 12,
          fontWeight: '600',
          color: text,
        }}
      >
        {label}
      </Text>
    </View>
  );
}
