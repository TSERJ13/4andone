-- Playlists for the Final Round app. Only the admin panel (service role) writes;
-- the app reads the switched-on ones through fr_library().
create table public.fr_playlists (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  active boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.fr_playlist_tracks (
  playlist_id uuid not null references public.fr_playlists(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (playlist_id, track_id)
);
create index fr_playlist_tracks_track on public.fr_playlist_tracks(track_id);
alter table public.fr_playlists enable row level security;
alter table public.fr_playlist_tracks enable row level security;
revoke all on public.fr_playlists, public.fr_playlist_tracks from anon, authenticated;

create function public.fr_library() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'tracks', coalesce((
    select jsonb_agg(jsonb_build_object('id', t.id, 'title', t.title, 'artist', t.artist,
      'style', t.style, 'bpm', t.bpm, 'audio_url', t.audio_url) order by t.title)
    from public.fr_playlist_tracks x join public.tracks t on t.id = x.track_id
    where x.playlist_id = p.id), '[]')) order by p.created_at), '[]')
  from public.fr_playlists p where p.active
$$;
revoke all on function public.fr_library() from public;
grant execute on function public.fr_library() to anon, authenticated;
