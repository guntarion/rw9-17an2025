---
name: buat-post
description: Membuat atau memperbarui post di feed website RW IX Rewwin — folder konten berisi Markdown, kartu HTML bergaya Instagram, dan gambar. Aktifkan saat user minta "buat post", "tambah kabar", "posting lomba", "update konten", atau menyuplai gambar/informasi baru untuk ditayangkan.
---

# Membuat post untuk feed RW IX

Satu post = satu folder di `public/content/posts/<slug>/`. Tidak ada database.
Setelah folder dibuat, jalankan indexer supaya post muncul di feed.

## Langkah

1. **Tentukan slug** — huruf kecil, tanda hubung, tanpa tanggal. Contoh: `lomba-fun-volley`,
   `hasil-penilaian-lingkungan-juli`. Slug ini jadi alamat publik `/p/<slug>` yang dibagikan
   ke WhatsApp, jadi harus stabil — jangan diubah setelah tersebar.

2. **Buat folder** dengan bentuk berikut (`cards/` dan `media/` opsional):

   ```
   public/content/posts/<slug>/
     index.md
     cards/01-cover.html
     cards/02-aturan.html
     media/01-foto.jpg
   ```

   Urutan slide mengikuti urutan nama file, jadi selalu beri prefiks angka dua digit.

3. **Tulis `index.md`**:

   ```markdown
   ---
   title: Lomba Fun Volley
   date: 2026-07-01
   kind: lomba              # lomba | pengumuman | dokumentasi | agenda
   tags: [lomba, olahraga]
   excerpt: Satu net, satu semangat — turnamen bola voli antar-RT sepanjang Agustus.
   cover: cards/01-cover.html
   pinned: false
   ---

   Body markdown. Boleh panjang (aturan lengkap) atau pendek (caption saja).
   ```

   Field opsional: `slides` (daftar eksplisit urutan slide, override urutan otomatis),
   `ogImage` (path gambar relatif untuk preview WhatsApp — hanya perlu bila post tidak
   punya gambar sama sekali di antara slide-nya).

   Aturan penting: **`excerpt` selalu diisi** — dipakai di kartu feed dan sebagai deskripsi
   preview WhatsApp.

4. **Buat kartu HTML** — lihat kontrak di bawah. Ambil template dari
   `references/templates/` dan sesuaikan.

5. **Index dan periksa**:

   ```bash
   npm run index-content
   npm run check
   ```

   Indexer akan gagal (exit non-zero) bila ada slide yang filenya hilang, slug tidak cocok,
   atau frontmatter kurang lengkap. Perbaiki sampai bersih.

## Kontrak kartu HTML

Kartu adalah slide visual bergaya Instagram. Dirender di dalam `<iframe srcDoc>` yang
diskalakan ke lebar container, jadi CSS-nya terisolasi total dari situs.

**Wajib:**

- **Kanvas tetap 1080 × 1920 px** (rasio 9:16, sama dengan poster resmi panitia). Elemen
  terluar kartu harus persis seukuran itu. Jangan pakai unit responsif (`vw`, `vh`, `%`
  terhadap viewport) — rancang seolah menggambar di kanvas 1080×1920, dan penskalaan diurus
  situs.
- **Bagian penting di 1350 px pertama.** Thumbnail di feed memotong kartu menjadi 4:5 dari
  sisi atas, jadi judul dan visual utama harus sudah terlihat di sepertiga-dua-pertiga atas.
  Bagian bawah (footer identitas, catatan kaki) boleh terpotong di thumbnail.
- **Fragmen, bukan dokumen.** Tulis `<style>…</style>` lalu markup. Tanpa `<!doctype>`,
  `<html>`, `<head>`, atau `<body>`.
- **Mandiri.** Tanpa aset eksternal: tidak boleh `<script>`, tidak boleh CDN, tidak boleh
  Google Fonts, tidak boleh `<link>`. Semua CSS inline di `<style>`.
- **Gambar hanya dari folder post sendiri**, dengan path relatif: `<img src="media/01-foto.jpg">`.
- **Font**: pakai `font-family: 'Poppins', 'Inter', system-ui, sans-serif` — font situs
  sudah dimuat, dan `system-ui` jadi cadangan yang aman.
- Teks harus terbaca saat kartu ditampilkan kecil di feed: ukuran font minimal ~28px pada
  kanvas 1080, judul biasanya 72–110px.

**Palet resmi HUT RI ke-81 RW IX:**

| Token | Hex | Pakai untuk |
|---|---|---|
| Merah tua | `#b01c1c` | Latar utama kartu |
| Merah | `#e23a3a` | Aksen, gradasi |
| Putih | `#ffffff` | Teks di atas merah |
| Lime | `#a8e063` | Kata kunci yang di-highlight, "Green Creative" |
| Navy | `#1b2a4a` | Teks di atas latar terang |
| Krem | `#fdf6ec` | Latar kartu terang (mis. kartu aturan) |

## Templat

Tersedia di `references/templates/`, tinggal salin dan ganti isinya:

- `cover.html` — poster judul: label kategori, judul besar, slogan, footer identitas.
- `aturan.html` — daftar butir aturan dengan header info (waktu, lokasi, juri).
- `kriteria.html` — kriteria penilaian berbobot persen.
- `info.html` — kartu ringkas satu blok teks (pengumuman pendek).

## Setelah post tayang

Post baru otomatis muncul di feed `/`, di `/lomba` bila `kind: lomba`, dan di `/tag/<tag>`.
Tautan yang dibagikan ke WhatsApp: `https://<domain>/p/<slug>`.
