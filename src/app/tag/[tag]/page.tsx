import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import FeedGrid from '@/components/feed/FeedGrid';
import { getAllTags, getPostsByTag } from '@/lib/content';

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  return { title: `#${decodeURIComponent(tag)}` };
}

export default async function TagPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  const decoded = decodeURIComponent(tag);
  const posts = getPostsByTag(decoded);
  if (posts.length === 0) notFound();

  return (
    <div className="container py-10">
      <h1 className="mb-1 font-display text-3xl font-extrabold">#{decoded}</h1>
      <p className="mb-8 text-muted-foreground">{posts.length} kabar</p>
      <FeedGrid posts={posts} />
    </div>
  );
}
