import { View, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { tokens } from '@/theme/tokens';

interface SkeletonProps {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({
  width = '100%',
  height = 20,
  borderRadius = tokens.radius.sm,
  style,
}: SkeletonProps) {
  const opacity = useSharedValue(0.4);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.9, { duration: 800 }), -1, true);
  }, [opacity]);
  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        animatedStyle,
        {
          width,
          height,
          borderRadius,
          backgroundColor: tokens.color.surfaceAlt,
        },
        style,
      ]}
    />
  );
}

// Pre-built card skeleton
export function CardSkeleton({ style }: { style?: ViewStyle }) {
  return (
    <View
      style={[
        {
          backgroundColor: tokens.color.surface,
          borderRadius: tokens.radius.lg,
          padding: tokens.spacing.lg,
          ...tokens.shadow.card,
        },
        style,
      ]}
    >
      <Skeleton width="60%" height={20} style={{ marginBottom: tokens.spacing.sm }} />
      <Skeleton width="100%" height={16} style={{ marginBottom: tokens.spacing.xs }} />
      <Skeleton width="80%" height={16} />
    </View>
  );
}
