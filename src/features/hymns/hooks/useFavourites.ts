import { useCallback, useEffect, useState } from 'react';

const KEY = 'seedalive.hymns.favourites';

// Favourites live on the phone, so a private window or cleared data simply has none.
function read(): number[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((n): n is number => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}

function write(numbers: readonly number[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(numbers));
  } catch {
    // Saving is a convenience; the screen still works without it.
  }
}

export interface Favourites {
  numbers: readonly number[];
  has: (number: number) => boolean;
  toggle: (number: number) => void;
}

// Remembers the hymns this reader starred.
export function useFavourites(): Favourites {
  const [numbers, setNumbers] = useState<readonly number[]>([]);

  useEffect(() => {
    setNumbers(read());
  }, []);

  const toggle = useCallback((number: number) => {
    setNumbers((current) => {
      const next = current.includes(number)
        ? current.filter((n) => n !== number)
        : [...current, number].sort((a, b) => a - b);
      write(next);
      return next;
    });
  }, []);

  const has = useCallback((number: number) => numbers.includes(number), [numbers]);

  return { numbers, has, toggle };
}
