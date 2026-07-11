#!/usr/bin/env node
/**
 * Memindai `public/content/posts/*` dan menulis manifest `src/data/content-index.json`.
 *
 * Jalankan setelah menambah/mengubah post: `npm run index-content`
 * (juga berjalan otomatis di `prebuild`, jadi konten yang tidak valid
 * menggagalkan build alih-alih diam-diam tayang rusak).
 */
import { readdir, readFile, writeFile, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import matter from 'gray-matter';
import sharp from 'sharp';

const ROOT = process.cwd();
const POSTS_DIR = path.join(ROOT, 'public', 'content', 'posts');
const OUT_FILE = path.join(ROOT, 'src', 'data', 'content-index.json');

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);
const KINDS = new Set(['lomba', 'pengumuman', 'dokumentasi', 'agenda']);
const WORDS_PER_MINUTE = 200;

const errors = [];
const fail = (slug, msg) => errors.push(`[${slug}] ${msg}`);

async function listDir(dir) {
  try {
    const names = await readdir(dir);
    return names.filter((n) => !n.startsWith('.')).sort();
  } catch {
    return [];
  }
}

async function isDir(p) {
  try {
    return (await stat(p)).isDirectory();
  } catch {
    return false;
  }
}

/** Ubah path relatif-post menjadi Slide, atau null bila filenya tidak ada. */
async function toSlide(slug, rel, altFallback) {
  const abs = path.join(POSTS_DIR, slug, rel);
  const url = `/content/posts/${slug}/${rel.split(path.sep).join('/')}`;
  const ext = path.extname(rel).toLowerCase();

  if (ext === '.html') {
    if (!(await stat(abs).catch(() => null))) {
      fail(slug, `kartu tidak ditemukan: ${rel}`);
      return null;
    }
    return { type: 'card', src: rel, url };
  }

  if (IMAGE_EXT.has(ext)) {
    try {
      const meta = await sharp(abs).metadata();
      return {
        type: 'image',
        src: rel,
        url,
        width: meta.width ?? 1080,
        height: meta.height ?? 1350,
        alt: altFallback,
      };
    } catch {
      fail(slug, `gambar tidak terbaca: ${rel}`);
      return null;
    }
  }

  fail(slug, `jenis slide tidak didukung: ${rel}`);
  return null;
}

async function indexPost(slug) {
  const dir = path.join(POSTS_DIR, slug);
  const mdPath = path.join(dir, 'index.md');

  const raw = await readFile(mdPath, 'utf8').catch(() => null);
  if (raw === null) {
    fail(slug, 'index.md tidak ditemukan');
    return null;
  }

  const { data: fm, content: body } = matter(raw);

  for (const field of ['title', 'date', 'kind', 'excerpt']) {
    if (!fm[field]) fail(slug, `frontmatter wajib '${field}' kosong`);
  }
  if (fm.slug && fm.slug !== slug) {
    fail(slug, `slug frontmatter '${fm.slug}' tidak cocok dengan nama folder`);
  }
  if (fm.kind && !KINDS.has(fm.kind)) {
    fail(slug, `kind '${fm.kind}' tidak dikenal (pilih: ${[...KINDS].join(', ')})`);
  }

  const date = fm.date instanceof Date ? fm.date : new Date(fm.date);
  if (Number.isNaN(date.getTime())) fail(slug, `date tidak valid: ${fm.date}`);

  // Slide: pakai daftar eksplisit bila ada; kalau tidak, semua kartu lalu semua gambar.
  const cardFiles = (await listDir(path.join(dir, 'cards')))
    .filter((f) => f.endsWith('.html'))
    .map((f) => `cards/${f}`);
  const mediaFiles = (await listDir(path.join(dir, 'media')))
    .filter((f) => IMAGE_EXT.has(path.extname(f).toLowerCase()))
    .map((f) => `media/${f}`);

  const slideRefs =
    Array.isArray(fm.slides) && fm.slides.length > 0
      ? fm.slides
      : [...cardFiles, ...mediaFiles];

  if (slideRefs.length === 0) fail(slug, 'tidak punya slide (cards/ dan media/ kosong)');

  const slides = (
    await Promise.all(slideRefs.map((rel) => toSlide(slug, rel, fm.title ?? slug)))
  ).filter(Boolean);

  const coverRef = fm.cover ?? slideRefs[0];
  const cover =
    slides.find((s) => s.src === coverRef) ??
    (await toSlide(slug, coverRef, fm.title ?? slug)) ??
    slides[0] ??
    null;
  if (!cover) fail(slug, `cover tidak bisa di-resolve: ${coverRef}`);

  // OG image harus gambar sungguhan — WhatsApp tidak bisa merender kartu HTML.
  const ogFromSlides = slides.find((s) => s.type === 'image');
  const ogImage = fm.ogImage
    ? `/content/posts/${slug}/${fm.ogImage}`
    : (ogFromSlides?.url ??
      (mediaFiles[0] ? `/content/posts/${slug}/${mediaFiles[0]}` : null));

  const words = body.trim().split(/\s+/).filter(Boolean).length;

  return {
    summary: {
      slug,
      title: String(fm.title ?? slug),
      date: Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10),
      kind: fm.kind ?? 'pengumuman',
      tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
      excerpt: String(fm.excerpt ?? ''),
      pinned: Boolean(fm.pinned),
      cover,
      slideCount: slides.length,
      readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
      ogImage,
    },
  };
}

async function main() {
  if (!(await isDir(POSTS_DIR))) {
    console.error(`Folder konten tidak ada: ${POSTS_DIR}`);
    process.exit(1);
  }

  const slugs = [];
  for (const name of await listDir(POSTS_DIR)) {
    if (await isDir(path.join(POSTS_DIR, name))) slugs.push(name);
  }

  const results = (await Promise.all(slugs.map(indexPost))).filter(Boolean);

  if (errors.length > 0) {
    console.error(`\nIndexing gagal — ${errors.length} masalah:\n`);
    for (const e of errors) console.error('  ✗ ' + e);
    console.error('');
    process.exit(1);
  }

  const posts = results
    .map((r) => r.summary)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.date.localeCompare(a.date);
    });

  const tagCount = new Map();
  for (const p of posts) {
    for (const t of p.tags) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
  }
  const tags = [...tagCount.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));

  await mkdir(path.dirname(OUT_FILE), { recursive: true });
  await writeFile(
    OUT_FILE,
    JSON.stringify({ generatedAt: new Date().toISOString(), posts, tags }, null, 2) + '\n',
  );

  console.log(`✓ ${posts.length} post, ${tags.length} tag → src/data/content-index.json`);
}

main();
