import Link from 'next/link';

import FeedGrid from '@/components/feed/FeedGrid';
import { getAllPosts, getAllTags } from '@/lib/content';
import { site } from '@/lib/site';

export default function HomePage() {
  const posts = getAllPosts();
  const tags = getAllTags();

  return (
    <>
      <section className="border-b bg-gradient-to-b from-merah-700 to-merah-800 text-white">
        <div className="container py-12 md:py-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-lime-300">
            Green Creative · Berbudaya · Berdaya · Bergotong Royong
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight md:text-5xl">
            Dirgahayu Republik Indonesia ke-81
          </h1>
          <p className="mt-3 max-w-2xl text-white/85">
            Kabar, agenda, dan dokumentasi rangkaian HUT RI ke-81 RW IX Rewwin. Puncak
            acara Sabtu–Minggu, 29–30 Agustus 2026.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/agenda"
              className="rounded-full bg-lime-400 px-5 py-2.5 text-sm font-semibold text-navy-700 transition hover:bg-lime-300"
            >
              Lihat agenda
            </Link>
            <Link
              href="/lomba"
              className="rounded-full border border-white/40 px-5 py-2.5 text-sm font-semibold transition hover:bg-white/10"
            >
              Daftar lomba
            </Link>
          </div>
        </div>
      </section>

      <section className="container py-10">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">Kabar terbaru</h2>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.slice(0, 8).map(({ tag, count }) => (
                <Link
                  key={tag}
                  href={`/tag/${tag}`}
                  className="rounded-full border px-3 py-1 text-xs text-muted-foreground transition hover:border-primary hover:text-primary"
                >
                  #{tag} <span className="opacity-60">{count}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <FeedGrid posts={posts} />
      </section>

      <section className="container pb-4">
        <p className="rounded-2xl border bg-muted/40 p-5 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Tema HUT RI ke-81 RW IX: </span>
          {site.tema}
        </p>
      </section>
    </>
  );
}
