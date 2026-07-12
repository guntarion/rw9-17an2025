import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CalendarDays, Clock } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import ShareButtons from '@/components/feed/ShareButtons';
import SlideCarousel, { type HydratedSlide } from '@/components/feed/SlideCarousel';
import { getAllPosts, getPost, loadCardHtml } from '@/lib/content';
import { formatTanggal, kindLabel } from '@/lib/format';
import { site } from '@/lib/site';

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  const url = `${site.url}/p/${post.slug}`;

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      images: post.ogImage ? [{ url: post.ogImage, width: 1080, height: 1350 }] : undefined,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  // Isi kartu dibaca di server, lalu dikirim ke carousel agar tidak ada request
  // tambahan dari sisi browser.
  const slides: HydratedSlide[] = await Promise.all(
    post.slides.map(async (slide) => ({
      slide,
      html: slide.type === 'card' ? await loadCardHtml(slug, slide) : undefined,
    })),
  );

  const related = getAllPosts()
    .filter((p) => p.slug !== post.slug && p.tags.some((t) => post.tags.includes(t)))
    .slice(0, 3);

  return (
    <article className="container max-w-3xl py-8">
      <header className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-merah-50 px-2.5 py-1 font-medium text-merah-700 dark:bg-merah-900/40 dark:text-merah-200">
            {kindLabel(post.kind)}
          </span>
          <span className="flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatTanggal(post.date)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {post.readingMinutes} menit baca
          </span>
        </div>

        <h1 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">
          {post.title}
        </h1>
        {/* Dibatasi 2 baris agar tinggi blok judul terduga — slide di bawahnya
            harus tetap muat utuh dalam satu layar. Teks penuh tetap ada di body. */}
        <p className="line-clamp-2 text-lg text-muted-foreground">{post.excerpt}</p>
      </header>

      <SlideCarousel slug={post.slug} title={post.title} slides={slides} />

      {post.body.trim() && (
        <div className="prose-post mt-8">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.body}</ReactMarkdown>
        </div>
      )}

      {post.tags.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Link
              key={tag}
              href={`/tag/${tag}`}
              className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-2xl border bg-muted/40 p-5">
        <p className="mb-3 text-sm font-semibold">Bagikan ke warga</p>
        <ShareButtons title={post.title} url={`${site.url}/p/${post.slug}`} />
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-display text-xl font-bold">Baca juga</h2>
          <ul className="divide-y rounded-2xl border">
            {related.map((p) => (
              <li key={p.slug}>
                <Link href={`/p/${p.slug}`} className="block p-4 hover:bg-muted/50">
                  <p className="font-medium">{p.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                    {p.excerpt}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
