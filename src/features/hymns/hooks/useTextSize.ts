import { useCallback, useEffect, useState } from 'react';
import type { TextProps } from '@shared/components';

const KEY = 'seedalive.hymns.textSize';

// Three sizes for the words, so singing from a phone at arm's length still works.
const STEPS: ReadonlyArray<TextProps['variant']> = [
  'body-default-15',
  'body-large-16',
  'heading-h3-18',
];

export interface TextSize {
  variant: TextProps['variant'];
  step: number;
  steps: number;
  bigger: () => void;
}

// Remembers how large this reader likes the words.
export function useTextSize(): TextSize {
  const [step, setStep] = useState(1);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(KEY));
      if (Number.isInteger(saved) && saved >= 0 && saved < STEPS.length) setStep(saved);
    } catch {
      // The default size is fine when the setting cannot be read.
    }
  }, []);

  // One button cycles through the sizes, which is what the Aa control does.
  const bigger = useCallback(() => {
    setStep((current) => {
      const next = (current + 1) % STEPS.length;
      try {
        localStorage.setItem(KEY, String(next));
      } catch {
        // Saving is a convenience; the size still changes on screen.
      }
      return next;
    });
  }, []);

  return { variant: STEPS[step] ?? STEPS[1], step, steps: STEPS.length, bigger };
}
