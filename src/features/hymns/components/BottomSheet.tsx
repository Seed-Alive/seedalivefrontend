import { useEffect } from 'react';
import type { ReactNode } from 'react';

export interface BottomSheetProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

// The panel that slides up over a dimmed screen, used by the filter and options sheets.
export function BottomSheet({ title, onClose, children }: BottomSheetProps) {
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      <button
        type="button"
        aria-label={`Close ${title}`}
        className="flex-1 bg-grey-950/50 border-0"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-label={title}
        data-tone="light"
        className={[
          'max-h-[88dvh] overflow-y-auto flex flex-col gap-4 pt-3 px-6',
          'bg-surface text-ink rounded-t-2xl',
          'pb-[calc(var(--space-24)+env(safe-area-inset-bottom))]',
        ].join(' ')}
      >
        <span className="w-9 h-1 mx-auto rounded-full bg-line" aria-hidden />
        {children}
      </div>
    </div>
  );
}
