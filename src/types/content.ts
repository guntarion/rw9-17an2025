/**
 * Model konten feed. Sumber kebenarannya adalah folder di
 * `public/content/posts/<slug>/`; `src/data/content-index.json` adalah
 * manifest hasil `npm run index-content` dan tidak pernah diedit tangan.
 */

export type PostKind = 'lomba' | 'pengumuman' | 'dokumentasi' | 'agenda';

/** Satu slide carousel: kartu HTML mandiri, atau sebuah gambar. */
export type Slide =
  | {
      type: 'card';
      /** Path relatif terhadap folder post, mis. `cards/01-cover.html`. */
      src: string;
      /** URL publik file HTML-nya, dipakai untuk memuat isi kartu. */
      url: string;
    }
  | {
      type: 'image';
      src: string;
      url: string;
      width: number;
      height: number;
      alt: string;
    };

/** Entri feed — cukup untuk merender kartu tanpa membaca body post. */
export interface PostSummary {
  slug: string;
  title: string;
  date: string;
  kind: PostKind;
  tags: string[];
  excerpt: string;
  pinned: boolean;
  /** Slide pertama yang ditampilkan sebagai thumbnail di feed. */
  cover: Slide;
  slideCount: number;
  readingMinutes: number;
  /** Gambar untuk Open Graph — selalu file gambar, agar preview WhatsApp jalan. */
  ogImage: string | null;
}

/** Post lengkap: ringkasan + slide + body markdown. */
export interface Post extends PostSummary {
  slides: Slide[];
  body: string;
}

export interface ContentIndex {
  generatedAt: string;
  posts: PostSummary[];
  tags: { tag: string; count: number }[];
}
