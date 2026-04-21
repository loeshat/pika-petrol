/**
 * Swipeable fill-up list item.
 * Left swipe → delete (danger red)
 * Right swipe → edit
 * Uses Reanimated 3 gesture handler — no external swipe library.
 */
import React, { useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { PencilSimple, Trash } from 'phosphor-react-native';
import { tokens } from '@/theme/tokens';
import { formatDisplayDate } from '@/lib/date';
import { useDeleteFillUp } from '../api';
import type { FillUp } from '@/db/schema';

const SWIPE_THRESHOLD = 60;
const ACTION_WIDTH = 72;

interface FillUpListItemProps {
  fillUp: FillUp;
  onEdit: (id: string) => void;
}

export function FillUpListItem({ fillUp, onEdit }: FillUpListItemProps) {
  const translateX = useSharedValue(0);
  const { mutate: deleteFillUp } = useDeleteFillUp();

  const confirmDelete = useCallback(() => {
    Alert.alert(
      'Delete Fill-Up',
      `Delete the fill-up from ${formatDisplayDate(fillUp.date)}? This cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            translateX.value = withSpring(0);
          },
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteFillUp(fillUp.id),
        },
      ],
    );
  }, [fillUp.id, fillUp.date, translateX, deleteFillUp]);

  const pan = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onUpdate((e) => {
      translateX.value = Math.max(-ACTION_WIDTH, Math.min(ACTION_WIDTH, e.translationX));
    })
    .onEnd(() => {
      if (translateX.value < -SWIPE_THRESHOLD) {
        // Snap open to delete position
        translateX.value = withSpring(-ACTION_WIDTH);
      } else if (translateX.value > SWIPE_THRESHOLD) {
        // Snap to edit and trigger edit
        translateX.value = withSpring(0);
        runOnJS(onEdit)(fillUp.id);
      } else {
        translateX.value = withSpring(0);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const deleteStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -10 ? 1 : 0,
  }));

  const editStyle = useAnimatedStyle(() => ({
    opacity: translateX.value > 10 ? 1 : 0,
  }));

  const totalCostFormatted = `$${fillUp.totalCost.toFixed(2)}`;
  const priceFormatted = `${fillUp.pricePerUnit.toFixed(1)}¢/L`;

  return (
    <View style={styles.container}>
      {/* Delete background */}
      <Animated.View style={[styles.actionBg, styles.deleteBg, deleteStyle]}>
        <Pressable
          onPress={() => runOnJS(confirmDelete)()}
          style={styles.actionButton}
          accessibilityLabel="Delete fill-up"
          accessibilityRole="button"
        >
          <Trash size={22} color={tokens.color.textInverse} weight="fill" />
        </Pressable>
      </Animated.View>

      {/* Edit background */}
      <Animated.View style={[styles.actionBg, styles.editBg, editStyle]}>
        <View style={styles.actionButton}>
          <PencilSimple size={22} color={tokens.color.textInverse} weight="fill" />
        </View>
      </Animated.View>

      {/* Main row */}
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.item, animatedStyle]}>
          <View style={styles.left}>
            <Text style={styles.date}>{formatDisplayDate(fillUp.date)}</Text>
            <Text style={styles.meta}>
              {fillUp.odometer.toLocaleString()} km
              {fillUp.fuelGrade ? `  ·  ${fillUp.fuelGrade}` : ''}
              {!fillUp.isFullTank ? '  ·  Partial' : ''}
            </Text>
            {fillUp.notes ? (
              <Text style={styles.notes} numberOfLines={1}>
                {fillUp.notes}
              </Text>
            ) : null}
          </View>
          <View style={styles.right}>
            <Text style={styles.cost}>{totalCostFormatted}</Text>
            <Text style={styles.volume}>{fillUp.volume.toFixed(2)} L</Text>
            <Text style={styles.price}>{priceFormatted}</Text>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: tokens.color.bg,
    marginBottom: 1,
  },
  actionBg: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: ACTION_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBg: {
    right: 0,
    backgroundColor: tokens.color.danger,
    borderTopRightRadius: tokens.radius.md,
    borderBottomRightRadius: tokens.radius.md,
  },
  editBg: {
    left: 0,
    backgroundColor: tokens.color.accent,
    borderTopLeftRadius: tokens.radius.md,
    borderBottomLeftRadius: tokens.radius.md,
  },
  actionButton: { width: ACTION_WIDTH, alignItems: 'center', justifyContent: 'center', flex: 1 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.color.surface,
    padding: tokens.spacing.md,
    borderRadius: tokens.radius.md,
    borderWidth: 1,
    borderColor: tokens.color.border,
  },
  left: { flex: 1 },
  date: {
    fontFamily: tokens.font.body,
    fontSize: 15,
    fontWeight: '600',
    color: tokens.color.text,
  },
  meta: {
    fontFamily: tokens.font.body,
    fontSize: 13,
    color: tokens.color.textMuted,
    marginTop: 2,
  },
  notes: {
    fontFamily: tokens.font.body,
    fontSize: 12,
    color: tokens.color.textMuted,
    marginTop: 2,
    fontStyle: 'italic',
  },
  right: { alignItems: 'flex-end', gap: 2 },
  cost: {
    fontFamily: tokens.font.mono,
    fontSize: 17,
    fontWeight: '700',
    color: tokens.color.text,
    fontVariant: ['tabular-nums'],
  },
  volume: {
    fontFamily: tokens.font.mono,
    fontSize: 13,
    color: tokens.color.textMuted,
    fontVariant: ['tabular-nums'],
  },
  price: {
    fontFamily: tokens.font.mono,
    fontSize: 12,
    color: tokens.color.textMuted,
    fontVariant: ['tabular-nums'],
  },
});
