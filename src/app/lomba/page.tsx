import type { Metadata } from 'next';

import FeedGrid from '@/components/feed/FeedGrid';
import { getAllPosts } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Lomba',
  description:
    'Seluruh lomba dan kegiatan HUT RI ke-81 RW IX Rewwin beserta aturan dan kriteria penilaiannya.',
};

export default function LombaPage() {
  const posts = getAllPosts().filter((p) => p.kind === 'lomba');

  return (
    <div className="container py-10">
      <h1 className="font-display text-3xl font-extrabold md:text-4xl">Lomba & Kegiatan</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Aturan lengkap, kriteria penilaian, dan jadwal tiap lomba. Setiap halaman bisa
        langsung dibagikan ke grup WhatsApp RT.
      </p>

      <div className="mt-8">
        <FeedGrid posts={posts} />
      </div>
    </div>
  );
}
