import type { Metadata } from 'next';
import Link from 'next/link';
import { CalendarDays, MapPin } from 'lucide-react';

import { agenda } from '@/data/agenda';

export const metadata: Metadata = {
  title: 'Agenda',
  description:
    'Kalender kegiatan HUT RI ke-81 RW IX Rewwin — rangkaian acara sepanjang Agustus 2026.',
};

export default function AgendaPage() {
  return (
    <div className="container max-w-3xl py-10">
      <h1 className="font-display text-3xl font-extrabold md:text-4xl">Kalender Kegiatan</h1>
      <p className="mt-2 text-muted-foreground">
        Rangkaian acara Agustus 2026 · RW IX Rewwin, Wedoro, Waru, Sidoarjo.
      </p>

      <ul className="mt-8 space-y-3">
        {agenda.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/p/${item.slug}`}
              className={`flex gap-4 rounded-2xl border-l-4 border bg-card p-4 shadow-sm transition hover:shadow-md ${
                item.puncak ? 'border-l-lime-500 bg-lime-50/60 dark:bg-lime-950/20' : 'border-l-merah-700'
              }`}
            >
              <span className="text-2xl leading-none" aria-hidden>
                {item.emoji}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-display text-lg font-bold">
                  {item.nama}
                  {item.puncak && (
                    <span className="rounded-full bg-lime-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-navy-700">
                      Acara puncak
                    </span>
                  )}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                  {item.waktu}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  {item.lokasi}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
