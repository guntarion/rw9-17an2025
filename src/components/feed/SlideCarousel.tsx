'use client';

import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import HtmlCard, { CARD_HEIGHT, CARD_WIDTH } from './HtmlCard';
import VideoSlide from './VideoSlide';
import { cn } from '@/lib/utils';
import type { Slide } from '@/types/content';

/** Slide plus isi HTML-nya (khusus kartu), sudah dibaca di server. */
export interface HydratedSlide {
  slide: Slide;
  html?: string;
}

interface SlideCarouselProps {
  slug: string;
  title: string;
  slides: HydratedSlide[];
}

/**
 * Carousel bergaya Instagram: geser horizontal dengan scroll-snap (native, jadi
 * swipe di ponsel terasa wajar), plus tombol panah dan titik indikator di desktop.
 */
export default function SlideCarousel({ slug, title, slides }: SlideCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const baseUrl = `/content/posts/${slug}/`;

  const goTo = useCallback((i: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: track.clientWidth * i, behavior: 'smooth' });
  }, []);

  const onScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setActive(Math.round(track.scrollLeft / track.clientWidth));
  }, []);

  if (slides.length === 0) return null;

  return (
    <div className="slide-frame relative mx-auto overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map(({ slide, html }, i) => (
          <div key={slide.src} className="w-full flex-none snap-center">
            {slide.type === 'card' ? (
              <HtmlCard html={html ?? ''} title={`${title} — slide ${i + 1}`} baseUrl={baseUrl} />
            ) : (
              <div
                className="relative w-full bg-merah-800"
                style={{ aspectRatio: `${CARD_WIDTH} / ${CARD_HEIGHT}` }}
              >
                {slide.type === 'video' ? (
                  <VideoSlide
                    url={slide.url}
                    poster={slide.poster}
                    alt={slide.alt}
                    isActive={i === active}
                    priority={i === 0}
                  />
                ) : (
                  <Image
                    src={slide.url}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 640px"
                    className="object-contain"
                    priority={i === 0}
                  />
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Slide sebelumnya"
            disabled={active === 0}
            onClick={() => goTo(active - 1)}
            className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70 disabled:opacity-0 sm:block"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Slide berikutnya"
            disabled={active === slides.length - 1}
            onClick={() => goTo(active + 1)}
            className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70 disabled:opacity-0 sm:block"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {slides.map(({ slide }, i) => (
              <button
                key={slide.src}
                type="button"
                aria-label={`Ke slide ${i + 1}`}
                onClick={() => goTo(i)}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  i === active ? 'w-5 bg-white' : 'w-1.5 bg-white/60',
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
