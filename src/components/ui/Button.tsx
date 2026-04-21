import { forwardRef } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  type PressableProps,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { tokens } from '@/theme/tokens';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  label: string;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const variantStyles: Record<ButtonVariant, { bg: string; text: string; border?: string }> = {
  primary: { bg: tokens.color.primary, text: tokens.color.textInverse },
  secondary: { bg: tokens.color.surface, text: tokens.color.primary, border: tokens.color.primary },
  ghost: { bg: 'transparent', text: tokens.color.primary },
  danger: { bg: tokens.color.danger, text: tokens.color.textInverse },
};

const sizeStyles: Record<
  ButtonSize,
  { py: number; px: number; fontSize: number; minHeight: number }
> = {
  sm: { py: 8, px: 16, fontSize: 14, minHeight: 36 },
  md: { py: 12, px: 24, fontSize: 16, minHeight: 44 },
  lg: { py: 16, px: 32, fontSize: 18, minHeight: 52 },
};

export const Button = forwardRef<typeof AnimatedPressable, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      label,
      style,
      onPress,
      ...props
    },
    _ref,
  ) => {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{ scale: scale.value }],
    }));

    const { bg, text, border } = variantStyles[variant];
    const { py, px, fontSize, minHeight } = sizeStyles[size];

    const handlePressIn = () => {
      scale.value = withSpring(0.96, { damping: 15, stiffness: 300 });
    };

    const handlePressOut = () => {
      scale.value = withSpring(1, { damping: 15, stiffness: 300 });
    };

    const handlePress = async (event: Parameters<NonNullable<PressableProps['onPress']>>[0]) => {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress?.(event);
    };

    const isDisabled = disabled || loading;

    return (
      <AnimatedPressable
        style={[
          animatedStyle,
          {
            backgroundColor: bg,
            paddingVertical: py,
            paddingHorizontal: px,
            borderRadius: tokens.radius.pill,
            borderWidth: border ? 1.5 : 0,
            borderColor: border,
            minHeight,
            alignItems: 'center' as const,
            justifyContent: 'center' as const,
            opacity: isDisabled ? 0.5 : 1,
          },
          style,
        ]}
        disabled={isDisabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        {...props}
      >
        {loading ? (
          <ActivityIndicator color={text} size="small" />
        ) : (
          <Text
            style={{
              fontFamily: tokens.font.body,
              fontSize,
              fontWeight: '600',
              color: text,
            }}
          >
            {label}
          </Text>
        )}
      </AnimatedPressable>
    );
  },
);

Button.displayName = 'Button';
