import { useCallback, useEffect, useRef, useState } from 'react';
import { api, apiEnvelope } from '@shared/api/client';
import type { Hymn, HymnDetail, HymnSort } from '../content';

// The book runs to hundreds of hymns, so they arrive a page at a time.
const PAGE_SIZE = 50;

// Waiting a moment stops a search firing on every keystroke.
const TYPING_PAUSE = 250;

export interface HymnSearch {
  search: string;
  show: string;
  section: string | null;
  sort: HymnSort;
  favourites: readonly number[];
}

export interface HymnList {
  hymns: Hymn[];
  total: number;
  loading: boolean;
  loadingMore: boolean;
  error: Error | null;
  hasMore: boolean;
  loadMore: () => void;
}

function path(query: HymnSearch, cursor: string | undefined): string {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE), sort: query.sort });
  if (query.search) params.set('q', query.search);
  if (query.show !== 'All') params.set('filter', query.show);
  if (query.section) params.set('section', query.section);
  if (query.show === 'Favourites') params.set('numbers', query.favourites.join(','));
  if (cursor) params.set('cursor', cursor);
  return `/hymns?${params.toString()}`;
}

// Searches the hymn book and keeps the pages already read.
export function useHymns(query: HymnSearch): HymnList {
  const [hymns, setHymns] = useState<Hymn[]>([]);
  const [total, setTotal] = useState(0);
  const [cursor, setCursor] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const request = useRef(0);

  const { search, show, section, sort } = query;
  const favourites = query.favourites.join(',');

  const read = useCallback(
    async (from: string | undefined, signal?: AbortSignal) => {
      const mine = from ? request.current : (request.current += 1);
      const where = {
        search,
        show,
        section,
        sort,
        favourites: favourites ? favourites.split(',').map(Number) : [],
      };
      const reply = await apiEnvelope<Hymn[]>(path(where, from), { signal: signal ?? null });
      if (signal?.aborted || mine !== request.current) return;

      setHymns((current) => (from ? [...current, ...reply.data] : reply.data));
      setCursor(reply.meta?.nextCursor);
      setTotal(reply.meta?.total ?? reply.data.length);
      setError(null);
    },
    [search, show, section, sort, favourites]
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const timer = setTimeout(
      () => {
        read(undefined, controller.signal)
          .catch((cause: unknown) => {
            if (!controller.signal.aborted) setError(cause as Error);
          })
          .finally(() => {
            if (!controller.signal.aborted) setLoading(false);
          });
      },
      search ? TYPING_PAUSE : 0
    );

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [read, search]);

  const loadMore = useCallback(() => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    read(cursor)
      .catch((cause: unknown) => setError(cause as Error))
      .finally(() => setLoadingMore(false));
  }, [cursor, loadingMore, read]);

  return { hymns, total, loading, loadingMore, error, hasMore: Boolean(cursor), loadMore };
}

export interface OneHymn {
  hymn: HymnDetail | null;
  loading: boolean;
  error: Error | null;
}

// Reads one hymn, its words and the hymns either side of it.
export function useHymn(number: number): OneHymn {
  const [hymn, setHymn] = useState<HymnDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setHymn(null);

    api<HymnDetail>(`/hymns/${number}`, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setHymn(data);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(cause as Error);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [number]);

  return { hymn, loading, error };
}

// Picks a hymn at random, for the shuffle button.
export async function randomHymn(): Promise<number> {
  const { number } = await api<{ number: number }>('/hymns/random');
  return number;
}

// Sends a wrong word to the moderators' queue.
export async function reportMistake(number: number, reason: string): Promise<void> {
  await api(`/hymns/${number}/report`, { method: 'POST', body: JSON.stringify({ reason }) });
}
