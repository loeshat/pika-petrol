import { Pressable, Text, type PressableProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { tokens } from '@/theme/tokens';

export interface ChipProps extends Omit<PressableProps, 'style'> {
  label: string;
  selected?: boolean;
  onToggle?: (selected: boolean) => void;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Chip({ label, selected = false, onToggle, disabled, style, ...props }: ChipProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    onToggle?.(!selected);
    scale.value = withSpring(0.93, { damping: 12, stiffness: 300 }, () => {
      scale.value = withSpring(1, { damping: 12, stiffness: 300 });
    });
  };

  return (
    <AnimatedPressable
      style={[
        animatedStyle,
        {
          paddingHorizontal: tokens.spacing.md,
          paddingVertical: tokens.spacing.xs + 2,
          borderRadius: tokens.radius.pill,
          backgroundColor: selected ? tokens.color.primary : tokens.color.surfaceAlt,
          borderWidth: 1.5,
          borderColor: selected ? tokens.color.primary : tokens.color.border,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: disabled ?? false }}
      accessibilityLabel={label}
      {...props}
    >
      <Text
        style={{
          fontFamily: tokens.font.body,
          fontSize: 14,
          fontWeight: '500',
          color: selected ? tokens.color.textInverse : tokens.color.text,
        }}
      >
        {label}
      </Text>
    </AnimatedPressable>
  );
}
