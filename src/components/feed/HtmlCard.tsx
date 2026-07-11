'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Kanvas tempat semua kartu HTML dirancang: 1080 × 1920 (9:16) — sama dengan
 * poster resmi panitia, sehingga poster dan kartu buatan sendiri bisa bercampur
 * dalam satu carousel tanpa loncat rasio.
 */
export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

/** Rasio thumbnail di feed: 4:5, dipotong dari atas (seperti grid Instagram). */
export const THUMB_RATIO = 4 / 5;

interface HtmlCardProps {
  /** Isi file HTML mandiri, sudah dibaca di server. */
  html: string;
  title: string;
  /** Basis URL agar path relatif `media/...` di dalam kartu tetap resolve. */
  baseUrl: string;
  /** `thumb` memotong kartu menjadi 4:5 dari sisi atas. */
  variant?: 'full' | 'thumb';
}

/**
 * Merender satu kartu HTML di dalam iframe.
 *
 * Iframe dipakai supaya CSS kartu terisolasi total — kartu bebas mendefinisikan
 * style apa pun tanpa bisa bocor ke situs, dan Tailwind situs tidak mengganggu
 * kartu. Karena kartu selalu digambar pada kanvas tetap, tingginya deterministik:
 * cukup skalakan iframe sebesar lebar container dibagi 1080.
 */
export default function HtmlCard({ html, title, baseUrl, variant = 'full' }: HtmlCardProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => {
      setScale(entry.contentRect.width / CARD_WIDTH);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Kartu ditulis sebagai fragmen (style + markup), bukan dokumen utuh. Rangka di
  // sini yang menyediakan <base> untuk path relatif dan mengunci kanvasnya.
  const srcDoc = `<!doctype html><html><head><meta charset="utf-8"><base href="${baseUrl}"><style>
    html,body{margin:0;padding:0;width:${CARD_WIDTH}px;height:${CARD_HEIGHT}px;overflow:hidden}
    *,*::before,*::after{box-sizing:border-box}
    img{max-width:100%}
  </style></head><body>${html}</body></html>`;

  const aspect =
    variant === 'thumb' ? String(THUMB_RATIO) : `${CARD_WIDTH} / ${CARD_HEIGHT}`;

  return (
    <div
      ref={wrapperRef}
      className="relative w-full overflow-hidden bg-merah-800"
      style={{ aspectRatio: aspect }}
    >
      {scale > 0 && (
        <iframe
          title={title}
          srcDoc={srcDoc}
          sandbox="allow-same-origin"
          scrolling="no"
          className="absolute left-0 top-0 border-0"
          style={{
            width: CARD_WIDTH,
            height: CARD_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        />
      )}
    </div>
  );
}
