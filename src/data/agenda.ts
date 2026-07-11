/**
 * Kalender kegiatan HUT RI ke-81 RW IX (Agustus 2026).
 * Sumber: buku panduan panitia `docs/17-an-RWIX-2026-v4.pdf`.
 *
 * `slug` menunjuk ke post di feed — di situlah aturan lengkap dan pembaruannya berada.
 */
export interface AgendaItem {
  nama: string;
  waktu: string;
  lokasi: string;
  slug: string;
  emoji: string;
  puncak?: boolean;
}

export const agenda: AgendaItem[] = [
  {
    nama: 'Penilaian Lingkungan Terbaik',
    waktu: 'Fleksibel, sesuai jadwal yang disepakati',
    lokasi: 'Tiap lingkungan RT',
    slug: 'lomba-kebersihan-lingkungan',
    emoji: '🌿',
  },
  {
    nama: 'Fun Volley',
    waktu: '1, 2, 8, 9 Agustus · Final 22 Agustus',
    lokasi: 'Taman Merak TK RT.05',
    slug: 'lomba-fun-volley',
    emoji: '🏐',
  },
  {
    nama: 'Fun Penalty untuk Ibu-ibu',
    waktu: '1, 2, 8, 9 Agustus · Final 22 Agustus',
    lokasi: 'Taman Joglo RT.06',
    slug: 'lomba-fun-penalty-ibu-ibu',
    emoji: '⚽',
  },
  {
    nama: 'Lomba Seni & Budaya',
    waktu: 'Sabtu, 15 Agustus',
    lokasi: 'Grha RW IX',
    slug: 'lomba-seni-budaya',
    emoji: '🎭',
  },
  {
    nama: 'Bazaar / Stand Green UKM',
    waktu: 'Sabtu, 29 Agustus',
    lokasi: 'Sentra Kuliner, Jl. Raya Merak',
    slug: 'bazaar-stand-green-ukm',
    emoji: '🛍️',
  },
  {
    nama: 'Maskot & Jalan Sehat',
    waktu: 'Minggu, 30 Agustus',
    lokasi: 'Start di depan Masjid Agung At-Taqwa',
    slug: 'maskot-jalan-sehat',
    emoji: '🚶',
  },
  {
    nama: 'Panggung Gembira',
    waktu: 'Sabtu malam 29 & Minggu pagi 30 Agustus',
    lokasi: 'Panggung Fasum Grha RW IX',
    slug: 'panggung-gembira',
    emoji: '🎉',
    puncak: true,
  },
];
