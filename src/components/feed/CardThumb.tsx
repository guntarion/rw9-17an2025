'use client';

import HtmlCard from './HtmlCard';

/**
 * Pembungkus tipis agar thumbnail kartu HTML bisa dipakai di dalam PostCard,
 * yang merupakan server component.
 */
export default function CardThumb(props: { html: string; title: string; baseUrl: string }) {
  return (
    <div className="pointer-events-none">
      <HtmlCard {...props} variant="thumb" />
    </div>
  );
}
