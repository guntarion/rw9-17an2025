import Link from 'next/link';

import { navLinks, site } from '@/lib/site';

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-muted/40">
      <div className="pita-ri h-1" />
      <div className="container grid gap-8 py-10 md:grid-cols-3">
        <div className="space-y-2">
          <p className="font-display text-lg font-bold">{site.name}</p>
          <p className="text-sm text-muted-foreground">
            Rewwin — Wedoro, Waru, Sidoarjo
          </p>
          <p className="text-sm text-muted-foreground">{site.tagline}</p>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold">Halaman</p>
          <ul className="space-y-1">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold">Tema</p>
          <p className="text-sm text-muted-foreground">{site.tema}</p>
        </div>
      </div>

      <div className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Panitia HUT RI ke-81 RW IX Rewwin
      </div>
    </footer>
  );
}
