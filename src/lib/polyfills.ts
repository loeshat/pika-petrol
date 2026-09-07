/**
 * Global polyfills — imported once at app entry before any other module.
 *
 * crypto.randomUUID: not available in all React Native / Hermes environments.
 * Libraries like react-hook-form and expo-crypto may call it. We patch it
 * unconditionally so every call site gets a working UUID regardless of runtime.
 */
import { Alert, Platform } from 'react-native';

function mathRandomUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

if (typeof global.crypto === 'undefined') {
  // @ts-expect-error — patching missing global
  global.crypto = { randomUUID: mathRandomUUID };
} else if (typeof global.crypto.randomUUID !== 'function') {
  // @ts-expect-error — patching incomplete global
  global.crypto.randomUUID = mathRandomUUID;
}

/**
 * Alert.alert is a silent no-op in react-native-web, which would swallow every
 * error message the app shows. Patch it once here so all call sites keep working.
 */
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  Alert.alert = (title, message, buttons) => {
    const text = [title, message].filter(Boolean).join('\n\n');
    // ponytail: window.confirm/alert, not a themed modal. Swap for a Pika dialog if it grates.
    const destructive = buttons?.find((b) => b.style === 'destructive' || b.style === 'default');
    const cancel = buttons?.find((b) => b.style === 'cancel');
    if (destructive && cancel) {
      if (window.confirm(text)) destructive.onPress?.();
      else cancel.onPress?.();
      return;
    }
    window.alert(text);
    buttons?.[0]?.onPress?.();
  };
}
