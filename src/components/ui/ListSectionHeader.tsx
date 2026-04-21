import { View, Text } from 'react-native';
import { tokens } from '@/theme/tokens';

interface ListSectionHeaderProps {
  title: string;
  subtitle?: string;
}

export function ListSectionHeader({ title, subtitle }: ListSectionHeaderProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        paddingHorizontal: tokens.spacing.lg,
        paddingTop: tokens.spacing.xl,
        paddingBottom: tokens.spacing.sm,
        backgroundColor: tokens.color.bg,
      }}
    >
      <Text
        style={{
          fontFamily: tokens.font.display,
          fontSize: 18,
          fontWeight: '600',
          color: tokens.color.text,
        }}
      >
        {title}
      </Text>
      {subtitle && (
        <Text
          style={{
            fontFamily: tokens.font.body,
            fontSize: 13,
            color: tokens.color.textMuted,
          }}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );
}
