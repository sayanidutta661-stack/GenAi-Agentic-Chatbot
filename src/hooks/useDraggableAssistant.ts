import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ASSISTANT_EDGE_MARGIN,
  ASSISTANT_MIN_MARGIN,
  AssistantCorner,
  AssistantPosition,
  DEFAULT_ASSISTANT_CORNER,
  assistantAnchorStorageKey,
  assistantCornerStorageKey,
  clampAssistantPosition,
  clearStoredAssistantCorner,
  cornerAfterArrowKey,
  nearestAssistantCorner,
  nextAssistantCorner,
  positionForCorner,
  positionFromAnchor,
  readStoredAssistantAnchor,
  readStoredAssistantCorner,
  storeAssistantCorner
} from '../services/assistantPosition';

export type AssistantScope = 'public' | 'interns_os';

interface DragState {
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  startLeft: number;
  startTop: number;
  latest: AssistantPosition;
  activated: boolean;
  moved: boolean;
  longPressTimer: number | null;
}

interface UseDraggableAssistantOptions {
  scope: AssistantScope;
  margin?: number;
  disabled?: boolean;
  layoutKey?: string | number | boolean;
  freeDrag?: boolean;
}

export interface DraggableAssistant {
  containerRef: React.RefObject<HTMLDivElement>;
  style: React.CSSProperties;
  isDragging: boolean;
  corner: AssistantCorner;
  position: AssistantPosition | null;
  startDrag: (event: React.PointerEvent<HTMLElement>) => void;
  consumeDrag: () => boolean;
  handleKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  resetPosition: () => void;
  snapToCorner: (corner: AssistantCorner) => void;
  cycleCorner: () => void;
}

interface Size { width: number; height: number }

function viewportSize(): Size {
  if (typeof window === 'undefined') return { width: 0, height: 0 };
  return { width: window.innerWidth, height: window.innerHeight };
}

const TOUCH_LONG_PRESS_MS = 260;
const TOUCH_MOVE_THRESHOLD = 16;
const MOUSE_MOVE_THRESHOLD = 4;

export function useDraggableAssistant({
  scope,
  margin = ASSISTANT_EDGE_MARGIN,
  disabled = false,
  layoutKey,
  freeDrag = false
}: UseDraggableAssistantOptions): DraggableAssistant {
  const cornerStorageKey = assistantCornerStorageKey(scope);
  const legacyAnchorKey = assistantAnchorStorageKey(scope);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const movedRef = useRef(false);
  const cornerRef = useRef<AssistantCorner | null>(null);
  const freePositionRef = useRef<AssistantPosition | null>(null);
  const prevFreeDragRef = useRef(freeDrag);
  const [corner, setCorner] = useState<AssistantCorner>(DEFAULT_ASSISTANT_CORNER);
  const [position, setPosition] = useState<AssistantPosition | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const listenersAttachedRef = useRef(false);
  const moveListenerRef = useRef<((e: PointerEvent) => void) | null>(null);
  const endListenerRef = useRef<((e: PointerEvent) => void) | null>(null);

  const elementSize = useCallback((): Size => {
    const rect = containerRef.current?.getBoundingClientRect();
    return { width: rect?.width ?? 0, height: rect?.height ?? 0 };
  }, []);

  const commitCorner = useCallback((nextCorner: AssistantCorner) => {
    cornerRef.current = nextCorner;
    setCorner(nextCorner);
    storeAssistantCorner(cornerStorageKey, nextCorner);
  }, [cornerStorageKey]);

  const resolveInitialCorner = useCallback((viewport: Size, element: Size): AssistantCorner => {
    const stored = readStoredAssistantCorner(cornerStorageKey);
    if (stored) return stored;

    const legacyAnchor = readStoredAssistantAnchor(legacyAnchorKey);
    if (legacyAnchor) {
      const legacyPos = positionFromAnchor(legacyAnchor, element, viewport, ASSISTANT_MIN_MARGIN);
      return nearestAssistantCorner(legacyPos, viewport, element, margin);
    }
    return DEFAULT_ASSISTANT_CORNER;
  }, [cornerStorageKey, legacyAnchorKey, margin]);

  const syncFromCorner = useCallback(() => {
    if (disabled) return;
    if (dragRef.current?.activated) return;
    const element = elementSize();
    if (element.width === 0 || element.height === 0) return;
    const viewport = viewportSize();

    if (freeDrag && freePositionRef.current) {
      const clamped = clampAssistantPosition(freePositionRef.current, viewport, element, ASSISTANT_MIN_MARGIN);
      freePositionRef.current = clamped;
      setPosition(clamped);
      return;
    }

    let activeCorner = cornerRef.current;
    if (!activeCorner) {
      activeCorner = freeDrag ? DEFAULT_ASSISTANT_CORNER : resolveInitialCorner(viewport, element);
      if (freeDrag) {
        cornerRef.current = activeCorner;
        setCorner(activeCorner);
      } else {
        commitCorner(activeCorner);
      }
    }

    setPosition(positionForCorner(activeCorner, viewport, element, margin));
  }, [commitCorner, disabled, elementSize, freeDrag, margin, resolveInitialCorner]);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    if (prevFreeDragRef.current !== freeDrag) {
      prevFreeDragRef.current = freeDrag;
      freePositionRef.current = null;
      cornerRef.current = DEFAULT_ASSISTANT_CORNER;
      setCorner(DEFAULT_ASSISTANT_CORNER);
    }
    syncFromCorner();
  }, [freeDrag, syncFromCorner, layoutKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onViewportChange = () => syncFromCorner();

    window.addEventListener('resize', onViewportChange);
    window.addEventListener('orientationchange', onViewportChange);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(() => syncFromCorner());
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
      observer?.disconnect();
    };
  }, [syncFromCorner]);

  useEffect(() => {
    return () => {
      const drag = dragRef.current;
      if (drag?.longPressTimer) window.clearTimeout(drag.longPressTimer);
      dragRef.current = null;
      if (moveListenerRef.current) window.removeEventListener('pointermove', moveListenerRef.current);
      if (endListenerRef.current) {
        window.removeEventListener('pointerup', endListenerRef.current);
        window.removeEventListener('pointercancel', endListenerRef.current);
      }
    };
  }, []);

  const detachListeners = useCallback(() => {
    if (moveListenerRef.current) {
      window.removeEventListener('pointermove', moveListenerRef.current);
      moveListenerRef.current = null;
    }
    if (endListenerRef.current) {
      window.removeEventListener('pointerup', endListenerRef.current);
      window.removeEventListener('pointercancel', endListenerRef.current);
      endListenerRef.current = null;
    }
    listenersAttachedRef.current = false;
  }, []);

  const handlePointerMove = useCallback((event: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (!drag.activated) {
      const threshold = drag.pointerType === 'touch' ? TOUCH_MOVE_THRESHOLD : MOUSE_MOVE_THRESHOLD;
      const distance = Math.hypot(dx, dy);

      if (drag.pointerType === 'touch' && drag.longPressTimer && distance > 6) {
        window.clearTimeout(drag.longPressTimer);
        drag.longPressTimer = null;
      }

      if (distance < threshold) {
        return;
      }

      drag.activated = true;
      drag.moved = true;
      movedRef.current = true;
      if (drag.longPressTimer) {
        window.clearTimeout(drag.longPressTimer);
        drag.longPressTimer = null;
      }
      setIsDragging(true);
    }

    if (!drag.activated) return;

    try { event.preventDefault(); } catch { /* ignore */ }

    const next = clampAssistantPosition(
      { left: drag.startLeft + dx, top: drag.startTop + dy },
      viewportSize(),
      elementSize(),
      ASSISTANT_MIN_MARGIN
    );
    drag.latest = next;
    setPosition(next);
  }, [elementSize]);

  const handlePointerEnd = useCallback((event: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.pointerId) return;

    if (drag.longPressTimer) {
      window.clearTimeout(drag.longPressTimer);
      drag.longPressTimer = null;
    }

    const wasActivated = drag.activated;
    dragRef.current = null;
    setIsDragging(false);
    movedRef.current = wasActivated;
    detachListeners();

    if (wasActivated) {
      const element = elementSize();
      const viewport = viewportSize();
      if (freeDrag) {
        const clamped = clampAssistantPosition(drag.latest, viewport, element, ASSISTANT_MIN_MARGIN);
        freePositionRef.current = clamped;
        setPosition(clamped);
      } else {
        const snappedCorner = nearestAssistantCorner(drag.latest, viewport, element, margin);
        commitCorner(snappedCorner);
        setPosition(positionForCorner(snappedCorner, viewport, element, margin));
      }
    }
  }, [commitCorner, detachListeners, elementSize, freeDrag, margin]);

  const startDrag = useCallback((event: React.PointerEvent<HTMLElement>) => {
    if (disabled) return;
    if (event.button !== 0 && event.pointerType !== 'touch') return;

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (dragRef.current) {
      if (dragRef.current.longPressTimer) window.clearTimeout(dragRef.current.longPressTimer);
      dragRef.current = null;
    }

    const isTouch = event.pointerType === 'touch';
    let longPressTimer: number | null = null;
    if (isTouch) {
      longPressTimer = window.setTimeout(() => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        if (drag.moved) return;
        drag.activated = true;
        drag.moved = true;
        movedRef.current = true;
        setIsDragging(true);
        setPosition(drag.latest);
      }, TOUCH_LONG_PRESS_MS);
    }

    dragRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType || 'mouse',
      startX: event.clientX,
      startY: event.clientY,
      startLeft: rect.left,
      startTop: rect.top,
      latest: { left: rect.left, top: rect.top },
      activated: false,
      moved: false,
      longPressTimer
    };
    movedRef.current = false;
    setIsDragging(false);

    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // best effort
    }

    if (!listenersAttachedRef.current) {
      const moveFn = (e: PointerEvent) => handlePointerMove(e);
      const endFn = (e: PointerEvent) => handlePointerEnd(e);
      moveListenerRef.current = moveFn;
      endListenerRef.current = endFn;
      window.addEventListener('pointermove', moveFn);
      window.addEventListener('pointerup', endFn);
      window.addEventListener('pointercancel', endFn);
      listenersAttachedRef.current = true;
    }
  }, [disabled, handlePointerEnd, handlePointerMove]);

  const consumeDrag = useCallback((): boolean => {
    const moved = movedRef.current;
    movedRef.current = false;
    return moved;
  }, []);

  const snapToCorner = useCallback((nextCorner: AssistantCorner) => {
    if (disabled) return;
    freePositionRef.current = null;
    commitCorner(nextCorner);
    const element = elementSize();
    if (element.width === 0 || element.height === 0) return;
    setPosition(positionForCorner(nextCorner, viewportSize(), element, margin));
  }, [commitCorner, disabled, elementSize, margin]);

  const cycleCorner = useCallback(() => {
    const current = cornerRef.current ?? DEFAULT_ASSISTANT_CORNER;
    snapToCorner(nextAssistantCorner(current));
  }, [snapToCorner]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    const current = cornerRef.current ?? DEFAULT_ASSISTANT_CORNER;

    if (event.key === 'Home') {
      event.preventDefault();
      snapToCorner(DEFAULT_ASSISTANT_CORNER);
      return;
    }

    if (
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown'
    ) {
      event.preventDefault();
      snapToCorner(cornerAfterArrowKey(current, event.key));
      movedRef.current = true;
    }
  }, [disabled, snapToCorner]);

  const resetPosition = useCallback(() => {
    freePositionRef.current = null;
    clearStoredAssistantCorner(cornerStorageKey);
    commitCorner(DEFAULT_ASSISTANT_CORNER);
    const element = elementSize();
    if (element.width === 0 || element.height === 0) return;
    setPosition(positionForCorner(DEFAULT_ASSISTANT_CORNER, viewportSize(), element, margin));
    movedRef.current = true;
  }, [commitCorner, cornerStorageKey, elementSize, margin]);

  return {
    containerRef,
    style: !disabled && position
      ? { left: `${position.left}px`, top: `${position.top}px` }
      : { right: `${margin}px`, bottom: `${margin}px` },
    isDragging,
    corner,
    position,
    startDrag,
    consumeDrag,
    handleKeyDown,
    resetPosition,
    snapToCorner,
    cycleCorner
  };
}