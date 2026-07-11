import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays, Layers } from 'lucide-react';

import { formatTanggal, kindLabel } from '@/lib/format';
import { loadCardHtml } from '@/lib/content';
import CardThumb from './CardThumb';
import type { PostSummary } from '@/types/content';

/**
 * Kartu di feed. Thumbnail-nya adalah cover post — bisa berupa gambar, bisa
 * kartu HTML (dirender lewat iframe yang sama seperti di carousel).
 */
export default async function PostCard({ post }: { post: PostSummary }) {
  const coverHtml =
    post.cover.type === 'card' ? await loadCardHtml(post.slug, post.cover) : null;

  return (
    <article className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:shadow-md">
      <Link href={`/p/${post.slug}`} className="block">
        <div className="relative">
          {post.cover.type === 'image' ? (
            <div className="relative aspect-[4/5] bg-muted">
              <Image
                src={post.cover.url}
                alt={post.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                className="object-cover transition duration-500 group-hover:scale-[1.02]"
              />
            </div>
          ) : (
            <CardThumb
              html={coverHtml ?? ''}
              title={post.title}
              baseUrl={`/content/posts/${post.slug}/`}
            />
          )}

          {post.slideCount > 1 && (
            <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs font-medium text-white backdrop-blur">
              <Layers className="h-3 w-3" />
              {post.slideCount}
            </span>
          )}
        </div>
      </Link>

      <div className="space-y-2 p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-full bg-merah-50 px-2 py-0.5 font-medium text-merah-700 dark:bg-merah-900/40 dark:text-merah-200">
            {kindLabel(post.kind)}
          </span>
          <span className="flex items-center gap-1">
            <CalendarDays className="h-3 w-3" />
            {formatTanggal(post.date)}
          </span>
        </div>

        <h2 className="font-display text-lg font-bold leading-snug">
          <Link href={`/p/${post.slug}`} className="hover:text-primary">
            {post.title}
          </Link>
        </h2>

        <p className="line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/tag/${tag}`}
                className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
