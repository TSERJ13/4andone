import { describe, expect, it } from 'vitest';
import {
  highlightSegments, highlightOptions, highlightStartFor, pasoDanceSlot, pasoHighlights, parseTimeInput, formatTimeInput, withHighlightTags, hasMarkedHighlights,
} from '../src/utils/pasoHighlights';

const paso = (extra: Record<string, unknown> = {}) => ({ style: 'Paso Doble', duration: 150, tags: ['paso-wdsf', 'paso-h2:72', 'paso-h3:118'], ...extra });

describe('paso doble highlights', () => {
  it('reads the marked highlight starts from the tags, and only on paso doble tracks', () => {
    expect(pasoHighlights(paso())).toEqual({ h2: 72, h3: 118 });
    expect(pasoHighlights({ style: 'Samba', tags: ['paso-h2:72'] })).toEqual({});
    expect(pasoHighlights(paso({ tags: ['paso-h2:abc', 'paso-h3:0'] }))).toEqual({ h2: undefined, h3: undefined });
  });

  it('offers highlight 1 always and 2/3 when marked and inside the recording', () => {
    expect(highlightOptions(paso()).map(o => o.n)).toEqual([1, 2, 3]);
    expect(highlightOptions(paso({ tags: [] })).map(o => o.n)).toEqual([1]);
    expect(highlightOptions(paso({ duration: 125 })).map(o => o.n)).toEqual([1, 2]); // 118 leaves 7 s: not offered
    expect(highlightOptions({ style: 'Rumba', tags: ['paso-h2:50'] })).toEqual([]);
    expect(hasMarkedHighlights(paso())).toBe(true);
    expect(hasMarkedHighlights(paso({ tags: [] }))).toBe(false);
  });

  it('turns a preference into a start; unavailable ones fall back to the beginning; random picks an available one', () => {
    expect(highlightStartFor(paso(), '2')).toBe(70); // 2 s lead-in before the marked 1:12
    expect(highlightStartFor(paso(), '3')).toBe(116);
    expect(highlightStartFor(paso({ tags: [] }), '3')).toBe(0);
    expect(highlightStartFor(paso(), 'random', () => 0.99)).toBe(116);
    expect(highlightStartFor(paso(), 'random', () => 0)).toBe(0);
    expect(highlightStartFor({ style: 'Samba' }, '2')).toBe(0);
  });

  it('a recording that is too short for the slot plays to its natural end instead of restarting', () => {
    expect(pasoDanceSlot(paso({ duration: 150 }), 0)).toEqual({ slotSeconds: 105, naturalEnd: false });
    const short = pasoDanceSlot(paso({ duration: 95 }), 0);
    expect(short.naturalEnd).toBe(true);
    expect(short.slotSeconds).toBeCloseTo(95, 5);
    const fromH2 = pasoDanceSlot(paso({ duration: 150 }), 72);
    expect(fromH2.naturalEnd).toBe(true);
    expect(fromH2.slotSeconds).toBeCloseTo(78, 5);
    // slower tempo = the same recording lasts longer
    expect(pasoDanceSlot(paso({ duration: 85 }), 0, 0.9).slotSeconds).toBeCloseTo(85 / 0.9, 5);
    expect(pasoDanceSlot(paso({ duration: 95 }), 0, 0.9).naturalEnd).toBe(false); // 105.6 s of music: the normal slot
    // resumed part-way (after a tempo change): the slot counts what was already danced, and never exceeds 1:45
    const resumed = pasoDanceSlot(paso({ duration: 150 }), 120, 1, 40);
    expect(resumed.naturalEnd).toBe(true);
    expect(resumed.slotSeconds).toBeCloseTo(70, 5);
    expect(pasoDanceSlot(paso({ duration: 150 }), 10, 1, 40).naturalEnd).toBe(false);
    // other dances and unknown lengths are not touched
    expect(pasoDanceSlot({ style: 'Samba', duration: 60 }, 0)).toEqual({ slotSeconds: 105, naturalEnd: false });
    expect(pasoDanceSlot(paso({ duration: 0 }), 0)).toEqual({ slotSeconds: 105, naturalEnd: false });
  });

  it('admin time input: m:ss or seconds, empty is unset, nonsense is rejected', () => {
    expect(parseTimeInput('1:12')).toBe(72);
    expect(parseTimeInput('0:45')).toBe(45);
    expect(parseTimeInput('90')).toBe(90);
    expect(parseTimeInput('')).toBeUndefined();
    expect(parseTimeInput('1:99')).toBeNull();
    expect(parseTimeInput('abc')).toBeNull();
    expect(formatTimeInput(72)).toBe('1:12');
    expect(formatTimeInput(undefined)).toBe('');
  });

  it('writes the markers into the tags without touching the other tags', () => {
    expect(withHighlightTags(['paso-wdsf', 'paso-h2:10', 'Blackpool'], 72, 118)).toEqual(['paso-wdsf', 'Blackpool', 'paso-h2:72', 'paso-h3:118']);
    expect(withHighlightTags(['x'], 72, undefined, 5)).toEqual(['x', 'paso-h1:5', 'paso-h2:72']);
    expect(highlightStartFor(paso({ tags: ['paso-h1:10'] }), '1')).toBe(0); // the 1st highlight is always the start
    expect(withHighlightTags(['paso-h2:10', 'x'], undefined, undefined)).toEqual(['x']);
  });

  it('splits the recording into the highlight parts: each part ends where the next begins', () => {
    expect(highlightSegments(paso())).toEqual([{ n: 1, start: 0, end: 72 }, { n: 2, start: 72, end: 118 }, { n: 3, start: 118, end: 150 }]);
    expect(highlightSegments(paso({ tags: ['paso-h2:50'], duration: 99 }))).toEqual([{ n: 1, start: 0, end: 50 }, { n: 2, start: 50, end: 99 }]);
    expect(highlightSegments(paso({ tags: [] }))).toEqual([{ n: 1, start: 0, end: 150 }]);
    expect(highlightSegments({ style: 'Samba', duration: 100 })).toEqual([]);
  });
});
