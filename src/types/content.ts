/**
 * Model konten feed. Sumber kebenarannya adalah folder di
 * `public/content/posts/<slug>/`; `src/data/content-index.json` adalah
 * manifest hasil `npm run index-content` dan tidak pernah diedit tangan.
 */

export type PostKind = 'lomba' | 'pengumuman' | 'dokumentasi' | 'agenda';

/** Satu slide carousel: kartu HTML mandiri, sebuah gambar, atau video. */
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
    }
  | {
      type: 'video';
      src: string;
      url: string;
      /**
       * URL frame poster (`<nama>.poster.jpg` di folder yang sama). Wajib ada:
       * tanpa poster slide tampil kotak hitam sebelum diputar, dan `ogImage`
       * tidak bisa memakai MP4. Dimensi video pun dibaca dari poster ini,
       * sehingga build tidak perlu ffmpeg — cukup sharp.
       */
      poster: string;
      width: number;
      height: number;
      alt: string;
    };

/**
 * Satu foto di album. Album adalah arsip lengkap sebuah acara — isinya bisa
 * puluhan sampai ratusan foto, jadi ia sengaja dipisah dari `slides` (yang
 * kuratif dan pendek) dan tidak ikut masuk manifest.
 */
export interface AlbumPhoto {
  src: string;
  url: string;
  width: number;
  height: number;
  alt: string;
  /** Placeholder base64 mungil agar grid tidak berkedip saat dimuat. */
  blurDataURL: string;
}

/** Entri feed — cukup untuk merender kartu tanpa membaca body post. */
export interface PostSummary {
  slug: string;
  title: string;
  /** Tanggal untuk ditampilkan, `YYYY-MM-DD`. */
  date: string;
  /**
   * Waktu terbit lengkap (ISO) — dipakai untuk mengurutkan feed. Frontmatter
   * boleh menulis jam (`date: 2026-08-01 21:30`); kalau hanya tanggal, jamnya
   * 00:00 sehingga post pada hari yang sama tetap punya urutan yang pasti.
   */
  publishedAt: string;
  kind: PostKind;
  tags: string[];
  excerpt: string;
  pinned: boolean;
  /** Slide pertama yang ditampilkan sebagai thumbnail di feed. */
  cover: Slide;
  slideCount: number;
  /** Jumlah foto di `album/`. Nol berarti post ini tidak punya album. */
  albumCount: number;
  readingMinutes: number;
  /** Gambar untuk Open Graph — selalu file gambar, agar preview WhatsApp jalan. */
  ogImage: string | null;
  /**
   * Dimensi asli `ogImage`. Wajib jujur: poster video berukuran 9:16, berbeda
   * dari gambar slide biasa, dan angka yang salah membuat pratinjau WhatsApp
   * ter-crop keliru.
   */
  ogImageWidth: number | null;
  ogImageHeight: number | null;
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
