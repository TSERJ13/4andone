import { FINAL_DANCE_SECONDS, FINAL_FADE_SECONDS } from './finals';

/**
 * Paso Doble highlights. A paso doble recording has up to three highlights (the big, repeated musical peaks).
 * Highlight 1 is the start of the recording; where highlight 2 and 3 begin is marked by the admin on the track and stored
 * in the track's tags as "paso-h2:<seconds>" and "paso-h3:<seconds>" (no database change needed).
 */
export type PasoTrack = { style?: string | null; tags?: string[] | null; duration?: number | null };
export type HighlightChoice = 1 | 2 | 3;
export type HighlightPreference = '1' | '2' | '3' | 'random';

export const PASO_PREFS_KEY = 'final_mode_prefs';
/** A highlight begins this long BEFORE the marked time, with a fade-in, so the previous part ends softly and the highlight does not start with a shout. */
export const HIGHLIGHT_LEAD_SECONDS = 2;
export const HIGHLIGHT_FADE_IN_SECONDS = 2.5;
export const withLead = (start: number): number => (start > 0 ? Math.max(0, start - HIGHLIGHT_LEAD_SECONDS) : 0);
const MIN_REMAINING_SECONDS = 12; // a highlight that leaves less than this of the recording is not offered

export const isPasoDoble = (track?: PasoTrack | null): boolean =>
  (track?.style || '').trim().toLowerCase() === 'paso doble';

const readTag = (tags: string[] | null | undefined, key: 'h1' | 'h2' | 'h3'): number | undefined => {
  for (const tag of tags || []) {
    const match = /^paso-(h1|h2|h3):(\d{1,4}(?:\.\d+)?)$/i.exec(String(tag).trim());
    if (match && match[1].toLowerCase() === key) {
      const value = Number(match[2]);
      if (Number.isFinite(value) && value > 0) return value;
    }
  }
  return undefined;
};

/** The marked highlight starts (seconds), or undefined where nothing is marked. */
export function pasoHighlights(track?: PasoTrack | null): { h1?: number; h2?: number; h3?: number } {
  if (!isPasoDoble(track)) return {};
  return { h1: readTag(track?.tags, 'h1'), h2: readTag(track?.tags, 'h2'), h3: readTag(track?.tags, 'h3') };
}

/** Highlights that can be started from: always 1 (the beginning), plus the marked ones that fit inside the recording. */
export function highlightOptions(track?: PasoTrack | null): { n: HighlightChoice; start: number }[] {
  if (!isPasoDoble(track)) return [];
  const { h2, h3 } = pasoHighlights(track);
  const duration = Number(track?.duration) || 0;
  const fits = (start?: number): start is number => start !== undefined && (duration <= 0 || duration - start >= MIN_REMAINING_SECONDS);
  const list: { n: HighlightChoice; start: number }[] = [{ n: 1, start: 0 }]; // the 1st highlight is always the start of the recording
  if (fits(h2)) list.push({ n: 2, start: h2 });
  if (fits(h3)) list.push({ n: 3, start: h3 });
  return list;
}

export const hasMarkedHighlights = (track?: PasoTrack | null): boolean => highlightOptions(track).length > 1;

/** The start (seconds) for a preference. An unavailable highlight falls back to the beginning; 'random' picks any available one. */
export function highlightStartFor(track: PasoTrack | null | undefined, preference: HighlightPreference | HighlightChoice, random: () => number = Math.random): number {
  const options = highlightOptions(track);
  if (options.length === 0) return 0;
  if (preference === 'random') return withLead(options[Math.floor(random() * options.length)].start);
  return withLead(options.find(o => String(o.n) === String(preference))?.start ?? 0);
}

/**
 * How a Paso Doble dance fits the 1:45 slot. A recording that runs out before the slot ends is played to its natural end
 * (no restart from the beginning, no fade over its last chord); the slot is then that long. `rate` is the tempo (1 = original).
 */
export function pasoDanceSlot(track: PasoTrack | null | undefined, startAt: number, rate = 1, elapsed = 0): { slotSeconds: number; naturalEnd: boolean } {
  const duration = Number(track?.duration) || 0;
  if (!isPasoDoble(track) || !(duration > 0) || !(rate > 0)) return { slotSeconds: FINAL_DANCE_SECONDS, naturalEnd: false };
  const remaining = Math.max(0, duration - Math.max(0, startAt)) / rate; // real seconds of music left from here
  const slotLeft = FINAL_DANCE_SECONDS - Math.max(0, elapsed);
  // Within the fade of the normal slot the recording and the slot end together anyway.
  if (remaining < slotLeft - FINAL_FADE_SECONDS) {
    return { slotSeconds: Math.max(0, elapsed) + Math.max(5, remaining), naturalEnd: true };
  }
  return { slotSeconds: FINAL_DANCE_SECONDS, naturalEnd: false };
}

export function readHighlightPreference(): HighlightPreference {
  if (typeof window === 'undefined') return '1';
  try {
    const value = JSON.parse(localStorage.getItem(PASO_PREFS_KEY) || '{}')?.pasoHighlight;
    return value === '2' || value === '3' || value === 'random' ? value : '1';
  } catch { return '1'; }
}

/** m:ss (or plain seconds) as typed by the admin → seconds; empty = unset; anything else → null. */
export function parseTimeInput(text: string): number | null | undefined {
  const raw = text.trim();
  if (!raw) return undefined;
  const clock = /^(\d{1,2}):([0-5]?\d)(?:\.\d+)?$/.exec(raw);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  if (/^\d{1,4}(?:\.\d+)?$/.test(raw)) return Number(raw);
  return null;
}

export const formatTimeInput = (seconds?: number): string =>
  seconds && seconds > 0 ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}` : '';

/** Tags with the paso highlight markers replaced by the given ones (other tags untouched). */
export function withHighlightTags(tags: string[], h2?: number, h3?: number, h1?: number): string[] {
  const rest = tags.filter(t => !/^paso-h[123]:/i.test(t));
  if (h1 && h1 > 0) rest.push(`paso-h1:${Math.round(h1)}`);
  if (h2 && h2 > 0) rest.push(`paso-h2:${Math.round(h2)}`);
  if (h3 && h3 > 0) rest.push(`paso-h3:${Math.round(h3)}`);
  return rest;
}

export type HighlightSegment = { n: HighlightChoice; start: number; end: number };

/** The playable parts of a Paso Doble: H1 runs to where H2 begins, H2 to where H3 begins, the last one to the end of the recording. */
export function highlightSegments(track?: PasoTrack | null): HighlightSegment[] {
  const options = highlightOptions(track);
  if (options.length === 0) return [];
  const duration = Number(track?.duration) || 0;
  return options.map((option, i) => ({
    n: option.n, start: option.start,
    end: options[i + 1] ? options[i + 1].start : (duration > option.start ? duration : option.start + 60),
  }));
}
