"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Smartphone } from 'lucide-react';

/** "Download App" next to the profile picture. Hidden only inside the Android app, where it is pointless. */
export default function DownloadAppButton() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const native = !!(window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
    setShow(!native);
  }, []);
  if (!show) return null;
  return (
    <Link href="/download" className="yt-download-app-btn" aria-label="Download App" title="Download App">
      <Smartphone size={18} />
      <span>Download App</span>
    </Link>
  );
}
