import { forwardRef, useState } from 'react';
import { TextInput, View, Text, type TextInputProps, type ViewStyle } from 'react-native';
import { tokens } from '@/theme/tokens';

interface InputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    { label, helperText, errorMessage, leftIcon, rightIcon, containerStyle, style, ...props },
    ref,
  ) => {
    const [focused, setFocused] = useState(false);
    const hasError = !!errorMessage;

    const borderColor = hasError
      ? tokens.color.danger
      : focused
        ? tokens.color.primary
        : tokens.color.border;

    return (
      <View style={containerStyle}>
        {label && (
          <Text
            style={{
              fontFamily: tokens.font.body,
              fontSize: 14,
              fontWeight: '500',
              color: tokens.color.text,
              marginBottom: tokens.spacing.xs,
            }}
          >
            {label}
          </Text>
        )}

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: tokens.color.surface,
            borderRadius: tokens.radius.md,
            borderWidth: 1.5,
            borderColor,
            paddingHorizontal: tokens.spacing.md,
            minHeight: 48,
          }}
        >
          {leftIcon && <View style={{ marginRight: tokens.spacing.sm }}>{leftIcon}</View>}

          <TextInput
            ref={ref}
            style={[
              {
                flex: 1,
                fontFamily: tokens.font.body,
                fontSize: 16,
                color: tokens.color.text,
                paddingVertical: tokens.spacing.sm,
              },
              style,
            ]}
            placeholderTextColor={tokens.color.textMuted}
            onFocus={(e) => {
              setFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              props.onBlur?.(e);
            }}
            accessibilityLabel={label}
            {...props}
          />

          {rightIcon && <View style={{ marginLeft: tokens.spacing.sm }}>{rightIcon}</View>}
        </View>

        {(helperText || errorMessage) && (
          <Text
            style={{
              fontFamily: tokens.font.body,
              fontSize: 12,
              color: hasError ? tokens.color.danger : tokens.color.textMuted,
              marginTop: tokens.spacing.xs,
            }}
          >
            {errorMessage ?? helperText}
          </Text>
        )}
      </View>
    );
  },
);

Input.displayName = 'Input';
