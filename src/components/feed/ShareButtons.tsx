'use client';

import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';

import { Button } from '@/components/ui/button';

/**
 * Berbagi post. WhatsApp adalah kanal utama warga, jadi tombolnya paling menonjol;
 * `navigator.share` dipakai bila tersedia (ponsel), sisanya salin tautan.
 */
export default function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const waHref = `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`;

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    if (navigator.share) await navigator.share({ title, url }).catch(() => {});
    else await copy();
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild className="bg-[#25D366] text-white hover:bg-[#1da851]">
        <a href={waHref} target="_blank" rel="noopener noreferrer">
          <FaWhatsapp className="mr-2 h-4 w-4" />
          Bagikan ke WhatsApp
        </a>
      </Button>

      <Button variant="outline" onClick={copy}>
        {copied ? <Check className="mr-2 h-4 w-4" /> : <Link2 className="mr-2 h-4 w-4" />}
        {copied ? 'Tautan disalin' : 'Salin tautan'}
      </Button>

      <Button variant="ghost" size="icon" onClick={nativeShare} aria-label="Bagikan">
        <Share2 className="h-4 w-4" />
      </Button>
    </div>
  );
}
