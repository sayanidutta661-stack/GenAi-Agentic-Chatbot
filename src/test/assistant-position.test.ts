import { describe, expect, it } from 'vitest';
import {
  ASSISTANT_EDGE_MARGIN,
  ASSISTANT_MIN_MARGIN,
  clampAssistantPosition,
  defaultAssistantPosition,
  parseAssistantPosition,
  readStoredAssistantPosition,
  storeAssistantPosition,
  clearStoredAssistantPosition,
  assistantPositionStorageKey,
  anchorFromTopLeft,
  positionFromAnchor,
  parseAssistantAnchor,
  storeAssistantAnchor,
  readStoredAssistantAnchor,
  positionForCorner,
  nearestAssistantCorner,
  nextAssistantCorner,
  cornerAfterArrowKey,
  assistantCornerStorageKey,
  storeAssistantCorner,
  readStoredAssistantCorner,
  clearStoredAssistantCorner
} from '../services/assistantPosition';

describe('movable assistant position', () => {
  it('defaults to the bottom-right corner with the configured margin', () => {
    const position = defaultAssistantPosition({ width: 1280, height: 800 }, { width: 430, height: 560 });
    expect(position.left).toBe(1280 - 430 - ASSISTANT_EDGE_MARGIN);
    expect(position.top).toBe(800 - 560 - ASSISTANT_EDGE_MARGIN);
  });

  it('clamps positions that would leave the viewport', () => {
    const clamped = clampAssistantPosition({ left: -100, top: 10_000 }, { width: 1000, height: 700 }, { width: 300, height: 200 });
    expect(clamped.left).toBe(ASSISTANT_MIN_MARGIN);
    expect(clamped.top).toBe(700 - 200 - ASSISTANT_MIN_MARGIN);
  });

  it('keeps a minimum margin when the widget is larger than the viewport', () => {
    const clamped = clampAssistantPosition({ left: 5, top: 5 }, { width: 300, height: 400 }, { width: 400, height: 500 });
    expect(clamped.left).toBe(ASSISTANT_MIN_MARGIN);
    expect(clamped.top).toBe(ASSISTANT_MIN_MARGIN);
  });

  it('rejects malformed stored positions', () => {
    expect(parseAssistantPosition(null)).toBeNull();
    expect(parseAssistantPosition('not json')).toBeNull();
    expect(parseAssistantPosition(JSON.stringify({ left: -1, top: 10 }))).toBeNull();
    expect(parseAssistantPosition(JSON.stringify({ left: 10, top: 'x' }))).toBeNull();
  });

  it('round-trips a position through localStorage', () => {
    const storageKey = assistantPositionStorageKey('public');
    const store = new Map<string, string>();
    const previous = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, String(value)),
      removeItem: (key: string) => store.delete(key)
    };

    try {
      storeAssistantPosition(storageKey, { left: 120, top: 240 });
      expect(readStoredAssistantPosition(storageKey)).toEqual({ left: 120, top: 240 });
      clearStoredAssistantPosition(storageKey);
      expect(readStoredAssistantPosition(storageKey)).toBeNull();
    } finally {
      (globalThis as any).localStorage = previous;
    }
  });

  it('derives the same anchor for launcher and panel dimensions', () => {
    const launcher = { width: 187, height: 46 };
    const panel = { width: 430, height: 560 };
    const launcherTopLeft = { left: 300, top: 300 };
    const anchor = anchorFromTopLeft(launcherTopLeft, launcher);
    const panelTopLeft = positionFromAnchor(anchor, panel, { width: 1366, height: 768 }, ASSISTANT_MIN_MARGIN);
    expect(anchorFromTopLeft(panelTopLeft, panel)).toEqual(anchor);
  });

  it('round-trips a persisted anchor independently of widget dimensions', () => {
    const store = new Map<string, string>();
    const previous = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, String(value)),
      removeItem: (key: string) => store.delete(key)
    };
    try {
      const key = 'uptoskills_assistant_position_public_anchor_v2';
      const anchor = { x: 320, y: 480 };
      storeAssistantAnchor(key, anchor);
      expect(readStoredAssistantAnchor(key)).toEqual(anchor);
      expect(parseAssistantAnchor(store.get(key) ?? null)).toEqual(anchor);
    } finally {
      (globalThis as any).localStorage = previous;
    }
  });

  it('computes exact coordinates for all four corners within viewport bounds', () => {
    const vp = { width: 1280, height: 800 };
    const el = { width: 164, height: 46 };
    expect(positionForCorner('top-left', vp, el, ASSISTANT_EDGE_MARGIN)).toEqual({ left: ASSISTANT_EDGE_MARGIN, top: ASSISTANT_EDGE_MARGIN });
    expect(positionForCorner('top-right', vp, el, ASSISTANT_EDGE_MARGIN)).toEqual({ left: 1280 - 164 - ASSISTANT_EDGE_MARGIN, top: ASSISTANT_EDGE_MARGIN });
    expect(positionForCorner('bottom-left', vp, el, ASSISTANT_EDGE_MARGIN)).toEqual({ left: ASSISTANT_EDGE_MARGIN, top: 800 - 46 - ASSISTANT_EDGE_MARGIN });
    expect(positionForCorner('bottom-right', vp, el, ASSISTANT_EDGE_MARGIN)).toEqual({ left: 1280 - 164 - ASSISTANT_EDGE_MARGIN, top: 800 - 46 - ASSISTANT_EDGE_MARGIN });
  });

  it('snaps any intermediate drag position to the nearest of the four corners', () => {
    const vp = { width: 1280, height: 800 };
    const el = { width: 164, height: 46 };
    expect(nearestAssistantCorner({ left: 120, top: 80 }, vp, el)).toBe('top-left');
    expect(nearestAssistantCorner({ left: 980, top: 90 }, vp, el)).toBe('top-right');
    expect(nearestAssistantCorner({ left: 150, top: 680 }, vp, el)).toBe('bottom-left');
    expect(nearestAssistantCorner({ left: 1020, top: 700 }, vp, el)).toBe('bottom-right');
  });

  it('cycles clockwise and moves cleanly across corners via arrow keys', () => {
    expect(nextAssistantCorner('bottom-right')).toBe('bottom-left');
    expect(nextAssistantCorner('bottom-left')).toBe('top-left');
    expect(nextAssistantCorner('top-left')).toBe('top-right');
    expect(nextAssistantCorner('top-right')).toBe('bottom-right');

    expect(cornerAfterArrowKey('bottom-right', 'ArrowLeft')).toBe('bottom-left');
    expect(cornerAfterArrowKey('bottom-left', 'ArrowUp')).toBe('top-left');
    expect(cornerAfterArrowKey('top-left', 'ArrowRight')).toBe('top-right');
    expect(cornerAfterArrowKey('top-right', 'ArrowDown')).toBe('bottom-right');
  });

  it('round-trips a snapped corner through localStorage', () => {
    const key = assistantCornerStorageKey('public');
    const store = new Map<string, string>();
    const previous = (globalThis as any).localStorage;
    (globalThis as any).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, String(v)),
      removeItem: (k: string) => store.delete(k)
    };
    try {
      storeAssistantCorner(key, 'top-left');
      expect(readStoredAssistantCorner(key)).toBe('top-left');
      clearStoredAssistantCorner(key);
      expect(readStoredAssistantCorner(key)).toBeNull();
    } finally {
      (globalThis as any).localStorage = previous;
    }
  });
});
