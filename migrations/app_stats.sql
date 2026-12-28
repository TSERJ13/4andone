-- ====================================================================
-- App statistics (Android / iPhone apps) for the admin Analytics page.
-- Safe to run more than once. Existing visits stay as 'web'.
-- ====================================================================

-- 1. Which platform a visit came from: 'web', 'android-app' or 'ios-app'
ALTER TABLE public.page_visits ADD COLUMN IF NOT EXISTS platform TEXT DEFAULT 'web';
CREATE INDEX IF NOT EXISTS idx_page_visits_platform ON public.page_visits(platform, created_at DESC);

-- 2. One row with all the numbers the admin page shows
--    Android downloads = clicks on the APK Download button (track_plays, event_type 'apk_download')
--    Devices           = distinct users/visitors who opened the app at least once
CREATE OR REPLACE FUNCTION public.get_app_stats(
  today_start timestamptz,
  week_start timestamptz
)
RETURNS TABLE (
  android_downloads_today bigint,
  android_downloads_week bigint,
  android_downloads_total bigint,
  android_devices_week bigint,
  android_devices_total bigint,
  android_opens_total bigint,
  ios_devices_week bigint,
  ios_devices_total bigint,
  ios_opens_total bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    (SELECT COUNT(*) FROM public.track_plays WHERE event_type = 'apk_download' AND created_at >= today_start),
    (SELECT COUNT(*) FROM public.track_plays WHERE event_type = 'apk_download' AND created_at >= week_start),
    (SELECT COUNT(*) FROM public.track_plays WHERE event_type = 'apk_download'),
    (SELECT COUNT(DISTINCT COALESCE(user_ref, session_id)) FROM public.page_visits WHERE platform = 'android-app' AND created_at >= week_start),
    (SELECT COUNT(DISTINCT COALESCE(user_ref, session_id)) FROM public.page_visits WHERE platform = 'android-app'),
    (SELECT COUNT(*) FROM public.page_visits WHERE platform = 'android-app'),
    (SELECT COUNT(DISTINCT COALESCE(user_ref, session_id)) FROM public.page_visits WHERE platform = 'ios-app' AND created_at >= week_start),
    (SELECT COUNT(DISTINCT COALESCE(user_ref, session_id)) FROM public.page_visits WHERE platform = 'ios-app'),
    (SELECT COUNT(*) FROM public.page_visits WHERE platform = 'ios-app');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
