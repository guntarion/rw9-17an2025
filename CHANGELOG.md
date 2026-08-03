## 2026-08-03 14:36:59

fix: urutkan feed dari yang terbaru dan dukung jam terbit

Post terbaru tidak muncul paling atas karena `kalender-kegiatan` dan `tema-hut-ri-81` disematkan, dan indexer menaruh semua post tersemat di atas sebelum membandingkan tanggal. Karena `pinned` tidak punya penanda visual apa pun di feed, itu terbaca sebagai urutan yang keliru, bukan sebagai fitur.

- Lepas sematan pada kedua post tersebut. Mekanisme `pinned` tetap ada di kode untuk dipakai lagi nanti, sebaiknya dibarengi badge visual lebih dulu.
- Tambah `publishedAt` (ISO lengkap) di manifest sebagai kunci pengurutan. Frontmatter kini menerima jam, mis. `date: 2026-08-01 21:30`, sehingga beberapa post pada hari yang sama punya urutan yang disengaja, bukan jatuh ke abjad slug. Tanggal yang ditampilkan tetap hanya tanggal.
- Tambah tie-break berdasarkan slug agar urutan selalu deterministik.

Sekalian menutup bug zona waktu yang belum sempat terlihat: YAML menafsirkan `2026-08-01` sebagai UTC tapi `2026-08-01 21:30` sebagai waktu lokal, sehingga tanggal tampilan yang diturunkan lewat `toISOString()` bisa bergeser sehari. Post berjam dini hari akan tampil beda antara build lokal (WIB) dan build Vercel (UTC). Tanggal tampilan sekarang diambil dari teks frontmatter apa adanya; sudah diverifikasi identik saat indexer dijalankan dengan TZ=UTC.

---

## 2026-08-02 15:39:50

feat: tambah galeri album foto dan slide video dokumentasi

Dokumentasi acara kini punya dua permukaan: carousel kuratif di halaman post, dan album lengkap di /galeri/<slug>.

- Tipe slide `video` baru dengan poster wajib (`<nama>.poster.jpg`). Dimensi video dibaca dari posternya, sehingga build tidak membutuhkan ffmpeg.
- VideoSlide sengaja tanpa autoplay: `preload="none"`, MP4 hanya diunduh setelah tombol putar ditekan, dan dijeda otomatis saat carousel digeser.
- Folder `album/` dipindai otomatis oleh indexer — menambah foto cukup drop berkas, tanpa menyentuh frontmatter.
- Halaman /galeri/[slug]: grid responsif, lightbox dengan Esc dan panah, deep-link `?foto=N` agar satu foto bisa dibagikan, serta tombol muat-lagi tiap 60 foto.
- Cuplikan 8 foto album ditampilkan di halaman post.

fix:
- PostCard tampil kosong untuk cover bertipe video karena hanya membedakan `image` dan selain-image; kini menampilkan poster beserta badge play dan jumlah foto album.
- Dimensi og:image sebelumnya di-hardcode 1080x1350; kini diukur dari berkas yang benar-benar dipakai. Memperbaiki pratinjau WhatsApp untuk poster 9:16 sekaligus post lama yang selama ini salah dilaporkan.
- Lightbox dinaikkan ke z-[60] agar tidak seri dengan SiteHeader yang memakai z-50.

chore:
- Hapus arsip foto tahun_2022-2025 (478 berkas, 242 MB) yang tidak direferensikan kode mana pun; salinannya sudah diarsipkan di Google Drive.

Menambah dua post dokumentasi: Fun Volley dan Fun Penalty ibu-ibu, 1 Agustus 2026.

---

## 2026-07-27 19:37:57

fix: upgrade Next.js to patch CVE-2025-55182 (React2Shell RCE)

- Update next from 15.2.3 to 15.2.9 (patched, safe within 15.2.x minor)
- react/react-dom (18.3.1) unaffected — CVE only impacts React 19's
  react-server-dom-* packages
- Add npm run clean script (rm .next cache then dev)
- Verified: typecheck and production build both pass clean

---

