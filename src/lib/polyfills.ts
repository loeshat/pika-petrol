/**
 * Global polyfills — imported once at app entry before any other module.
 *
 * crypto.randomUUID: not available in all React Native / Hermes environments.
 * Libraries like react-hook-form and expo-crypto may call it. We patch it
 * unconditionally so every call site gets a working UUID regardless of runtime.
 */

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
