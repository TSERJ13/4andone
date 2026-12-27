"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Smartphone } from 'lucide-react';

/** "Download App" next to the profile picture. Hidden inside the installed app, where it is pointless. */
export default function DownloadAppButton() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches
      || (navigator as { standalone?: boolean }).standalone === true;
    const native = !!(window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
    setShow(!standalone && !native);
  }, []);
  if (!show) return null;
  return (
    <Link href="/download" className="yt-download-app-btn" aria-label="Download App" title="Download App">
      <Smartphone size={18} />
      <span>Download App</span>
    </Link>
  );
}
