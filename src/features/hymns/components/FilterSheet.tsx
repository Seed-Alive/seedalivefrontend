import { Button, Chip, Text } from '@shared/components';
import type { HymnSection, HymnSort } from '../content';
import { BottomSheet } from './BottomSheet';

const SHOW = ['All', 'With words', 'Favourites'] as const;

const SORT: ReadonlyArray<{ id: HymnSort; label: string }> = [
  { id: 'number', label: 'Number' },
  { id: 'title', label: 'Title A-Z' },
];

export interface FilterSheetProps {
  show: string;
  section: string | null;
  sort: HymnSort;
  sections: readonly HymnSection[];
  total: number;
  onShow: (value: string) => void;
  onSection: (value: string | null) => void;
  onSort: (value: HymnSort) => void;
  onReset: () => void;
  onClose: () => void;
}

// A row of buttons that behaves like one switch, as the designs draw it.
function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
  label: string;
}) {
  return (
    <div className="flex gap-1 p-1 rounded-lg bg-surface-2" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={[
            'flex-1 min-h-9 px-3 rounded-md text-label-small-13 font-sans',
            value === option.id ? 'bg-surface text-ink inset-ring-1 inset-ring-line' : 'text-muted',
          ].join(' ')}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

// Everything the sliders button opens: what to show, which section, and the order.
export function FilterSheet({
  show,
  section,
  sort,
  sections,
  total,
  onShow,
  onSection,
  onSort,
  onReset,
  onClose,
}: FilterSheetProps) {
  return (
    <BottomSheet title="Filter hymns" onClose={onClose}>
      <div className="flex items-center justify-between gap-3">
        <Text variant="heading-h3-18" as="h2">
          Filter hymns
        </Text>
        <button type="button" className="text-label-small-13 font-sans text-accent-ink" onClick={onReset}>
          Reset
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <Text variant="label-small-13" color="muted">
          Show
        </Text>
        <Segmented
          label="Show"
          value={show}
          onChange={onShow}
          options={SHOW.map((s) => ({ id: s, label: s }))}
        />
      </div>

      {sections.length > 0 && (
        <div className="flex flex-col gap-2">
          <Text variant="label-small-13" color="muted">
            Section
          </Text>
          <div className="flex flex-wrap gap-2">
            {sections.map((s) => (
              <Chip
                key={s.label}
                selected={section === s.label}
                onClick={() => onSection(section === s.label ? null : s.label)}
              >
                {s.label}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Text variant="label-small-13" color="muted">
          Sort by
        </Text>
        <Segmented label="Sort by" value={sort} onChange={onSort} options={SORT} />
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button variant="outline" fullWidth={false} onClick={onReset}>
          Clear
        </Button>
        <div className="flex-1 min-w-0">
          <Button onClick={onClose}>
            {`Show ${total} ${total === 1 ? 'hymn' : 'hymns'}`}
          </Button>
        </div>
      </div>
    </BottomSheet>
  );
}
