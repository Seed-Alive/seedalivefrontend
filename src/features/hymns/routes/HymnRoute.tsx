import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ALargeSmall, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { Button, IconButton, Screen, Text } from '@shared/components';
import { useHymn, reportMistake } from '../api';
import { useFavourites } from '../hooks/useFavourites';
import { useTextSize } from '../hooks/useTextSize';
import { OptionsSheet } from '../components/OptionsSheet';
import type { HymnDetail } from '../content';

// The line under the title: who wrote it, when, and whether it is free to use.
function attribution(hymn: HymnDetail): string {
  return [hymn.author, hymn.year ? String(hymn.year) : null, hymn.publicDomain ? 'Public domain' : null]
    .filter(Boolean)
    .join(' · ');
}

// The whole hymn as plain text, for copying and sharing.
function asText(hymn: HymnDetail): string {
  const head = `No. ${hymn.number} · ${hymn.title}`;
  const verses = hymn.lyrics.map((v) => `${v.label.toUpperCase()}\n${v.lines.join('\n')}`);
  return [head, ...verses].join('\n\n');
}

// One hymn, its words, and the way through to the next.
export default function HymnRoute() {
  const navigate = useNavigate();
  const params = useParams();
  const number = Number(params['number']);
  const { hymn, loading, error } = useHymn(number);
  const favourites = useFavourites();
  const size = useTextSize();
  const [options, setOptions] = useState(false);
  const [said, setSaid] = useState<string | null>(null);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid('Words copied');
    } catch {
      setSaid('Could not copy the words');
    }
    setOptions(false);
  };

  const share = async (one: HymnDetail) => {
    const text = asText(one);
    if (navigator.share) {
      try {
        await navigator.share({ title: one.title, text });
      } catch {
        // Closing the share sheet is not a failure worth reporting.
      }
      setOptions(false);
      return;
    }
    await copy(text);
  };

  return (
    <Screen>
      <div className="flex items-center gap-2 pt-2 pb-4">
        <IconButton label="Go back" variant="soft" size="sm" onClick={() => navigate(-1)}>
          <ChevronLeft size={20} />
        </IconButton>
        <span className="flex-1 min-w-0 flex flex-col">
          <Text variant="heading-h3-18" as="h1">
            {Number.isInteger(number) ? number : '—'}
          </Text>
          <Text variant="body-small-14" color="muted">
            Melodies of Praise
          </Text>
        </span>
        <IconButton
          label={favourites.has(number) ? 'Remove from Favourites' : 'Add to Favourites'}
          variant="soft"
          size="sm"
          onClick={() => favourites.toggle(number)}
        >
          <Heart size={18} fill={favourites.has(number) ? 'currentColor' : 'none'} />
        </IconButton>
        <IconButton label="Hymn options" variant="soft" size="sm" onClick={() => setOptions(true)}>
          <ALargeSmall size={18} />
        </IconButton>
      </div>

      {loading && (
        <Text variant="body-small-14" color="muted">
          Loading the hymn…
        </Text>
      )}

      {error && (
        <Text variant="body-small-14" color="danger">
          {error.message}
        </Text>
      )}

      {hymn && (
        <>
          <Text variant="heading-h1-30" as="h2">
            {hymn.title}
          </Text>
          {attribution(hymn) && (
            <Text variant="body-small-14" color="muted" className="pt-2">
              {attribution(hymn)}
            </Text>
          )}

          {hymn.lyrics.length === 0 ? (
            <Text variant="body-default-15" color="muted" className="pt-6">
              The words for this hymn are not in the book yet.
            </Text>
          ) : (
            <div className="flex flex-col gap-6 pt-6">
              {hymn.lyrics.map((verse, i) => (
                <div key={`${verse.label}-${i}`} className="flex flex-col gap-2">
                  <Text variant="overline-12" color="muted" className="uppercase">
                    {/^\d+$/.test(verse.label) ? `Verse ${verse.label}` : verse.label}
                  </Text>
                  <div className="flex flex-col">
                    {verse.lines.map((line, j) => (
                      <Text key={j} variant={size.variant}>
                        {line}
                      </Text>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {said && (
            <Text variant="body-small-14" color="accent-ink" className="pt-4">
              {said}
            </Text>
          )}

          <div className="flex items-center gap-3 mt-8 pt-4 border-t border-line">
            <div className="flex-1 min-w-0">
              <Button
                variant="outline"
                disabled={hymn.previous === null}
                onClick={() => hymn.previous !== null && navigate(`/hymns/${hymn.previous}`)}
              >
                <ChevronLeft size={16} />
                Prev
              </Button>
            </div>
            <div className="flex-1 min-w-0">
              <Button
                variant="outline"
                disabled={hymn.next === null}
                onClick={() => hymn.next !== null && navigate(`/hymns/${hymn.next}`)}
              >
                {hymn.next === null ? 'End of book' : `No. ${hymn.next}`}
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>

          {options && (
            <OptionsSheet
              hymn={hymn}
              favourite={favourites.has(hymn.number)}
              onTextSize={size.bigger}
              onFavourite={() => {
                favourites.toggle(hymn.number);
                setOptions(false);
              }}
              onCopy={() => void copy(asText(hymn))}
              onShare={() => void share(hymn)}
              onReport={(reason) => reportMistake(hymn.number, reason)}
              onClose={() => setOptions(false)}
            />
          )}
        </>
      )}
    </Screen>
  );
}
