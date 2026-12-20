import Link from 'next/link';
import { ArrowRight, GraduationCap, Sparkles } from 'lucide-react';
import { COURSES } from '@/data/courses';

interface CoursePromoBannerProps {
  courseSlug?: string;
}

export default function CoursePromoBanner({
  courseSlug = 'ai-oyrenmek-suni-intellekt-sayt-kursu',
}: CoursePromoBannerProps) {
  const course =
    COURSES.find((c) => c.slug === courseSlug) || COURSES[0];

  if (!course) return null;

  const courseHref = `/kurslar/${course.slug}`;

  return (
    <aside
      aria-label={course.promoHeadline}
      className="mt-10 p-5 sm:p-7 rounded-2xl bg-gradient-to-br from-[#14110a] via-[#0B0B0E] to-[#0f121e] border border-[#FFB800]/40 shadow-[0_8px_36px_rgba(255,184,0,0.12)] relative overflow-hidden"
    >
      <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#FFB800]/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2.5 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/40 text-[#FFB800] text-[10px] sm:text-xs font-extrabold uppercase tracking-wider">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{course.discountBadge}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-200/90 font-semibold">
              <Sparkles className="w-3 h-3 text-[#FFB800]" />
              <span>{course.highlights.join(' • ')}</span>
            </span>
          </div>

          <h3 className="text-lg sm:text-2xl font-black text-white leading-snug">
            {course.promoHeadline}
          </h3>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
            {course.promoDescription}
          </p>
        </div>

        <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-amber-500/20 shrink-0">
          <div className="flex items-baseline gap-2.5">
            <span className="text-sm text-slate-400 line-through font-semibold">
              {course.originalPriceAzn} AZN
            </span>
            <span className="text-2xl sm:text-3xl font-black text-[#FFB800]">
              {course.priceAzn} AZN
            </span>
          </div>

          <Link
            href={courseHref}
            prefetch={true}
            className="gold-button inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap"
          >
            <span>Kursa Bax</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
