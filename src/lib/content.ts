import { readFile } from 'node:fs/promises';
import path from 'node:path';

import matter from 'gray-matter';

import index from '@/data/content-index.json';
import type { AlbumPhoto, ContentIndex, Post, PostSummary, Slide } from '@/types/content';

const contentIndex = index as ContentIndex;
const POSTS_DIR = path.join(process.cwd(), 'public', 'content', 'posts');

const IMAGE_RE = /\.(jpe?g|png|webp|avif|gif)$/i;
const VIDEO_RE = /\.(mp4|webm)$/i;
/** Poster milik videonya, bukan slide tersendiri. */
const POSTER_RE = /\.poster\.jpg$/i;

export function getAllPosts(): PostSummary[] {
  return contentIndex.posts;
}

export function getAllTags(): { tag: string; count: number }[] {
  return contentIndex.tags;
}

export function getPostsByTag(tag: string): PostSummary[] {
  return contentIndex.posts.filter((p) => p.tags.includes(tag));
}

export function getPostSummary(slug: string): PostSummary | undefined {
  return contentIndex.posts.find((p) => p.slug === slug);
}

/**
 * Baca isi HTML tiap kartu dari disk (build-time) supaya bisa disuntikkan ke
 * `<iframe srcDoc>` — kartu jadi tampil tanpa request tambahan dari browser.
 */
export async function loadCardHtml(slug: string, slide: Slide): Promise<string> {
  if (slide.type !== 'card') return '';
  return readFile(path.join(POSTS_DIR, slug, slide.src), 'utf8');
}

/** Post lengkap beserta body markdown. Slide diambil ulang dari index. */
export async function getPost(slug: string): Promise<Post | null> {
  const summary = getPostSummary(slug);
  if (!summary) return null;

  const raw = await readFile(path.join(POSTS_DIR, slug, 'index.md'), 'utf8');
  const { data: fm, content: body } = matter(raw);

  const slideRefs: string[] = Array.isArray(fm.slides) ? fm.slides.map(String) : [];
  const slides = await resolveSlides(slug, slideRefs, summary);

  return { ...summary, slides, body };
}

/**
 * Index hanya menyimpan cover demi ukuran manifest yang ramping; slide penuh
 * direkonstruksi di sini dengan aturan yang sama seperti indexer.
 */
async function resolveSlides(
  slug: string,
  explicit: string[],
  summary: PostSummary,
): Promise<Slide[]> {
  const { readdir } = await import('node:fs/promises');
  const dir = path.join(POSTS_DIR, slug);

  const list = async (sub: string) =>
    (await readdir(path.join(dir, sub)).catch(() => [] as string[]))
      .filter((f) => !f.startsWith('.'))
      .sort()
      .map((f) => `${sub}/${f}`);

  const refs =
    explicit.length > 0
      ? explicit
      : [
          ...(await list('cards')).filter((f) => f.endsWith('.html')),
          ...(await list('media')).filter(
            (f) => !POSTER_RE.test(f) && (IMAGE_RE.test(f) || VIDEO_RE.test(f)),
          ),
        ];

  const sharp = (await import('sharp')).default;

  return Promise.all(
    refs.map(async (src): Promise<Slide> => {
      const url = `/content/posts/${slug}/${src}`;
      if (src.endsWith('.html')) return { type: 'card', src, url };

      if (VIDEO_RE.test(src)) {
        // Dimensi diambil dari poster — indexer sudah memastikan file itu ada.
        const posterSrc = src.replace(/\.[^.]+$/, '.poster.jpg');
        const meta = await sharp(path.join(dir, posterSrc)).metadata();
        return {
          type: 'video',
          src,
          url,
          poster: `/content/posts/${slug}/${posterSrc}`,
          width: meta.width ?? 1080,
          height: meta.height ?? 1920,
          alt: summary.title,
        };
      }

      const meta = await sharp(path.join(dir, src)).metadata();
      return {
        type: 'image',
        src,
        url,
        width: meta.width ?? 1080,
        height: meta.height ?? 1350,
        alt: summary.title,
      };
    }),
  );
}

/**
 * Baca album lengkap sebuah post dari `album/`. Sengaja tidak lewat manifest:
 * album bisa ratusan foto, dan hanya halaman galeri yang membutuhkannya.
 */
export async function getAlbum(slug: string): Promise<AlbumPhoto[]> {
  const { readdir } = await import('node:fs/promises');
  const dir = path.join(POSTS_DIR, slug, 'album');

  const files = (await readdir(dir).catch(() => [] as string[]))
    .filter((f) => !f.startsWith('.') && IMAGE_RE.test(f))
    .sort();
  if (files.length === 0) return [];

  const sharp = (await import('sharp')).default;
  const summary = getPostSummary(slug);

  return Promise.all(
    files.map(async (file, i): Promise<AlbumPhoto> => {
      const abs = path.join(dir, file);
      const img = sharp(abs);
      const meta = await img.metadata();
      const blur = await img.clone().resize(12).webp({ quality: 40 }).toBuffer();

      return {
        src: `album/${file}`,
        url: `/content/posts/${slug}/album/${file}`,
        width: meta.width ?? 1600,
        height: meta.height ?? 1200,
        alt: `${summary?.title ?? slug} — foto ${i + 1}`,
        blurDataURL: `data:image/webp;base64,${blur.toString('base64')}`,
      };
    }),
  );
}
