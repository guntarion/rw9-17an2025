# Revamp 2026 — Feed-Style Website RW IX Rewwin

Branch kerja: `preview`. Backup versi lama: `versi-2025` (lokal + remote).

## 1. Tujuan

Mengubah website dari "brosur statis HUT RI ke-80 (2025)" menjadi **platform update informasi bergaya feed** untuk HUT RI ke-81 (Agustus 2026):

- **Seperti Instagram** — halaman utama adalah feed. Sebagian post murni visual (kartu bergambar/berdesain + caption pendek).
- **Seperti blogpost** — sebagian post kaya teks (aturan lomba, pengumuman, laporan kegiatan).
- **Tiap post punya slug** yang enak dibagikan di WhatsApp: `https://…/p/<slug>`, lengkap dengan Open Graph preview (judul + gambar).
- **Tanpa database.** Konten = folder berisi Markdown + HTML card + gambar.
- **Konten visual dibuat lewat Claude Code skill** yang menghasilkan HTML mandiri (self-contained).

## 2. Kelayakan teknis: HTML card di dalam Next.js

Ya, ini mungkin, dan cara paling aman adalah:

Tiap "slide" visual ditulis sebagai **satu file HTML mandiri** (CSS inline, tanpa aset eksternal), dirancang pada kanvas tetap **1080 × 1350 px** (rasio 4:5, rasio potret Instagram). Di sisi Next.js, file itu disuntikkan ke `<iframe srcDoc={html}>` yang di-`transform: scale()` agar pas dengan lebar container.

Konsekuensinya:

- **Isolasi CSS total.** Style di dalam card tidak bisa bocor ke situs, dan Tailwind situs tidak mengganggu card. Skill bebas berkreasi tanpa risiko merusak layout.
- **Tinggi deterministik.** Karena kanvasnya tetap 1080×1350, tinggi iframe bisa dihitung persis dari lebar container — tidak perlu mengukur konten atau `postMessage`.
- **Bebas berisi gambar.** Card boleh me-refer `./media/foto.jpg` relatif terhadap folder post-nya.
- SEO tidak dikorbankan, karena teks yang penting tetap ada di Markdown body + `excerpt` frontmatter yang dirender sebagai HTML biasa.

Card dan gambar sama-sama diperlakukan sebagai **slide** dalam satu carousel — persis model Instagram.

## 3. Struktur konten

Semua post tinggal di dalam `public/` supaya gambar langsung terlayani sebagai file statis — tidak perlu langkah salin/sync.

```
public/content/posts/<slug>/
  index.md            # frontmatter + body markdown (wajib)
  cards/              # slide HTML mandiri, urut nama file (opsional)
    01-cover.html
    02-aturan.html
  media/              # gambar; boleh jadi slide, boleh dipakai di dalam card (opsional)
    01-foto.jpg
```

Frontmatter `index.md`:

```yaml
---
title: Lomba Fun Volley
slug: lomba-fun-volley          # = nama folder
date: 2026-07-01                # dipakai untuk urutan feed
kind: lomba                     # lomba | pengumuman | dokumentasi | agenda
tags: [lomba, olahraga, rt]
excerpt: Satu net, satu semangat...   # dipakai di kartu feed + OG description
cover: cards/01-cover.html      # boleh HTML card atau gambar; jadi thumbnail feed
slides:                         # urutan carousel; kalau kosong → auto (cards lalu media)
  - cards/01-cover.html
  - media/01-foto.jpg
pinned: false
---

Body markdown di sini — bisa panjang, bisa pendek.
```

Semua field turunan (daftar slide final, dimensi gambar, waktu baca) **tidak ditulis tangan** — dihasilkan indexer.

## 4. Indexer

`scripts/index-content.mjs`, dijalankan via `npm run index-content` dan otomatis di `prebuild`:

1. Pindai `public/content/posts/*/index.md`.
2. Parse frontmatter (`gray-matter`).
3. Untuk tiap post: pindai `cards/` dan `media/`, isi `slides` bila tidak eksplisit, resolve `cover`, ukur dimensi gambar (`sharp`), hitung `readingTime`.
4. Validasi: slug unik & cocok nama folder, cover ada, tiap slide ada file-nya, tanggal valid. Gagal → exit non-zero (build Vercel ikut gagal, jadi konten rusak tidak pernah live).
5. Tulis `src/data/content-index.json` — satu manifest untuk feed, tag, dan `generateStaticParams`.

Ini menjawab tiga langkah yang diminta: (1) taruh konten di folder sesuai skema, (2) indexing isi folder termasuk gambar baru, (3) indexing entri baru ke manifest.

## 5. Rute

| Rute | Isi |
|---|---|
| `/` | Feed — semua post, terbaru dulu, pinned di atas. Hero ringkas + filter tag. |
| `/p/<slug>` | Detail post — carousel slide + body markdown + metadata + tombol share WhatsApp. Punya OG image. |
| `/agenda` | Statis — kalender kegiatan Agustus 2026, urut tanggal. |
| `/lomba` | Statis — hub 7 kegiatan, tiap kartu menuju post-nya. |
| `/tag/<tag>` | Feed terfilter. |
| `/tentang` | Statis — tema, visi-misi, tentang RW IX. |

Semua statis (SSG). Vercel Pro sudah tersambung → deploy otomatis dari branch.

## 6. Tema visual

Ganti tema hijau-lingkungan 2025 → **merah–putih HUT RI ke-81** dengan aksen hijau lime "Green Creative" (sesuai materi resmi):

- `merah` #B01C1C (deep) / #E23A3A, `putih`, `lime` #A8E063, `navy` #1B2A4A untuk teks.
- Tipografi: Inter (body) + Poppins (display) — sudah terpasang.
- Dark mode dipertahankan.

## 7. Skill: `buat-post`

`.claude/skills/buat-post/SKILL.md` — memandu Claude Code membuat post baru:

- Kontrak folder & frontmatter (bagian 3 di atas).
- **Kontrak HTML card**: satu file, `<style>` inline, kanvas 1080×1350, tanpa font/script/gambar eksternal, gambar hanya path relatif `./media/…` atau `../media/…`, dan token warna tema.
- Template card siap pakai (cover, daftar-aturan, kriteria-penilaian, kutipan, jadwal).
- Langkah akhir wajib: jalankan `npm run index-content`, lalu `npm run check`.

## 8. Konten awal (dari `docs/17-an-RWIX-2026-v4.pdf`)

Satu post per kegiatan — semuanya post, bukan halaman statis, supaya bisa di-update dan dibagikan:

1. `tema-hut-ri-81` — tema + visi-misi (pinned).
2. `kalender-kegiatan` — rangkaian acara Agustus 2026 (pinned).
3. `lomba-kebersihan-lingkungan` — penilaian bulanan, aturan, kategori reward.
4. `lomba-fun-volley` — aturan + bagan turnamen antar-RT.
5. `lomba-fun-penalty-ibu-ibu` — aturan + bagan.
6. `lomba-seni-budaya` — 15 Agustus, aturan + kriteria.
7. `bazaar-stand-green-ukm` — 29 Agustus, konsep Green UKM + kriteria (30/20/50).
8. `maskot-jalan-sehat` — 30 Agustus, aturan + kriteria + urutan RT & baju adat.
9. `panggung-gembira` — acara puncak, konsep acara.
10. `ketentuan-kupon-doorprize` — aturan kupon + daftar doorprize.

Gambar poster diambil dari `stand-banner-17-an-html/` dan halaman PDF yang diekstrak.

## 9. Yang dibongkar

Dihapus (semuanya masih aman di `versi-2025`): `src/app/{faq,galeri,hiburan,kontak,landingpage,lomba,panitia,tentang}`, `src/app/(WebsiteLayout)`, `src/app/api/markdown`, `src/components/{features,lomba}`, `src/data/*.json` lama.

Dipertahankan: `src/components/ui` (shadcn), theme provider, `src/lib/utils`, konfigurasi Next/Tailwind/TS (di-retune).

## 10. Urutan eksekusi

1. Bersihkan rute & data lama.
2. Retune tema (Tailwind + globals).
3. Tipe + loader konten + indexer + `gray-matter`.
4. Komponen: `SlideCarousel` (iframe-scaled), `PostCard`, `FeedList`, `ShareButton`, header/footer baru.
5. Rute `/`, `/p/[slug]`, `/tag/[tag]`, `/agenda`, `/lomba`, `/tentang` + metadata OG.
6. Skill `buat-post`.
7. Tulis 10 post awal + card HTML-nya.
8. `npm run index-content && npm run check && npm run build`, verifikasi di browser.
