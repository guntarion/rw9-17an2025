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
const VIDEO_EXT = new Set(['.mp4', '.webm']);
const KINDS = new Set(['lomba', 'pengumuman', 'dokumentasi', 'agenda']);
const WORDS_PER_MINUTE = 200;

/** `media/01-highlight.mp4` → `media/01-highlight.poster.jpg` */
const posterFor = (rel) => rel.replace(/\.[^.]+$/, '.poster.jpg');
/** Poster bukan slide tersendiri — ia milik videonya. */
const isPoster = (name) => name.toLowerCase().endsWith('.poster.jpg');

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

  if (VIDEO_EXT.has(ext)) {
    if (!(await stat(abs).catch(() => null))) {
      fail(slug, `video tidak ditemukan: ${rel}`);
      return null;
    }

    // Dimensi video diambil dari posternya, supaya build tidak butuh ffmpeg.
    const posterRel = posterFor(rel);
    const posterAbs = path.join(POSTS_DIR, slug, posterRel);
    let meta;
    try {
      meta = await sharp(posterAbs).metadata();
    } catch {
      fail(
        slug,
        `video '${rel}' butuh poster '${posterRel}' — buat dengan: ` +
          `ffmpeg -ss 3 -i <video> -frames:v 1 -q:v 3 <poster>`,
      );
      return null;
    }

    return {
      type: 'video',
      src: rel,
      url,
      poster: `/content/posts/${slug}/${posterRel.split(path.sep).join('/')}`,
      width: meta.width ?? 1080,
      height: meta.height ?? 1920,
      alt: altFallback,
    };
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

  /*
   * Tanggal tampilan diambil dari teks frontmatter apa adanya, bukan dari
   * `toISOString()`. YAML menafsirkan `2026-08-01` sebagai UTC tapi
   * `2026-08-01 00:30` sebagai waktu lokal, sehingga konversi ke UTC bisa
   * menggeser harinya — dan build di Vercel (UTC) akan menghasilkan tanggal
   * berbeda dari build di mesin sendiri (WIB). Objek Date tetap dipakai untuk
   * mengurutkan, karena di satu build semuanya ditafsirkan dengan cara sama.
   */
  const rawDate = raw.match(/^date:\s*(\S+)/m)?.[1] ?? '';
  const displayDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate.slice(0, 10))
    ? rawDate.slice(0, 10)
    : date.toISOString().slice(0, 10);

  // Slide: pakai daftar eksplisit bila ada; kalau tidak, semua kartu lalu semua gambar.
  const cardFiles = (await listDir(path.join(dir, 'cards')))
    .filter((f) => f.endsWith('.html'))
    .map((f) => `cards/${f}`);
  const mediaFiles = (await listDir(path.join(dir, 'media')))
    .filter((f) => !isPoster(f))
    .filter((f) => {
      const e = path.extname(f).toLowerCase();
      return IMAGE_EXT.has(e) || VIDEO_EXT.has(e);
    })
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

  // OG image harus gambar sungguhan — WhatsApp tidak bisa merender kartu HTML
  // maupun MP4, jadi slide video menyumbang posternya.
  const ogFromSlides = slides.find((s) => s.type === 'image' || s.type === 'video');
  const ogImage = fm.ogImage
    ? `/content/posts/${slug}/${fm.ogImage}`
    : (ogFromSlides
        ? ogFromSlides.type === 'video'
          ? ogFromSlides.poster
          : ogFromSlides.url
        : null);

  // Dimensinya diukur ulang dari berkas yang benar-benar dipakai — untuk slide
  // video itu posternya, bukan videonya.
  let ogImageWidth = null;
  let ogImageHeight = null;
  if (ogImage) {
    const ogAbs = path.join(ROOT, 'public', ogImage.replace(/^\//, ''));
    try {
      const m = await sharp(ogAbs).metadata();
      ogImageWidth = m.width ?? null;
      ogImageHeight = m.height ?? null;
    } catch {
      fail(slug, `ogImage tidak terbaca: ${ogImage}`);
    }
  }

  // Album: arsip lengkap, hanya dihitung di sini. Daftar fotonya dibaca dari
  // disk saat render agar manifest tidak membengkak.
  const albumCount = (await listDir(path.join(dir, 'album'))).filter((f) =>
    IMAGE_EXT.has(path.extname(f).toLowerCase()),
  ).length;

  const words = body.trim().split(/\s+/).filter(Boolean).length;

  return {
    summary: {
      slug,
      title: String(fm.title ?? slug),
      date: Number.isNaN(date.getTime()) ? '' : displayDate,
      publishedAt: Number.isNaN(date.getTime()) ? '' : date.toISOString(),
      kind: fm.kind ?? 'pengumuman',
      tags: Array.isArray(fm.tags) ? fm.tags.map(String) : [],
      excerpt: String(fm.excerpt ?? ''),
      pinned: Boolean(fm.pinned),
      cover,
      slideCount: slides.length,
      albumCount,
      readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
      ogImage,
      ogImageWidth,
      ogImageHeight,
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
      // `pinned` masih dihormati, tapi sengaja jarang dipakai: ia tidak punya
      // penanda visual di feed, jadi post yang disematkan hanya terlihat
      // seperti urutan yang keliru. Selebihnya murni terbaru di atas.
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug);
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
