'use client';

import { useState } from 'react';
import { Share2, Link2, Check } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/seo';
import { useLanguage } from '@/context/LanguageContext';

interface PostShareButtonProps {
  slug: string;
  title: string;
  compact?: boolean;
}

export default function PostShareButton({
  slug,
  title,
  compact = false,
}: PostShareButtonProps) {
  const { locale } = useLanguage();
  const [copied, setCopied] = useState(false);

  const articleUrl = `${SITE_CONFIG.url}/bloq/${slug}`;

  const copyLabel =
    locale === 'en' ? 'Copy Link' : locale === 'ru' ? 'Копировать' : 'Linki Kopyala';
  const copiedLabel =
    locale === 'en' ? 'Copied' : locale === 'ru' ? 'Скопировано' : 'Kopyalandı';
  const shareLabel =
    locale === 'en' ? 'Share' : locale === 'ru' ? 'Поделиться' : 'Paylaş';

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const handleNativeShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title,
          url: articleUrl,
        });
        return;
      } catch {
        // User dismissed share sheet or share unavailable -> fallback to copy
      }
    }

    await handleCopy(e);
  };

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={handleNativeShare}
        aria-label={shareLabel}
        title={articleUrl}
        className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#121628] text-slate-300 hover:border-amber-400/50 hover:text-amber-300 font-semibold transition active:scale-95 ${
          compact ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        }`}
      >
        <Share2 className={compact ? 'w-3.5 h-3.5 text-amber-400' : 'w-3.5 h-3.5 text-amber-400'} />
        {!compact && <span>{shareLabel}</span>}
      </button>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={copyLabel}
        title={`${copyLabel}: ${articleUrl}`}
        className={`inline-flex items-center gap-1 rounded-xl border font-semibold transition active:scale-95 ${
          compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs'
        } ${
          copied
            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
            : 'bg-[#121628] border-slate-700/80 text-slate-300 hover:border-amber-400/50 hover:text-amber-300'
        }`}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <Link2 className="w-3.5 h-3.5 text-slate-400" />
        )}
        {!compact && <span>{copied ? copiedLabel : copyLabel}</span>}
      </button>
    </div>
  );
}
