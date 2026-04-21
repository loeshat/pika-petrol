/**
 * Route-level error boundary.
 * Shows Pika sad state on any unhandled render error — never a white screen.
 */
import React, { Component, type ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PikaSad } from './pika/PikaSad';
import { Button } from './ui/Button';
import { tokens } from '@/theme/tokens';

interface Props {
  children: ReactNode;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  reset = () => {
    this.setState({ hasError: false, error: null });
    this.props.onReset?.();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <View style={styles.container}>
        <PikaSad width={120} height={120} color={tokens.color.primary} />
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>
          {this.state.error?.message ?? 'An unexpected error occurred.'}
        </Text>
        <Button label="Try Again" onPress={this.reset} style={styles.button} />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tokens.color.bg,
    padding: tokens.spacing.xl,
    gap: tokens.spacing.lg,
  },
  title: {
    fontFamily: tokens.font.display,
    fontSize: 24,
    color: tokens.color.text,
    textAlign: 'center',
  },
  message: {
    fontFamily: tokens.font.body,
    fontSize: 14,
    color: tokens.color.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  button: { alignSelf: 'stretch' },
});
