import type { Metadata } from 'next';

import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Tentang',
  description: site.description,
};

const nilai = [
  {
    judul: 'Berbudaya',
    isi: 'Melestarikan seni dan budaya Nusantara lewat lomba seni, tarian, dan baju adat tiap RT.',
  },
  {
    judul: 'Berdaya',
    isi: 'Menggerakkan UMKM warga lewat Bazaar Green UKM dengan produk ramah lingkungan.',
  },
  {
    judul: 'Bergotong Royong',
    isi: 'Menumbuhkan kebersamaan antar-RT melalui kerja bakti, lomba, dan acara puncak bersama.',
  },
];

export default function TentangPage() {
  return (
    <div className="container max-w-3xl py-10">
      <h1 className="font-display text-3xl font-extrabold md:text-4xl">
        Tentang HUT RI ke-81 RW IX
      </h1>

      <section className="mt-8 rounded-2xl border bg-card p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold">Tema</h2>
        <p className="mt-2 text-muted-foreground">{site.tema}</p>

        <h2 className="mt-6 font-display text-xl font-bold">Visi & Misi</h2>
        <p className="mt-2 text-muted-foreground">{site.visiMisi}</p>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        {nilai.map((n) => (
          <div key={n.judul} className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="font-display text-lg font-bold text-merah-700 dark:text-merah-300">
              {n.judul}
            </p>
            <p className="mt-1.5 text-sm text-muted-foreground">{n.isi}</p>
          </div>
        ))}
      </section>

      <section className="mt-6 rounded-2xl border bg-muted/40 p-6">
        <h2 className="font-display text-xl font-bold">Tentang situs ini</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Situs ini adalah kanal informasi resmi panitia HUT RI ke-81 RW IX Rewwin, Wedoro,
          Waru, Sidoarjo. Setiap kabar, aturan lomba, dan dokumentasi diterbitkan sebagai
          post tersendiri yang punya tautan permanen — silakan bagikan ke grup WhatsApp RT
          masing-masing.
        </p>
      </section>
    </div>
  );
}
