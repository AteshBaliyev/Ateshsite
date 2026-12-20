import Link from 'next/link';
import { ArrowRight, CheckCircle2, GraduationCap, Sparkles } from 'lucide-react';
import { COURSES } from '@/data/courses';
import CourseMediaFrame from '@/components/CourseMediaFrame';

export default function CoursesHomeSection() {
  const mainCourse = COURSES[0];
  if (!mainCourse) return null;

  const firstImage = mainCourse.images[0];
  const detailHref = `/kurslar/${mainCourse.slug}`;

  return (
    <section
      id="kurslar"
      aria-label="Tədris və Süni İntellekt Kursları"
      className="py-14 sm:py-20 relative bg-[#0B0B0E] border-t border-[#FFB800]/15 overflow-hidden"
    >
      <div className="ambient-glow w-96 h-96 -top-16 right-[-80px] bg-[#FFB800]/20" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFB800]/10 border border-[#FFB800]/35 text-[#FFB800] text-xs font-bold uppercase tracking-wider mb-3">
              <GraduationCap className="w-4 h-4" />
              <span>Atesh Studio Akademiya</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Süni İntellekt və <span className="gold-gradient-text">Vibe Coding Kursu</span>
            </h2>
          </div>

          <Link
            href="/kurslar"
            prefetch={true}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFB800]/15 border border-[#FFB800]/35 text-xs font-bold text-[#FFB800] hover:bg-[#FFB800] hover:text-black transition self-start md:self-auto shrink-0"
          >
            <span>Bütün Kurslara Bax</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Featured Course Card */}
        <div className="card-luxury p-5 sm:p-7 lg:p-8 border-2 border-[#FFB800]/55 bg-gradient-to-br from-[#131109] via-[#0e1017] to-[#0B0B0E] shadow-[0_0_45px_rgba(255,184,0,0.16)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Square Cover Image */}
            <Link
              href={detailHref}
              prefetch={true}
              className="lg:col-span-5 relative aspect-square w-full max-w-md mx-auto rounded-2xl overflow-hidden border border-[#FFB800]/30 bg-[#090b10] shadow-[0_0_30px_rgba(255,184,0,0.12)] group block"
            >
              <CourseMediaFrame
                src={firstImage?.src || ''}
                alt={firstImage?.alt || mainCourse.title}
                captionTitle={firstImage?.captionTitle}
                badge={mainCourse.discountBadge}
                index={0}
                total={mainCourse.images.length}
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-gradient-to-r from-red-600 to-amber-500 text-white text-xs font-black shadow-lg">
                {mainCourse.discountBadge}
              </span>
            </Link>

            {/* Info & Conversion Column */}
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-3 py-1 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/35 text-[#FFB800] font-bold">
                  {mainCourse.badge}
                </span>
                <span className="inline-flex items-center gap-1 text-amber-200 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#FFB800]" />
                  {mainCourse.studentCount}
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight">
                <Link href={detailHref} prefetch={true} className="hover:text-[#FFB800] transition">
                  {mainCourse.title}
                </Link>
              </h3>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {mainCourse.heroSummary}
              </p>

              {/* 3 Concise Advantages */}
              <div className="flex flex-wrap gap-2.5">
                {mainCourse.highlights.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#090b12] border border-[#FFB800]/25 text-xs sm:text-sm font-bold text-slate-100"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#FFB800] shrink-0" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>

              {/* Price & Actions */}
              <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl sm:text-4xl font-black text-[#FFB800]">
                    {mainCourse.priceAzn} AZN
                  </span>
                  <span className="text-lg text-slate-400 line-through font-semibold">
                    {mainCourse.originalPriceAzn} AZN
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-red-500/15 border border-red-500/35 text-red-300 text-xs font-extrabold">
                    -{mainCourse.discountPercent}%
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={detailHref}
                    prefetch={true}
                    className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-[#FFB800] hover:bg-amber-400 text-black text-sm sm:text-base font-black shadow-[0_6px_26px_rgba(255,184,0,0.4)] hover:-translate-y-0.5 transition-all w-full sm:w-auto"
                  >
                    <span>Kursa Bax</span>
                    <ArrowRight className="w-4 h-4 text-black" />
                  </Link>
                  <Link
                    href="/kurslar"
                    prefetch={true}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl bg-[#0f1322] border border-slate-700 hover:border-[#FFB800]/50 text-xs sm:text-sm font-bold text-slate-200 hover:text-white transition w-full sm:w-auto"
                  >
                    <span>Bütün Kurslara Bax</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
