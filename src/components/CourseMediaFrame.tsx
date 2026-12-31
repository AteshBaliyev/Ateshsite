'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Sparkles, PlayCircle, Layers, Terminal, Rocket, Award } from 'lucide-react';

interface CourseMediaFrameProps {
  src: string;
  alt: string;
  captionTitle?: string;
  badge?: string;
  index?: number;
  total?: number;
  priority?: boolean;
  sizes?: string;
  className?: string;
  compactFallback?: boolean;
}

const FALLBACK_ICONS = [PlayCircle, Sparkles, Terminal, Rocket, Layers, Award];

export default function CourseMediaFrame({
  src,
  alt,
  captionTitle,
  badge,
  index = 0,
  total,
  priority = false,
  sizes = '(max-width: 768px) 100vw, 560px',
  className = 'object-cover',
  compactFallback = false,
}: CourseMediaFrameProps) {
  const [failed, setFailed] = useState(false);
  const Icon = FALLBACK_ICONS[index % FALLBACK_ICONS.length];

  if (failed || !src) {
    return (
      <div className="relative w-full h-full bg-gradient-to-br from-[#0e1019] via-[#0B0B0E] to-[#171308] flex flex-col items-center justify-center p-4 sm:p-6 text-center overflow-hidden select-none">
        {/* Subtle gold grid glow */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255, 184, 0, 0.28) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-2.5 max-w-xs">
          <div
            className={`${
              compactFallback ? 'w-8 h-8' : 'w-14 h-14'
            } rounded-2xl bg-[#FFB800]/15 border border-[#FFB800]/40 flex items-center justify-center text-[#FFB800] shadow-[0_0_24px_rgba(255,184,0,0.22)]`}
          >
            <Icon className={compactFallback ? 'w-4 h-4' : 'w-7 h-7'} />
          </div>

          {!compactFallback && (
            <>
              {badge && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#FFB800] text-black">
                  {badge}
                </span>
              )}
              <p className="text-sm sm:text-base font-extrabold text-white leading-snug">
                {captionTitle || alt}
              </p>
              <span className="text-[11px] text-amber-300/80 font-mono">
                {total ? `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}` : 'Atesh Studio Academy'}
              </span>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      title={captionTitle || alt}
      fill
      priority={priority}
      fetchPriority={priority ? 'high' : undefined}
      sizes={sizes}
      onError={() => setFailed(true)}
      className={className}
      unoptimized
    />
  );
}
