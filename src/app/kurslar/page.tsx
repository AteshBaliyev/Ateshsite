import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap, Send, Sparkles } from 'lucide-react';
import { COURSES, COURSES_TELEGRAM_CHANNEL_URL } from '@/data/courses';
import { SITE_CONFIG } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import CourseMediaFrame from '@/components/CourseMediaFrame';

export const metadata: Metadata = {
  title: {
    absolute: 'AI və Süni İntellekt Kursları | Atəş Balıyev',
  },
  description:
    'Atəş Balıyev (Atesh Studio) tərəfindən hazırlanmış praktiki AI öyrənmək və kodsuz süni intellektlə biznes saytları qurma kursları kataloqu.',
  keywords: [
    'AI və Süni İntellekt Kursları',
    'AI öyrənmək kursu',
    'süni intellekt kursu Azərbaycan',
    'Atəş Balıyev kurslar',
    'kodsuz sayt yaratmaq',
  ],
  alternates: {
    canonical: `${SITE_CONFIG.url}/kurslar`,
    languages: {
      az: `${SITE_CONFIG.url}/kurslar`,
      'x-default': `${SITE_CONFIG.url}/kurslar`,
    },
  },
  openGraph: {
    title: 'AI və Süni İntellekt Kursları | Atəş Balıyev',
    description:
      '0 kod biliyi ilə süni intellektlə peşəkar saytlar yaradıb gəlir əldə etmək üçün praktiki kurslar.',
    url: `${SITE_CONFIG.url}/kurslar`,
    type: 'website',
    locale: 'az_AZ',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI və Süni İntellekt Kursları | Atəş Balıyev',
    description: 'Azərbaycan dilində praktiki süni intellekt və 0 kod veb kursları.',
  },
};

export default function CoursesCatalogPage() {
  const catalogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Süni İntellekt (AI) Kursları',
    url: `${SITE_CONFIG.url}/kurslar`,
    inLanguage: 'az',
    publisher: {
      '@type': 'Person',
      name: 'Atəş Balıyev (Atesh Baliyev)',
      url: SITE_CONFIG.url,
    },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: COURSES.map((course, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_CONFIG.url}/kurslar/${course.slug}`,
        name: course.title,
      })),
    },
  };

  return (
    <>
      <JsonLd data={catalogJsonLd} />

      <section className="py-12 sm:py-20 relative bg-[#0B0B0E] min-h-[75vh] overflow-hidden">
        <div className="ambient-glow w-96 h-96 -top-10 -left-24 bg-[#FFB800]/20" />
        <div className="ambient-glow w-[420px] h-[420px] bottom-0 right-[-100px] bg-amber-500/15" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              prefetch={true}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#FFB800] hover:text-amber-300 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Əsas Səhifəyə Qayıt</span>
            </Link>
            <span className="text-xs text-slate-500 font-mono">/kurslar</span>
          </nav>

          {/* Header */}
          <header className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFB800]/10 border border-[#FFB800]/35 text-[#FFB800] text-xs font-bold uppercase tracking-wider">
              <GraduationCap className="w-4 h-4" />
              <span>Atesh Studio Akademiya • Praktiki Tədris</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
              Süni İntellekt (AI) Kursları
            </h1>

            <p className="text-sm sm:text-lg text-slate-300 leading-relaxed">
              Kodlaşdırma baryeri olmadan, sıfırdan real biznes nəticəsi verən{' '}
              <strong className="text-amber-300 font-semibold">AI öyrənmək kursu</strong> və
              sistem quruculuğu proqramları.
            </p>
          </header>

          {/* Responsive Catalog Grid (Scalable for future 2nd, 3rd courses) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {COURSES.map((course) => {
              const firstImg = course.images[0];
              const courseUrl = `/kurslar/${course.slug}`;

              return (
                <article
                  key={course.id}
                  className="card-luxury overflow-hidden flex flex-col justify-between border-[#FFB800]/35 bg-[#0f1119]/90 group"
                >
                  <div>
                    <Link
                      href={courseUrl}
                      prefetch={true}
                      className="relative aspect-square sm:aspect-[16/11] w-full bg-[#090b10] overflow-hidden block"
                    >
                      <CourseMediaFrame
                        src={firstImg?.src || ''}
                        alt={firstImg?.alt || course.title}
                        captionTitle={firstImg?.captionTitle}
                        badge={course.discountBadge}
                        index={0}
                        total={course.images.length}
                        priority
                        sizes="(max-width: 1024px) 100vw, 600px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2">
                        <span className="px-3 py-1 rounded-full text-xs font-black bg-gradient-to-r from-red-600 to-amber-500 text-white shadow-lg">
                          {course.discountBadge}
                        </span>
                      </div>
                      <div className="absolute bottom-3 right-3 z-20">
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#0B0B0E]/90 border border-[#FFB800]/35 text-amber-200 backdrop-blur-md">
                          🔥 {course.studentCount}
                        </span>
                      </div>
                    </Link>

                    <div className="p-6 sm:p-7 space-y-4">
                      <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#FFB800]">
                        {course.badge}
                      </span>

                      <h2 className="text-xl sm:text-2xl font-black text-white leading-snug group-hover:text-[#FFB800] transition">
                        <Link href={courseUrl} prefetch={true}>
                          {course.title}
                        </Link>
                      </h2>

                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {course.heroSummary}
                      </p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {course.highlights.map((hl) => (
                          <span
                            key={hl}
                            className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-lg bg-[#090b12] border border-[#FFB800]/20 text-slate-200 font-semibold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#FFB800]" />
                            <span>{hl}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl font-black text-[#FFB800]">
                        {course.priceAzn} AZN
                      </span>
                      <span className="text-base text-slate-400 line-through font-semibold">
                        {course.originalPriceAzn} AZN
                      </span>
                    </div>

                    <Link
                      href={courseUrl}
                      prefetch={true}
                      className="gold-button inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs sm:text-sm font-extrabold w-full sm:w-auto"
                    >
                      <span>Kursa Bax</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              );
            })}

            {/* Subtle Upcoming Course Card so Catalog feels active & complete */}
            <aside className="rounded-2xl border border-dashed border-slate-700/80 bg-[#0d0e15]/60 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between opacity-90">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-amber-300 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-[#FFB800]" />
                    <span>Tezliklə</span>
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">2027 • Növbəti Proqramlar</span>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-slate-200 leading-snug">
                  Yeni AI və Avtomatlaşdırma Kursları Hazırlanır
                </h2>

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  n8n AI Agentləri, Telegram Mini App inkişafı və biznes proseslərinin tam avtomatlaşdırılması üzrə növbəti praktiki təlim proqramları hazırlanır. İlk xəbərdar olmaq və start endirimlərini qaçırmamaq üçün Telegram icmamıza qoşulun.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  <div className="p-3 rounded-xl bg-[#090a10] border border-slate-800/80 text-xs text-slate-400">
                    🤖 n8n &amp; AI Agent Sistemləri
                  </div>
                  <div className="p-3 rounded-xl bg-[#090a10] border border-slate-800/80 text-xs text-slate-400">
                    📱 Telegram Mini App &amp; Monetizasiya
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-800/80">
                <a
                  href={COURSES_TELEGRAM_CHANNEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-500/15 border border-sky-500/35 text-sky-300 hover:bg-sky-500 hover:text-white text-xs sm:text-sm font-bold transition w-full sm:w-auto"
                >
                  <Send className="w-4 h-4" />
                  <span>Xəbərdar olmaq üçün Telegram kanalımıza qoşul</span>
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
