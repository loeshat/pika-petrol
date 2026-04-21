import { View, Text, type ViewStyle } from 'react-native';
import { PikaNeutral, PikaHappy, PikaSad } from '@/components/pika';
import { Button } from './Button';
import { tokens } from '@/theme/tokens';

type PikaMood = 'neutral' | 'happy' | 'sad';

interface EmptyStateProps {
  title: string;
  description?: string;
  mood?: PikaMood;
  ctaLabel?: string;
  onCta?: () => void;
  style?: ViewStyle;
}

const pikaComponents: Record<PikaMood, React.FC<{ size?: number }>> = {
  neutral: PikaNeutral,
  happy: PikaHappy,
  sad: PikaSad,
};

export function EmptyState({
  title,
  description,
  mood = 'neutral',
  ctaLabel,
  onCta,
  style,
}: EmptyStateProps) {
  const PikaComponent = pikaComponents[mood];

  return (
    <View
      style={[
        {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: tokens.spacing['2xl'],
        },
        style,
      ]}
    >
      <PikaComponent size={120} />

      <Text
        style={{
          fontFamily: tokens.font.display,
          fontSize: 22,
          color: tokens.color.text,
          textAlign: 'center',
          marginTop: tokens.spacing.lg,
          marginBottom: tokens.spacing.sm,
        }}
      >
        {title}
      </Text>

      {description && (
        <Text
          style={{
            fontFamily: tokens.font.body,
            fontSize: 15,
            color: tokens.color.textMuted,
            textAlign: 'center',
            lineHeight: 22,
            marginBottom: tokens.spacing.xl,
          }}
        >
          {description}
        </Text>
      )}

      {ctaLabel && onCta && <Button label={ctaLabel} onPress={onCta} size="md" />}
    </View>
  );
}
