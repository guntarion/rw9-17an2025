import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays, Images } from 'lucide-react';

import AlbumGrid from '@/components/feed/AlbumGrid';
import { getAlbum, getAllPosts, getPostSummary } from '@/lib/content';
import { formatTanggal } from '@/lib/format';
import { site } from '@/lib/site';

export function generateStaticParams() {
  return getAllPosts()
    .filter((p) => p.albumCount > 0)
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostSummary(slug);
  if (!post) return {};

  const title = `Galeri: ${post.title}`;
  const description = `${post.albumCount} foto dokumentasi ${post.title}.`;
  const url = `${site.url}/galeri/${post.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      images: post.ogImage ? [{ url: post.ogImage }] : undefined,
    },
  };
}

export default async function GaleriPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostSummary(slug);
  if (!post || post.albumCount === 0) notFound();

  const photos = await getAlbum(slug);

  return (
    <div className="container max-w-5xl py-8">
      <Link
        href={`/p/${post.slug}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke {post.title}
      </Link>

      <header className="mb-6 space-y-2">
        <h1 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">
          Galeri: {post.title}
        </h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" />
            {formatTanggal(post.date)}
          </span>
          <span className="flex items-center gap-1.5">
            <Images className="h-4 w-4" />
            {photos.length} foto
          </span>
        </div>
      </header>

      <AlbumGrid photos={photos} />
    </div>
  );
}
