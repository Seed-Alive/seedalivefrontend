import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Search, Shuffle, SlidersHorizontal } from 'lucide-react';
import { Button, Card, Chip, IconButton, Input, Screen, Text } from '@shared/components';
import { useApi } from '@shared/api/useApi';
import { randomHymn, useHymns } from '../api';
import { useFavourites } from '../hooks/useFavourites';
import { FilterSheet } from '../components/FilterSheet';
import type { Hymn, HymnFilter, HymnSection, HymnSort } from '../content';

// Says how much of the book is on screen, without ever reading "1 hymns".
function counted(shown: number, total: number): string {
  const word = total === 1 ? 'hymn' : 'hymns';
  return shown < total ? `${shown} of ${total} ${word}` : `${total} ${word}`;
}

// The book does not know the author or the year of every hymn, so show what it does know.
function credit(hymn: Hymn): string {
  const parts = [hymn.author, hymn.year ? String(hymn.year) : null].filter(Boolean);
  return parts.length ? parts.join(' · ') : (hymn.firstLine ?? '');
}

// The hymn book, searchable and available offline.
export default function HymnsRoute() {
  const navigate = useNavigate();
  const [show, setShow] = useState('All');
  const [section, setSection] = useState<string | null>(null);
  const [sort, setSort] = useState<HymnSort>('number');
  const [query, setQuery] = useState('');
  const [filtering, setFiltering] = useState(false);

  const favourites = useFavourites();
  const { hymns, total, loading, loadingMore, error, hasMore, loadMore } = useHymns({
    search: query,
    show,
    section,
    sort,
    favourites: favourites.numbers,
  });

  const { data: filterData } = useApi<HymnFilter[]>('/hymns/filters');
  const { data: sectionData } = useApi<HymnSection[]>('/hymns/sections');
  const chips = filterData ?? [];

  const reset = () => {
    setShow('All');
    setSection(null);
    setSort('number');
  };

  return (
    <Screen>
      <div className="flex items-center gap-2 pt-2 pb-4">
        <IconButton label="Go back" variant="soft" size="sm" onClick={() => navigate(-1)}>
          <ChevronLeft size={20} />
        </IconButton>
        <span className="flex-1 min-w-0 flex flex-col">
          <Text variant="heading-screen-24" as="h1">
            Hymns
          </Text>
          <Text variant="body-small-14" color="muted">
            Melodies of Praise · 1957
          </Text>
        </span>
        <IconButton
          label="Open a hymn at random"
          variant="soft"
          size="sm"
          onClick={() => void randomHymn().then((n) => navigate(`/hymns/${n}`))}
        >
          <Shuffle size={18} />
        </IconButton>
        <IconButton label="Filter hymns" variant="soft" size="sm" onClick={() => setFiltering(true)}>
          <SlidersHorizontal size={18} />
        </IconButton>
      </div>

      <Input
        label=""
        placeholder="Number, title or words"
        icon={<Search size={20} />}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="flex flex-wrap gap-2 pt-4 pb-2">
        {chips.map((f) => (
          <Chip key={f.label} selected={show === f.label} onClick={() => setShow(f.label)}>
            {f.label}
            {f.count ? ` ${f.count}` : ''}
          </Chip>
        ))}
      </div>

      <Text variant="body-small-14" color="muted" className="pb-3">
        {loading
          ? 'Loading hymns…'
          : error
            ? 'Could not load hymns'
            : total === 0
              ? show === 'Favourites'
                ? 'No favourites yet'
                : 'No hymns match that'
              : counted(hymns.length, total)}
      </Text>

      {error && (
        <Text variant="body-small-14" color="danger">
          {error.message}
        </Text>
      )}

      <Card variant="surface" padding="none">
        {hymns.map((h, i) => (
          <button
            key={h.number}
            type="button"
            onClick={() => navigate(`/hymns/${h.number}`)}
            className={[
              'w-full flex items-center gap-3 px-4 py-3 text-left text-ink',
              i < hymns.length - 1 ? 'border-b border-line' : undefined,
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <span className="grid place-items-center size-8 flex-none rounded-sm bg-secondary-soft">
              <Text variant="label-small-13">{h.number}</Text>
            </span>
            <span className="flex-1 min-w-0 flex flex-col">
              <Text variant="heading-card-16" clamp={2}>
                {h.title}
              </Text>
              <Text variant="body-small-14" color="muted" clamp={1}>
                {credit(h)}
              </Text>
            </span>
            {h.hasWords && (
              <Text variant="body-small-14" color="muted">
                Details
              </Text>
            )}
          </button>
        ))}
      </Card>

      {hasMore && (
        <div className="pt-4">
          <Button variant="outline" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? 'Loading…' : 'Show more hymns'}
          </Button>
        </div>
      )}

      {filtering && (
        <FilterSheet
          show={show}
          section={section}
          sort={sort}
          sections={sectionData ?? []}
          total={total}
          onShow={setShow}
          onSection={setSection}
          onSort={setSort}
          onReset={reset}
          onClose={() => setFiltering(false)}
        />
      )}
    </Screen>
  );
}
