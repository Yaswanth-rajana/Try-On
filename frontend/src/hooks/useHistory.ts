import { useState, useCallback } from 'react';

/**
 * History state interface
 */
export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

/**
 * History action types
 */
export type HistoryAction<T> =
  | { type: 'SET'; value: T }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'RESET'; value: T }
  | { type: 'UPDATE'; value: T };

/**
 * Hook for managing undo/redo history
 * @param initialValue - The initial value
 * @param maxHistorySize - Maximum number of history states to keep
 * @returns History state and control functions
 */
export const useHistory = <T>(
  initialValue: T,
  maxHistorySize: number = 50
): [
  HistoryState<T>,
  {
    set: (value: T) => void;
    undo: () => void;
    redo: () => void;
    reset: (value: T) => void;
    canUndo: boolean;
    canRedo: boolean;
    go: (index: number) => void;
    clear: () => void;
    update: (value: T) => void;
  }
] => {
  const [history, setHistory] = useState<HistoryState<T>>({
    past: [],
    present: initialValue,
    future: [],
  });

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const set = useCallback(
    (value: T) => {
      setHistory((prev) => ({
        past: [...prev.past, prev.present].slice(-maxHistorySize),
        present: value,
        future: [],
      }));
    },
    [maxHistorySize]
  );

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      return {
        past: [...prev.past, prev.present],
        present: next,
        future: prev.future.slice(1),
      };
    });
  }, []);

  const reset = useCallback(
    (value: T) => {
      setHistory({
        past: [],
        present: value,
        future: [],
      });
    },
    []
  );

  const go = useCallback((index: number) => {
    setHistory((prev) => {
      const pastIndex = prev.past.length - 1 - index;
      if (pastIndex >= 0 && pastIndex < prev.past.length) {
        return {
          past: prev.past.slice(0, pastIndex),
          present: prev.past[pastIndex],
          future: [prev.present, ...prev.future, ...prev.past.slice(pastIndex + 1)],
        };
      }
      return prev;
    });
  }, []);

  const clear = useCallback(() => {
    setHistory({
      past: [],
      present: history.present,
      future: [],
    });
  }, [history.present]);

  const update = useCallback(
    (value: T) => {
      setHistory((prev) => ({
        past: [...prev.past, prev.present].slice(-maxHistorySize),
        present: value,
        future: [],
      }));
    },
    [maxHistorySize]
  );

  return [
    history,
    {
      set,
      undo,
      redo,
      reset,
      go,
      clear,
      update,
      canUndo,
      canRedo,
    },
  ];
};

interface SimpleHistoryActions<T> {
  push: (value: T) => void;
  undo: () => T | null;
  redo: () => T | null;
  go: (index: number) => T | null;
  clear: () => void;
  update: (value: T) => void;
  canUndo: boolean;
  canRedo: boolean;
}

/**
 * Simple history hook without complex state management
 * @param initialValue - The initial value
 * @param maxSize - Maximum number of items to keep in history
 * @returns Current value, history array, and control functions
 */
export const useSimpleHistory = <T>(
  initialValue: T,
  maxSize: number = 20
): [
  T,
  T[],
  SimpleHistoryActions<T>
] => {
  const [current, setCurrent] = useState<T>(initialValue);
  const [past, setPast] = useState<T[]>([]);
  const [future, setFuture] = useState<T[]>([]);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const push = useCallback(
    (value: T) => {
      setPast((prev) => [...prev, current].slice(-maxSize));
      setCurrent(value);
      setFuture([]);
    },
    [current, maxSize]
  );

  const undo = useCallback(() => {
    if (past.length === 0) return null;
    const previous = past[past.length - 1];
    setFuture((prev) => [current, ...prev]);
    setPast((prev) => prev.slice(0, -1));
    setCurrent(previous);
    return previous;
  }, [current, past]);

  const redo = useCallback(() => {
    if (future.length === 0) return null;
    const next = future[0];
    setPast((prev) => [...prev, current]);
    setFuture((prev) => prev.slice(1));
    setCurrent(next);
    return next;
  }, [current, future]);

  const go = useCallback(
    (index: number) => {
      const targetIndex = past.length - 1 - index;
      if (targetIndex < 0 || targetIndex >= past.length) return null;
      const target = past[targetIndex];
      setPast(past.slice(0, targetIndex));
      setFuture([current, ...future, ...past.slice(targetIndex + 1)]);
      setCurrent(target);
      return target;
    },
    [current, past, future]
  );

  const clear = useCallback(() => {
    setPast([]);
    setFuture([]);
  }, []);

  const update = useCallback(
    (value: T) => {
      setCurrent(value);
      setPast([]);
      setFuture([]);
    },
    []
  );

  return [
    current,
    past,
    {
      push,
      undo,
      redo,
      go,
      clear,
      update,
      canUndo,
      canRedo,
    },
  ];
};

/**
 * Nested history hook for managing nested objects with history
 * @param initialValue - The initial value
 * @param maxHistorySize - Maximum history size
 * @returns History functions and current value
 */
export const useNestedHistory = <T extends object>(
  initialValue: T,
  maxHistorySize: number = 30
) => {
  const [history, setHistory] = useState<HistoryState<T>>({
    past: [],
    present: initialValue,
    future: [],
  });

  const { present, past, future } = history;
  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const updateNested = useCallback(
    (path: string[], value: any) => {
      setHistory((prev) => {
        const newPresent = { ...prev.present };
        let current: any = newPresent;

        // Navigate to the parent of the target property
        for (let i = 0; i < path.length - 1; i++) {
          if (current[path[i]] === undefined) {
            current[path[i]] = {};
          }
          current[path[i]] = { ...current[path[i]] };
          current = current[path[i]];
        }

        // Set the final value
        current[path[path.length - 1]] = value;

        return {
          past: [...prev.past, prev.present].slice(-maxHistorySize),
          present: newPresent,
          future: [],
        };
      });
    },
    [maxHistorySize]
  );

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      return {
        past: prev.past.slice(0, -1),
        present: previous,
        future: [prev.present, ...prev.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      return {
        past: [...prev.past, prev.present],
        present: next,
        future: prev.future.slice(1),
      };
    });
  }, []);

  const reset = useCallback(
    (value: T) => {
      setHistory({
        past: [],
        present: value,
        future: [],
      });
    },
    []
  );

  const set = useCallback(
    (value: T) => {
      setHistory((prev) => ({
        past: [...prev.past, prev.present].slice(-maxHistorySize),
        present: value,
        future: [],
      }));
    },
    [maxHistorySize]
  );

  return {
    value: present,
    set,
    update: updateNested,
    undo,
    redo,
    reset,
    canUndo,
    canRedo,
    history: past,
    future,
  };
};

/**
 * Clothing position history for VirtualTryOn
 */
export interface ClothingPositionHistory {
  x: number;
  y: number;
  scale: number;
  timestamp: number;
}

/**
 * Hook for managing clothing position history
 */
export const useClothingPositionHistory = (
  initialPosition: ClothingPositionHistory,
  maxSize: number = 20
) => {
  const [current, setCurrent] = useState<ClothingPositionHistory>(initialPosition);
  const [history, setHistory] = useState<ClothingPositionHistory[]>([]);

  const push = useCallback(
    (position: Omit<ClothingPositionHistory, 'timestamp'>) => {
      const newEntry: ClothingPositionHistory = {
        ...position,
        timestamp: Date.now(),
      };
      setHistory((prev) => [...prev, newEntry].slice(-maxSize));
      setCurrent(newEntry);
    },
    [maxSize]
  );

  const undo = useCallback(() => {
    if (history.length === 0) return null;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setCurrent(previous);
    return previous;
  }, [history]);

  const clear = useCallback(() => {
    setHistory([]);
  }, []);

  const update = useCallback(
    (updates: Partial<Omit<ClothingPositionHistory, 'timestamp'>>) => {
      setCurrent((prev) => ({
        ...prev,
        ...updates,
        timestamp: Date.now(),
      }));
    },
    []
  );

  return {
    current,
    history,
    push,
    undo,
    clear,
    update,
    canUndo: history.length > 0,
  };
};

