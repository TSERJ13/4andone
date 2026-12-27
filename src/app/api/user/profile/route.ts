import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin, serviceRoleMissing } from '@/lib/supabase-admin';
import { readPremiumStatus, parseTelegramId } from '@/lib/premium';
import { resolveReadableTelegramId } from '@/lib/user-session';

// A signed-in user's profile: account, Premium and listening stats, plus the
// recently played tracks — read from the database, so they follow the
// Telegram account to every device (they used to live only in the browser).
// Only the signed-in account itself can read it (see lib/user-session).
export async function GET(request: NextRequest) {
  const requestedTid = request.nextUrl.searchParams.get('tid');
  const who = await resolveReadableTelegramId(requestedTid);
  let telegramId: number | null = null;
  if (!('status' in who)) {
    telegramId = who.telegramId;
  } else if (who.status === 403) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  } else {
    telegramId = parseTelegramId(requestedTid);
  }
  if (!telegramId) {
    return NextResponse.json({ error: 'Sign in again' }, { status: 401 });
  }

  const db = getSupabaseAdmin();
  if (!db) return serviceRoleMissing();

  // Light mode for the "recently played" lists (Home, History, player)
  if (request.nextUrl.searchParams.get('only') === 'recent') {
    const { data, error } = await db.from('track_plays')
      .select('track_id, created_at')
      .eq('user_ref', String(telegramId))
      .or('event_type.is.null,event_type.eq.play')
      .order('created_at', { ascending: false })
      .limit(3000);
    if (error) return NextResponse.json({ error: 'Lookup failed' }, { status: 502 });
    const seen = new Set<string>();
    const recent: { trackId: string; playedAt: string }[] = [];
    for (const p of data ?? []) {
      if (!p.track_id || seen.has(p.track_id)) continue;
      seen.add(p.track_id);
      recent.push({ trackId: p.track_id, playedAt: p.created_at });
      if (recent.length >= 500) break;
    }
    return NextResponse.json({ recent }, { headers: { 'cache-control': 'no-store' } });
  }

  const [{ data: account }, premium, { data: plays, error: playsError }, { count: likes }, invitedBy, invitedCount] = await Promise.all([
    db.from('telegram_users')
      .select('first_name, last_name, username, photo_url, created_at, last_seen')
      .eq('telegram_id', telegramId)
      .maybeSingle(),
    readPremiumStatus(db, telegramId),
    db.from('track_plays')
      .select('track_id, style, created_at')
      .eq('user_ref', String(telegramId))
      .or('event_type.is.null,event_type.eq.play')
      .order('created_at', { ascending: false })
      .limit(3000),
    db.from('user_favorites').select('track_id', { count: 'exact', head: true }).eq('telegram_id', telegramId),
    // Invites (empty until the referrals table exists)
    db.from('referrals').select('inviter_id, created_at, invitee_premium_until').eq('invitee_id', telegramId).maybeSingle()
      .then(r => r.data),
    db.from('referrals').select('id', { count: 'exact', head: true }).eq('inviter_id', telegramId)
      .then(r => r.count ?? 0),
  ]);
  const inviter = invitedBy
    ? (await db.from('telegram_users').select('first_name, last_name, username').eq('telegram_id', invitedBy.inviter_id).maybeSingle()).data
    : null;
  if (playsError) return NextResponse.json({ error: 'Lookup failed' }, { status: 502 });

  const rows = plays ?? [];
  const weekAgo = Date.now() - 7 * 86400000;
  const styleCount = new Map<string, number>();
  const trackCount = new Map<string, number>();
  const recentTrackIds: string[] = [];
  const recent: { trackId: string; playedAt: string }[] = [];
  let last7Days = 0;
  for (const p of rows) {
    if (!p.track_id) continue;
    if (new Date(p.created_at).getTime() >= weekAgo) last7Days++;
    trackCount.set(p.track_id, (trackCount.get(p.track_id) ?? 0) + 1);
    const style = (p.style || '').trim();
    if (style && style.toLowerCase() !== 'unknown') styleCount.set(style, (styleCount.get(style) ?? 0) + 1);
    if (recentTrackIds.length < 50 && !recentTrackIds.includes(p.track_id)) {
      recentTrackIds.push(p.track_id);
      recent.push({ trackId: p.track_id, playedAt: p.created_at });
    }
  }
  const top = (m: Map<string, number>, n: number) =>
    [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);

  return NextResponse.json(
    {
      account: account ?? null,
      premium: premium ?? { active: false, subscriptionId: null, premiumUntil: null },
      stats: {
        totalPlays: rows.length,
        uniqueTracks: trackCount.size,
        last7Days,
        likedSongs: likes ?? 0,
        firstPlayAt: rows.length ? rows[rows.length - 1].created_at : null,
        topStyles: top(styleCount, 5).map(([style, count]) => ({ style, count })),
        topTracks: top(trackCount, 5).map(([trackId, count]) => ({ trackId, count })),
      },
      recentTrackIds,
      recent,
      referral: {
        invitedBy: invitedBy ? {
          name: [inviter?.first_name, inviter?.last_name].filter(Boolean).join(' ') || (inviter?.username ? `@${inviter.username}` : 'A friend'),
          at: invitedBy.created_at,
          premiumUntil: invitedBy.invitee_premium_until,
        } : null,
        invitedCount,
      },
    },
    { headers: { 'cache-control': 'no-store' } }
  );
}
