import { useState } from 'react';
import { ALargeSmall, Copy, Flag, Heart, Share2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button, Text } from '@shared/components';
import type { HymnDetail } from '../content';
import { BottomSheet } from './BottomSheet';

export interface OptionsSheetProps {
  hymn: HymnDetail;
  favourite: boolean;
  onTextSize: () => void;
  onFavourite: () => void;
  onCopy: () => void;
  onShare: () => void;
  onReport: (reason: string) => Promise<void>;
  onClose: () => void;
}

// One tappable option, with its icon in a soft tile.
function Option({
  icon: Icon,
  label,
  tone = 'default',
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  tone?: 'default' | 'danger';
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="flex items-center gap-3 py-2 text-left">
      <span
        className={[
          'grid place-items-center size-10 flex-none rounded-md',
          tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-surface-2 text-ink',
        ].join(' ')}
        aria-hidden
      >
        <Icon size={18} />
      </span>
      <Text variant="body-default-15" color={tone === 'danger' ? 'danger' : undefined}>
        {label}
      </Text>
    </button>
  );
}

// Everything the reader can do with the hymn in front of them.
export function OptionsSheet({
  hymn,
  favourite,
  onTextSize,
  onFavourite,
  onCopy,
  onShare,
  onReport,
  onClose,
}: OptionsSheetProps) {
  const [reporting, setReporting] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const reason = String(new FormData(e.currentTarget).get('reason') ?? '').trim();
    if (!reason) return;
    setBusy(true);
    try {
      await onReport(reason);
      setSent(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet title="Hymn options" onClose={onClose}>
      <div className="flex flex-col gap-1">
        <Text variant="heading-h3-18" as="h2">
          Hymn options
        </Text>
        <Text variant="body-small-14" color="muted" clamp={1}>
          {`No. ${hymn.number} · ${hymn.title}`}
        </Text>
      </div>

      {reporting ? (
        sent ? (
          <div className="flex flex-col gap-3 pb-2">
            <Text variant="body-default-15">Thank you. A moderator will check it.</Text>
            <Button onClick={onClose}>Done</Button>
          </div>
        ) : (
          <form className="flex flex-col gap-3 pb-2" onSubmit={(e) => void send(e)}>
            <label className="flex flex-col gap-1">
              <Text variant="label-small-13" as="span">
                What is wrong with this hymn?
              </Text>
              <textarea
                name="reason"
                rows={3}
                autoFocus
                className="w-full p-3 rounded-md bg-surface text-ink text-body-small-14 font-sans inset-ring-1 inset-ring-line focus:inset-ring-2 focus:inset-ring-accent outline-none"
                placeholder="Verse 2, line 3 should read…"
              />
            </label>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setReporting(false)}>
                Back
              </Button>
              <Button type="submit" className="flex-1" disabled={busy}>
                {busy ? 'Sending…' : 'Send report'}
              </Button>
            </div>
          </form>
        )
      ) : (
        <div className="flex flex-col">
          <Option icon={ALargeSmall} label="Text size" onClick={onTextSize} />
          <Option
            icon={Heart}
            label={favourite ? 'Remove from Favourites' : 'Add to Favourites'}
            onClick={onFavourite}
          />
          <Option icon={Copy} label="Copy words" onClick={onCopy} />
          <Option icon={Share2} label="Share hymn" onClick={onShare} />
          <Option icon={Flag} label="Report a mistake" tone="danger" onClick={() => setReporting(true)} />
        </div>
      )}
    </BottomSheet>
  );
}
