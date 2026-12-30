import { describe, expect, it } from 'vitest';
import { appDance, danceCounts, pickerTracks } from '../src/utils/finalRound';

const track = (id: string, style: string, title = id, audioUrl: string | undefined = 'https://x.example/a.mp3') =>
  ({ id, style, title, artist: '4andone Music', audioUrl });

describe('Final Round playlists', () => {
  it('knows every style spelling of the catalogue and skips what the app cannot play', () => {
    expect(appDance(track('a', 'Cha-cha-cha'))).toBe('Cha-Cha-Cha');
    expect(appDance(track('a', 'Slow Waltz '))).toBe('Slow Waltz');
    expect(appDance(track('a', 'Fitness'))).toBeNull();
    expect(appDance({ style: 'Samba', audioUrl: undefined })).toBeNull();
  });
  it('counts both spellings as one dance', () => {
    const counts = danceCounts([track('a', 'Cha-cha-cha'), track('b', 'Cha-Cha-Cha'), track('c', 'Fitness')]);
    expect(counts['Cha-Cha-Cha']).toBe(2);
    expect(counts.Jive).toBe(0);
  });
  it('filters by dance, words in any order and membership', () => {
    const all = [track('a', 'Samba', 'Rio Night'), track('b', 'Samba', 'Bahia'), track('c', 'Jive', 'Rio Rock')];
    const ids = (o: Partial<Parameters<typeof pickerTracks>[1]>) =>
      pickerTracks(all, { query: '', dance: null, only: null, ...o }).map(t => t.id);
    expect(ids({ dance: 'Samba' })).toEqual(['a', 'b']);
    expect(ids({ query: '4andone rio' })).toEqual(['a', 'c']);
    expect(ids({ only: new Set(['b']) })).toEqual(['b']);
  });
});
