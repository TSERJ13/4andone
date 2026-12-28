"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Smartphone } from 'lucide-react';

/** "Download App" next to the profile picture. Browser only: hidden inside the phone apps, in an installed web app, and on iPhone (the download is Android-only). */
export default function DownloadAppButton() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const native = !!(window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
    const standalone = window.matchMedia?.('(display-mode: standalone)').matches
      || (navigator as { standalone?: boolean }).standalone === true;
    const ua = navigator.userAgent.toLowerCase();
    const iphone = /iphone|ipad|ipod/.test(ua) || (ua.includes('macintosh') && navigator.maxTouchPoints > 1);
    setShow(!native && !standalone && !iphone);
  }, []);
  if (!show) return null;
  return (
    <Link href="/download" className="yt-download-app-btn" aria-label="Download App" title="Download App">
      <Smartphone size={18} />
      <span>Download App</span>
    </Link>
  );
}
