/** Identitas situs — dipakai untuk metadata, Open Graph, dan navigasi. */
export const site = {
  name: 'RW IX Rewwin',
  tagline: 'HUT RI ke-81 · Agustus 2026',
  title: 'HUT RI ke-81 — RW IX Rewwin',
  description:
    'Kabar, agenda, dan dokumentasi rangkaian HUT RI ke-81 RW IX Rewwin, Wedoro, Waru, Sidoarjo. Green Creative: Berbudaya, Berdaya, Bergotong Royong.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rw9-rewwin.vercel.app',
  tema: 'Melestarikan seni budaya, menggerakkan UMKM, dan menumbuhkan semangat gotong royong melalui kreativitas bahan alam dan daur ulang (Green Creative).',
  visiMisi: 'Efisien, Efektif, dan Meriah',
} as const;

export const navLinks = [
  { href: '/', label: 'Kabar' },
  { href: '/agenda', label: 'Agenda' },
  { href: '/lomba', label: 'Lomba' },
  { href: '/tentang', label: 'Tentang' },
] as const;
