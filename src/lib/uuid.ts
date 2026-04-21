/**
 * Client-side UUID v4 generator.
 * Pure JS — works in Expo Go, dev builds, and Node test environments alike.
 * IDs are local-only with no security requirement, so Math.random is sufficient.
 * All primary keys in this app are generated here — never auto-incremented integers.
 */
function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export { generateId };
