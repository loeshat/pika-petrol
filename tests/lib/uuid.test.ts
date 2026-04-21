import { describe, it, expect } from 'vitest';
import { generateId } from '@/lib/uuid';

const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

describe('generateId', () => {
  it('returns a valid UUID v4', () => {
    expect(generateId()).toMatch(UUID_V4_REGEX);
  });

  it('produces unique values on consecutive calls', () => {
    const ids = new Set(Array.from({ length: 100 }, generateId));
    expect(ids.size).toBe(100);
  });
});
