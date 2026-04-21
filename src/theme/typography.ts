import type { TextStyle } from 'react-native';
import { tokens } from './tokens';

export const typography = {
  display: {
    fontFamily: tokens.font.display,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '600' as const,
    color: tokens.color.text,
  } satisfies TextStyle,

  h1: {
    fontFamily: tokens.font.display,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '600' as const,
    color: tokens.color.text,
  } satisfies TextStyle,

  h2: {
    fontFamily: tokens.font.body,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700' as const,
    color: tokens.color.text,
  } satisfies TextStyle,

  h3: {
    fontFamily: tokens.font.body,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600' as const,
    color: tokens.color.text,
  } satisfies TextStyle,

  body: {
    fontFamily: tokens.font.body,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
    color: tokens.color.text,
  } satisfies TextStyle,

  bodySmall: {
    fontFamily: tokens.font.body,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as const,
    color: tokens.color.text,
  } satisfies TextStyle,

  label: {
    fontFamily: tokens.font.body,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500' as const,
    color: tokens.color.textMuted,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
  } satisfies TextStyle,

  // For tabular numbers (fill-up amounts, odometer readings)
  mono: {
    fontFamily: tokens.font.mono,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
    color: tokens.color.text,
    fontVariant: ['tabular-nums'],
  } satisfies TextStyle,

  monoLarge: {
    fontFamily: tokens.font.mono,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '600' as const,
    color: tokens.color.text,
    fontVariant: ['tabular-nums'],
  } satisfies TextStyle,
} as const;

export type TypographyKey = keyof typeof typography;
