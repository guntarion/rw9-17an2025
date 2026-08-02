'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

import type { AlbumPhoto } from '@/types/content';

/** Foto yang dirender sebelum tombol "muat lagi" muncul. */
const CHUNK = 60;

interface AlbumGridProps {
  photos: AlbumPhoto[];
  /** Dipakai untuk menandai foto di URL, mis. `?foto=7`. */
  paramKey?: string;
}

/**
 * Grid arsip foto dengan lightbox.
 *
 * Nomor foto yang sedang dibuka ditulis ke query string lewat `replaceState`
 * (bukan router Next) supaya satu foto bisa di-share langsung ke warga tanpa
 * memicu navigasi maupun render ulang halaman.
 */
export default function AlbumGrid({ photos, paramKey = 'foto' }: AlbumGridProps) {
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(CHUNK);

  const setParam = useCallback(
    (i: number | null) => {
      const url = new URL(window.location.href);
      if (i === null) url.searchParams.delete(paramKey);
      else url.searchParams.set(paramKey, String(i + 1));
      window.history.replaceState(null, '', url);
    },
    [paramKey],
  );

  // Buka foto yang ditunjuk URL saat halaman pertama dimuat (hasil share).
  useEffect(() => {
    const raw = new URL(window.location.href).searchParams.get(paramKey);
    const i = Number(raw) - 1;
    if (Number.isInteger(i) && i >= 0 && i < photos.length) {
      setOpen(i);
      if (i >= CHUNK) setShown(Math.ceil((i + 1) / CHUNK) * CHUNK);
    }
  }, [paramKey, photos.length]);

  const show = useCallback(
    (i: number | null) => {
      setOpen(i);
      setParam(i);
    },
    [setParam],
  );

  const step = useCallback(
    (delta: number) => {
      setOpen((cur) => {
        if (cur === null) return cur;
        const next = (cur + delta + photos.length) % photos.length;
        setParam(next);
        return next;
      });
    },
    [photos.length, setParam],
  );

  // Kunci scroll latar + pintasan papan ketik selama lightbox terbuka.
  useEffect(() => {
    if (open === null) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') show(null);
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, show, step]);

  const active = open === null ? null : photos[open];

  return (
    <>
      <div className="grid grid-cols-3 gap-1 sm:grid-cols-4 sm:gap-2 lg:grid-cols-5">
        {photos.slice(0, shown).map((photo, i) => (
          <button
            key={photo.src}
            type="button"
            onClick={() => show(i)}
            aria-label={`Buka foto ${i + 1} dari ${photos.length}`}
            className="group relative aspect-square overflow-hidden rounded-md bg-muted"
          >
            <Image
              src={photo.url}
              alt={photo.alt}
              fill
              sizes="(max-width: 640px) 33vw, (max-width: 1024px) 25vw, 200px"
              placeholder="blur"
              blurDataURL={photo.blurDataURL}
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {shown < photos.length && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setShown((s) => s + CHUNK)}
            className="rounded-full border bg-card px-5 py-2 text-sm font-medium shadow-sm hover:bg-accent"
          >
            Muat {Math.min(CHUNK, photos.length - shown)} foto lagi
          </button>
          <p className="mt-2 text-xs text-muted-foreground">
            {shown} dari {photos.length} foto
          </p>
        </div>
      )}

      {active && (
        <div
          // z-60: SiteHeader sticky memakai z-50, dan mengandalkan urutan DOM
          // untuk menang itu rapuh — lightbox harus selalu di atas header.
          className="fixed inset-0 z-[60] flex flex-col bg-black/95"
          role="dialog"
          aria-modal="true"
          aria-label={active.alt}
        >
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="text-sm tabular-nums text-white/70">
              {(open ?? 0) + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={() => show(null)}
              aria-label="Tutup"
              className="rounded-full p-2 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex-1">
            <Image
              key={active.src}
              src={active.url}
              alt={active.alt}
              fill
              sizes="100vw"
              placeholder="blur"
              blurDataURL={active.blurDataURL}
              className="object-contain"
            />
          </div>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Foto sebelumnya"
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Foto berikutnya"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
