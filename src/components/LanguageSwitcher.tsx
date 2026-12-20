'use client';

import { useEffect, useRef, useState } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { LOCALE_OPTIONS, LOCALE_OPTION_MAP } from '@/lib/i18n/config';

interface LanguageSwitcherProps {
  className?: string;
  size?: 'sm' | 'md';
  dropUp?: boolean;
}

export default function LanguageSwitcher({
  className = '',
  size = 'md',
  dropUp = false,
}: LanguageSwitcherProps) {
  const { locale, setLocale } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const active = LOCALE_OPTION_MAP[locale] || LOCALE_OPTIONS[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const pad = size === 'sm' ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs';

  return (
    <div ref={containerRef} className={`relative inline-block notranslate ${className}`} translate="no">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Dil: ${active.nativeName}`}
        className={`inline-flex items-center gap-1.5 rounded-xl bg-[#0b0d18] border border-amber-500/30 hover:border-amber-400 text-slate-100 font-bold shadow-inner transition ${pad}`}
      >
        <Globe className="hidden md:block w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span aria-hidden="true" className="text-xs leading-none">
          {active.flag}
        </span>
        <span>{active.shortLabel}</span>
        <ChevronDown
          className={`w-3 h-3 text-amber-400/80 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Language selection"
          className={`absolute ${
            dropUp ? 'bottom-full mb-2 left-0' : 'top-full mt-2 right-0'
          } w-60 sm:w-64 p-1.5 rounded-2xl bg-[#0b0d18]/98 border border-amber-500/35 shadow-[0_14px_40px_rgba(0,0,0,0.75)] backdrop-blur-xl z-[70]`}
        >
          <div className="grid grid-cols-2 gap-1">
            {LOCALE_OPTIONS.map((opt) => {
              const isSelected = locale === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    setLocale(opt.id);
                    setOpen(false);
                  }}
                  className={`flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl text-left text-xs transition ${
                    isSelected
                      ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-black font-bold shadow'
                      : 'text-slate-200 hover:bg-amber-500/15 hover:text-amber-300 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span aria-hidden="true" className="text-sm leading-none shrink-0">
                      {opt.flag}
                    </span>
                    <span className="truncate">{opt.nativeName}</span>
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
