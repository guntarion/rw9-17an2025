'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';

interface VideoSlideProps {
  url: string;
  poster: string;
  alt: string;
  /** Slide ini sedang terlihat? Kalau bergeser, videonya dijeda. */
  isActive: boolean;
  /** Poster slide pertama ikut di-preload agar LCP tidak menunggu. */
  priority?: boolean;
}

/**
 * Video dokumentasi di dalam carousel.
 *
 * Sengaja TIDAK autoplay: satu video berukuran 6–10 MB, dan mayoritas warga
 * membuka situs ini lewat kuota seluler. Yang dimuat lebih dulu hanyalah poster
 * (±80 KB); berkas videonya baru diunduh setelah tombol putar ditekan —
 * itulah guna `preload="none"`.
 */
export default function VideoSlide({ url, poster, alt, isActive, priority }: VideoSlideProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  // Geser ke slide lain saat video menyala akan menyisakan suara yang tidak
  // terlihat sumbernya — jadi jeda begitu slide ini tidak aktif.
  useEffect(() => {
    if (!isActive) ref.current?.pause();
  }, [isActive]);

  const start = () => {
    setStarted(true);
    void ref.current?.play();
  };

  return (
    <div className="relative h-full w-full bg-black">
      <video
        ref={ref}
        src={url}
        poster={poster}
        preload="none"
        playsInline
        controls={started}
        className="h-full w-full object-contain"
      />

      {!started && (
        <button
          type="button"
          onClick={start}
          aria-label={`Putar video: ${alt}`}
          className="absolute inset-0 flex items-center justify-center"
        >
          {/* Poster dirender lewat next/image agar ikut dioptimalkan; atribut
              `poster` bawaan <video> tetap dipasang sebagai cadangan. */}
          <Image
            src={poster}
            alt={alt}
            fill
            sizes="(max-width: 768px) 100vw, 640px"
            className="object-contain"
            priority={priority}
          />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition group-hover:bg-black/70">
            <Play className="ml-1 h-7 w-7 fill-current" />
          </span>
        </button>
      )}
    </div>
  );
}
