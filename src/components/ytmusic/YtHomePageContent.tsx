"use client";

import React, { useState, useMemo } from 'react';
import { useStudio } from '@/components/admin/StudioProvider';
import { useRecentlyPlayedState } from '@/hooks/useRecentlyPlayed';
import { useAudioControls } from '@/components/audio/AudioProvider';
import YtFilterChips from './YtFilterChips';
import YtQuickPicks from './YtQuickPicks';
import YtShelf, { YtShelfItem } from './YtShelf';

const CATEGORIES = [
  { id: 'all', name: 'All' },
  { id: 'samba', name: 'Samba' },
  { id: 'cha-cha-cha', name: 'Cha-Cha-Cha' },
  { id: 'rumba', name: 'Rumba' },
  { id: 'paso-doble', name: 'Paso Doble' },
  { id: 'jive', name: 'Jive' },
  { id: 'slow-waltz', name: 'Slow Waltz' },
  { id: 'tango', name: 'Tango' },
  { id: 'viennese-waltz', name: 'Viennese Waltz' },
  { id: 'slow-foxtrot', name: 'Slow Foxtrot' },
  { id: 'quickstep', name: 'Quickstep' },
  { id: 'finals', name: 'Finals' },
];

/** One colour per dance family, so the category cards read as a set. */
const styleAccent = (title: string): string => {
  const t = (title || '').toLowerCase();
  if (t.includes('samba')) return '#f59e0b';
  if (t.includes('cha')) return '#ec4899';
  if (t.includes('rumba')) return '#ef4444';
  if (t.includes('paso')) return '#dc2626';
  if (t.includes('jive')) return '#a855f7';
  if (t.includes('viennese')) return '#6366f1';
  if (t.includes('waltz')) return '#0ea5e9';
  if (t.includes('fox')) return '#14b8a6';
  if (t.includes('quick')) return '#22c55e';
  if (t.includes('tango')) return '#be123c';
  return '#64748b';
};

export default function YtHomePageContent() {
  const { tracks, albums, albumsReady, styles, isLoading: studioLoading } = useStudio();
  const { loadTrack } = useAudioControls();

  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  // This device + the signed-in account's plays from the database
  const { ids: recentlyPlayedIds, ready: recentReady } = useRecentlyPlayedState(500); // deep enough that every dance has its own recent plays

  // Filter tracks by category or search query and sort recently played first
  const filteredTracks = useMemo(() => {
    const filtered = tracks.filter((t) => {
      // Same rule as the old home page: closed and fitness tracks are not listed
      if (t.style?.toLowerCase() === 'fitness') return false;
      if (t.tags?.some(tag => tag.toLowerCase() === 'closed' || tag === 'დახურული')) return false;

      const matchesSearch =
        !searchQuery ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.artist || '').toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        activeCategory === 'all' ||
        (t.style || '').toLowerCase().replace(/\s+/g, '-') === activeCategory;

      return matchesSearch && matchesCategory;
    });

    // Songs you played come first (most recent play first); after them the newest uploads.
    const playedRank = new Map<string, number>();
    recentlyPlayedIds.forEach((id, i) => { if (!playedRank.has(id)) playedRank.set(id, i); });
    const added = (t: any) => Date.parse(t.createdAt || t.date || '') || 0;
    return [...filtered].sort((a, b) => {
      const ra = playedRank.get(a.id);
      const rb = playedRank.get(b.id);
      if (ra !== undefined && rb !== undefined) return ra - rb;
      if (ra !== undefined) return -1;
      if (rb !== undefined) return 1;
      return added(b) - added(a);
    });
  }, [tracks, searchQuery, activeCategory, recentlyPlayedIds]);

  // Prepare Album Shelf Items
  // Not drawn until the real order is known, so the shelf never shows one order and then jumps to another
  const albumShelfItems: YtShelfItem[] = (albumsReady ? albums : []).map((alb) => ({
    id: alb.id,
    title: alb.title,
    subtitle: `Album • ${alb.artist || '4ANDONE'}`,
    imageUrl: alb.coverUrl || '/logo-square.jpg',
    href: alb.isComingSoon ? undefined : `/album/${alb.slug}`,
    isComingSoon: !!alb.isComingSoon,
    comingSoonText: alb.comingSoonText,
  }));

  const getStyleCover = (st: any): string => {
    if (st.imageUrl && st.imageUrl !== '/logo-square.jpg') return st.imageUrl;
    const title = (st.title || '').toLowerCase().trim();
    if (title.includes('cha')) return '/styles/cha-cha-cha.jpg';
    if (title.includes('samba')) return '/styles/samba.jpg';
    if (title.includes('rumba')) return '/styles/rumba.jpg';
    if (title.includes('paso')) return '/styles/paso-doble.jpg';
    if (title.includes('jive')) return '/styles/jive.jpg';
    if (title.includes('v') && title.includes('waltz')) return '/styles/viennese-waltz.jpg';
    if (title.includes('viennese')) return '/styles/viennese-waltz.jpg';
    if (title.includes('slow') && title.includes('waltz')) return '/styles/slow-waltz.jpg';
    if (title.includes('waltz')) return '/styles/slow-waltz.jpg';
    if (title.includes('foxtrot') || title.includes('fox')) return '/styles/slow-foxtrot.jpg';
    if (title.includes('quick')) return '/styles/quickstep.jpg';
    if (title.includes('tango')) return '/styles/tango.jpg';
    if (title.includes('fitness')) return '/styles/fitness.jpg';
    return '/logo-square.jpg';
  };

  // Prepare Styles Shelf Items
  const styleShelfItems: YtShelfItem[] = styles.map((st) => ({
    id: st.id,
    title: st.title,
    subtitle: `Playlist • 4ANDONE`,
    imageUrl: getStyleCover(st),
    accent: styleAccent(st.title),
    href: `/style/${(st as any).slug || st.title.toLowerCase().replace(/[\s\-_]+/g, '-')}`,
  }));

  const handlePlayAll = () => {
    if (filteredTracks.length > 0) {
      loadTrack(filteredTracks[0], false, undefined, { queue: filteredTracks });
    }
  };

  return (
    <div className="yt-home-content-wrap">
      {/* Top Category Filter Chips */}
      <YtFilterChips
        categories={CATEGORIES}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      {/* Quick Picks Section (Mobile 3x3 Grid / Desktop 3-column rows) */}
      <YtQuickPicks tracks={filteredTracks} onPlayAll={handlePlayAll} loading={tracks.length === 0 && (studioLoading || !recentReady)} />

      {/* Albums Shelf */}
      {albumShelfItems.length > 0 && (
        <YtShelf
          title="Albums for you"
          subtitle="Popular albums and collections"
          items={albumShelfItems}
          aspectRatio="square"
        />
      )}

      {/* Dance Styles Shelf */}
      {styleShelfItems.length > 0 && (
        <YtShelf
          title="Dance Categories"
          subtitle="Latin & Standard playlists for dancers"
          items={styleShelfItems}
          aspectRatio="wide"
        />
      )}
    </div>
  );
}
