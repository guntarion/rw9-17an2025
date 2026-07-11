import type { PostKind } from '@/types/content';

const BULAN = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

/** `2026-08-29` → `29 Agustus 2026`. */
export function formatTanggal(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${BULAN[m - 1]} ${y}`;
}

const LABEL: Record<PostKind, string> = {
  lomba: 'Lomba',
  pengumuman: 'Pengumuman',
  dokumentasi: 'Dokumentasi',
  agenda: 'Agenda',
};

export function kindLabel(kind: PostKind): string {
  return LABEL[kind] ?? kind;
}
