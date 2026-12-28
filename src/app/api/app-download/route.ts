import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// Counts a tap on the Android "Download" button (shown in the admin Analytics page).
// Stores nothing about the visitor: only that a download started.
export async function POST() {
  const db = getSupabaseAdmin();
  if (!db) return new NextResponse(null, { status: 204 });
  await db.from('track_plays').insert({ track_id: 'apk', event_type: 'apk_download', duration_seconds: 0 });
  return new NextResponse(null, { status: 204 });
}
