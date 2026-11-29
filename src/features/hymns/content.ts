// Shapes the hymns API returns.

export interface Hymn {
  number: number;
  title: string;
  firstLine: string | null;
  author: string | null;
  year: number | null;
  hasWords: boolean;
}

// One verse or refrain, as it is printed under its own heading.
export interface HymnVerse {
  label: string;
  lines: string[];
}

export interface HymnDetail extends Hymn {
  composer: string | null;
  tune: string | null;
  meter: string | null;
  section: string | null;
  publicDomain: boolean | null;
  lyrics: HymnVerse[];
  previous: number | null;
  next: number | null;
}

export interface HymnFilter {
  label: string;
  count?: number;
}

export interface HymnSection {
  label: string;
  count: number;
}

// The two orders the filter sheet offers.
export type HymnSort = 'number' | 'title';
