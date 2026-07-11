import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-6xl font-extrabold text-merah-700">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-muted-foreground">
        Tautan yang Anda buka mungkin sudah berubah atau salah ketik.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
      >
        Kembali ke beranda
      </Link>
    </div>
  );
}
