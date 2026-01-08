import { useEffect, useCallback, useRef } from 'react';

/**
 * Keyboard shortcut configuration
 */
export interface KeyboardShortcut {
  /** The key to press (e.g., 'ArrowUp', 'z', '1') */
  key: string;
  /** Modifier keys that must be pressed (ctrl, alt, shift, meta) */
  modifiers?: ('ctrl' | 'alt' | 'shift' | 'meta')[];
  /** Whether to ignore input fields when the shortcut is triggered */
  ignoreInputFields?: boolean;
  /** The action to perform when the shortcut is triggered */
  action: () => void;
  /** Description for accessibility and help */
  description: string;
}

/**
 * Hook for managing keyboard shortcuts
 * @param shortcuts - Array of keyboard shortcut configurations
 * @param enabled - Whether shortcuts are enabled (default: true)
 */
export const useKeyboardShortcuts = (
  shortcuts: KeyboardShortcut[],
  enabled: boolean = true
): void => {
  const shortcutsRef = useRef(shortcuts);
  shortcutsRef.current = shortcuts;

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Check if we're in an input field
      const isInputField =
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        (event.target instanceof HTMLElement &&
          event.target.isContentEditable);

      for (const shortcut of shortcutsRef.current) {
        // Check if key matches
        const keyMatch =
          event.key.toLowerCase() === shortcut.key.toLowerCase();

        // Check if modifiers match
        const ctrlMatch = shortcut.modifiers?.includes('ctrl')
          ? event.ctrlKey || event.metaKey
          : !event.ctrlKey && !event.metaKey;
        const altMatch = shortcut.modifiers?.includes('alt')
          ? event.altKey
          : !event.altKey;
        const shiftMatch = shortcut.modifiers?.includes('shift')
          ? event.shiftKey
          : !event.shiftKey;

        // Check if all conditions are met
        if (
          keyMatch &&
          ctrlMatch &&
          altMatch &&
          shiftMatch &&
          (!shortcut.ignoreInputFields || !isInputField)
        ) {
          event.preventDefault();
          event.stopPropagation();
          shortcut.action();
          return;
        }
      }
    },
    [enabled]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
};

/**
 * Arrow key directions
 */
export type ArrowDirection = 'up' | 'down' | 'left' | 'right';

/**
 * Hook for arrow key navigation
 * @param onArrowKey - Callback when arrow key is pressed
 * @param step - Step size for each key press
 * @param min - Minimum value
 * @param max - Maximum value
 * @param enabled - Whether hook is enabled
 * @returns Handlers for each direction
 */
export const useArrowKeys = (
  onArrowKey: (direction: ArrowDirection, currentValue: number) => number,
  step: number = 10,
  min: number = -Infinity,
  max: number = Infinity,
  enabled: boolean = true
) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Only handle arrow keys without modifiers
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      if (
        event.key === 'ArrowUp' ||
        event.key === 'ArrowDown' ||
        event.key === 'ArrowLeft' ||
        event.key === 'ArrowRight'
      ) {
        event.preventDefault();
      }
    },
    [enabled]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return {
    ArrowUp: {
      onKeyDown: (currentValue: number) =>
        Math.min(Math.max(currentValue + step, min), max),
    },
    ArrowDown: {
      onKeyDown: (currentValue: number) =>
        Math.min(Math.max(currentValue - step, min), max),
    },
    ArrowLeft: {
      onKeyDown: (currentValue: number) =>
        Math.min(Math.max(currentValue - step, min), max),
    },
    ArrowRight: {
      onKeyDown: (currentValue: number) =>
        Math.min(Math.max(currentValue + step, min), max),
    },
  };
};

/**
 * Zoom key handlers
 */
export const useZoomKeys = (
  onZoom: (delta: number, currentScale: number) => number,
  minScale: number = 0.5,
  maxScale: number = 3,
  enabled: boolean = true
) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Only handle zoom keys without modifiers
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        return 'zoomIn';
      }

      if (event.key === '-' || event.key === '_') {
        event.preventDefault();
        return 'zoomOut';
      }
    },
    [enabled]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return {
    zoomIn: (currentScale: number) =>
      Math.min(Math.max(currentScale + 0.1, minScale), maxScale),
    zoomOut: (currentScale: number) =>
      Math.min(Math.max(currentScale - 0.1, minScale), maxScale),
  };
};

/**
 * Global keyboard event listener hook
 * @param handler - The keyboard event handler
 * @param enabled - Whether the listener is enabled
 */
export const useGlobalKeyHandler = (
  handler: (event: KeyboardEvent) => void,
  enabled: boolean = true
): void => {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      handler(event);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handler, enabled]);
};

/**
 * Escape key handler hook
 * @param callback - Callback when escape key is pressed
 * @param enabled - Whether the hook is enabled
 */
export const useEscapeKey = (
  callback: () => void,
  enabled: boolean = true
): void => {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        callback();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [callback, enabled]);
};

/**
 * Enter key handler hook
 * @param callback - Callback when enter key is pressed
 * @param enabled - Whether the hook is enabled
 */
export const useEnterKey = (
  callback: () => void,
  enabled: boolean = true
): void => {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        callback();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [callback, enabled]);
};

/**
 * Shortcut list component props
 */
export interface ShortcutListProps {
  /** Shortcuts to display */
  shortcuts: KeyboardShortcut[];
  /** Title for the shortcut list */
  title?: string;
  /** Whether to show in a compact format */
  compact?: boolean;
}

/**
 * Default keyboard shortcuts for VirtualTryOn
 */
export const DEFAULT_TRYON_SHORTCUTS: KeyboardShortcut[] = [
  {
    key: 'ArrowLeft',
    description: 'Move clothing left',
    action: () => {},
  },
  {
    key: 'ArrowRight',
    description: 'Move clothing right',
    action: () => {},
  },
  {
    key: 'ArrowUp',
    description: 'Move clothing up',
    action: () => {},
  },
  {
    key: 'ArrowDown',
    description: 'Move clothing down',
    action: () => {},
  },
  {
    key: '+',
    description: 'Zoom in',
    action: () => {},
  },
  {
    key: '-',
    description: 'Zoom out',
    action: () => {},
  },
  {
    key: 'z',
    modifiers: ['ctrl'],
    description: 'Undo last adjustment',
    action: () => {},
  },
  {
    key: 'y',
    modifiers: ['ctrl'],
    description: 'Redo last adjustment',
    action: () => {},
  },
  {
    key: 'z',
    modifiers: ['shift', 'ctrl'],
    description: 'Redo last adjustment',
    action: () => {},
  },
  {
    key: 'Escape',
    description: 'Close modal / Clear selection',
    action: () => {},
  },
  {
    key: '1',
    description: 'Select Top category',
    action: () => {},
  },
  {
    key: '2',
    description: 'Select Bottoms category',
    action: () => {},
  },
  {
    key: '3',
    description: 'Select Dresses category',
    action: () => {},
  },
  {
    key: '0',
    description: 'Select All categories',
    action: () => {},
  },
  {
    key: 's',
    description: 'Save snapshot',
    action: () => {},
  },
  {
    key: 'c',
    description: 'Toggle camera',
    action: () => {},
  },
  {
    key: 'm',
    description: 'Toggle mirror',
    action: () => {},
  },
  {
    key: 'b',
    description: 'Toggle before/after view',
    action: () => {},
  },
];

