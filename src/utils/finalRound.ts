/** The ten dances of the Final Round phone app, in competition order, named as in the app. */
export const APP_DANCES = [
  'Samba', 'Cha-Cha-Cha', 'Rumba', 'Paso Doble', 'Jive',
  'Slow Waltz', 'Tango', 'Viennese Waltz', 'Slow Foxtrot', 'Quickstep',
] as const;
export type AppDance = (typeof APP_DANCES)[number];

type AppTrack = { id: string; title: string; artist: string; style: string; audioUrl?: string };

/** The dance a track is played for in the app, or null when the app cannot use it (fitness music, no file). */
export function appDance(track: Pick<AppTrack, 'style' | 'audioUrl'>): AppDance | null {
  if (!track.audioUrl?.startsWith('https://')) return null;
  const style = (track.style || '').trim().toLowerCase();
  return APP_DANCES.find(d => d.toLowerCase() === style) ?? null;
}

/** How many tracks every dance has. A dance with none is danced to a metronome. */
export function danceCounts(tracks: Pick<AppTrack, 'style' | 'audioUrl'>[]): Record<AppDance, number> {
  const counts = Object.fromEntries(APP_DANCES.map(d => [d, 0])) as Record<AppDance, number>;
  for (const t of tracks) {
    const dance = appDance(t);
    if (dance) counts[dance] += 1;
  }
  return counts;
}

/** Tracks for the picker: usable in the app, filtered by dance, search text and membership. */
export function pickerTracks<T extends AppTrack>(
  tracks: T[],
  { query, dance, only }: { query: string; dance: AppDance | null; only: ReadonlySet<string> | null },
): T[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return tracks.filter(t => {
    const d = appDance(t);
    if (!d || (dance && d !== dance) || (only && !only.has(t.id))) return false;
    const text = `${t.title} ${t.artist}`.toLowerCase();
    return words.every(w => text.includes(w));
  });
}
