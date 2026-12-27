"use client";

import React, { useEffect, useRef, useState } from 'react';

/**
 * An image that fades in once it has loaded, over a placeholder (the CSS gives `.fade-img` its
 * colour), so slow covers never flash, pop in or shift the layout. A cached image shows at once.
 */
export default function FadeImg({ src, alt, className = '', eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    setReady(false);
    const el = ref.current;
    if (el?.complete && el.naturalWidth > 0) setReady(true);
  }, [src]);
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      className={`fade-img ${ready ? 'is-ready' : ''} ${className}`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setReady(true)}
      onError={() => setReady(true)}
    />
  );
}
