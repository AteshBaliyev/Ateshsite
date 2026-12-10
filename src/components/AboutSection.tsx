'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  UserCheck,
  ShieldCheck,
  Target,
  Award,
  Lock,
  Smartphone,
  Code2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { YouTubeIcon } from '@/components/Icons';
import { useLanguage } from '@/context/LanguageContext';
import { PAGE_DETAIL_LABELS, localizeRoute } from '@/lib/i18n/page-labels';

interface AboutSectionProps {
  isStandalonePage?: boolean;
}

export default function AboutSection({ isStandalonePage = false }: AboutSectionProps) {
  const { t, locale, isAzAudience } = useLanguage();
  const labels = PAGE_DETAIL_LABELS[locale] || PAGE_DETAIL_LABELS.en;
  const aboutPageHref = localizeRoute(locale, '/haqqimda');
  const homeHref = localizeRoute(locale, '/');

  return (
    <section
      id="haqqimda"
      aria-label="About Me Section"
      className="py-16 sm:py-20 relative bg-[#090b12] border-t border-b border-amber-500/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isStandalonePage && (
          <nav aria-label="Breadcrumb" className="mb-8">
            <Link
              href={homeHref}
              prefetch={true}
              className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{labels.backToHome}</span>
            </Link>
          </nav>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Visual Identity & Highlights */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-md">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-tr from-amber-500/35 via-yellow-400/25 to-amber-600/35 blur-lg" />

              <div className="relative rounded-3xl bg-[#0d0f1a] border border-amber-500/30 p-6 sm:p-7 shadow-2xl overflow-hidden">
                <div className="flex items-center gap-4 sm:gap-5 mb-5 pb-5 border-b border-slate-800/80">
                  <div className="relative w-20 h-28 sm:w-24 sm:h-32 rounded-xl overflow-hidden border-2 border-amber-500/40 shadow-[0_4px_20px_rgba(212,175,55,0.3)] shrink-0 bg-[#07080d] group">
                    <Image
                      src="/images/atesh-baliyev.png"
                      alt="Atəş Balıyev - AI Developer and Atesh Studio Founder"
                      fill
                      priority
                      sizes="110px"
                      className="object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div>
                    <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-bold mb-1.5">
                      {t.about.officialProfile}
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-wide">
                      Atəş Balıyev
                    </h3>
                    <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider mt-0.5">
                      Atesh Studio • AI Systems
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{t.about.location}</p>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <Smartphone className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-200">Atesh Studio Founder</strong>
                      <p className="text-xs text-slate-400">
                        Trendim.store, Bondify, GlowSnake.io, TələbəX.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-200">SAF 2025 Gold Medalist</strong>
                      <p className="text-xs text-slate-400">{t.about.robotics}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Target className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-200">TransportTech 1st Place</strong>
                      <p className="text-xs text-slate-400">
                        AgTech 4444 AZN grand prize &amp; ADAU mentor.
                      </p>
                    </div>
                  </div>

                  {isStandalonePage && (
                    <>
                      <div className="flex items-start gap-3">
                        <UserCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-slate-200">ADAU IT &amp; Shamkir Lyceum</strong>
                          <p className="text-xs text-slate-400">{t.about.highSchool}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-slate-200">Prime Media Group</strong>
                          <p className="text-xs text-slate-400">{t.about.mediaGroup}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <strong className="text-slate-200">Application Security (AppSec)</strong>
                          <p className="text-xs text-slate-400">{t.about.appSec}</p>
                        </div>
                      </div>

                      {isAzAudience && (
                        <div className="flex items-start gap-3">
                          <YouTubeIcon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-slate-200">Official YouTube (@thebaliyev)</strong>
                            <p className="text-xs text-slate-400">
                              The Systemic Mind &amp; AzMoney media network.
                            </p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Overview or Full Standalone Biography */}
          <article className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              {t.about.badge}
            </div>

            {isStandalonePage ? (
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white leading-tight">
                {t.about.title}
              </h1>
            ) : (
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                {t.about.title}
              </h2>
            )}

            <p className="text-slate-300 leading-relaxed text-base sm:text-lg">
              {t.about.bioIntro}
            </p>

            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              {isStandalonePage ? t.about.bioVibe : labels.overviewHintAbout}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-xl bg-[#0d0f1b] border border-amber-500/15">
                <div className="flex items-center gap-2 text-amber-400 font-semibold mb-1">
                  <Smartphone className="w-4 h-4" />
                  <h4>{t.about.cardStudioTitle}</h4>
                </div>
                <p className="text-xs text-slate-400">{t.about.cardStudioDesc}</p>
              </div>

              <div className="p-4 rounded-xl bg-[#0d0f1b] border border-amber-500/15">
                <div className="flex items-center gap-2 text-amber-400 font-semibold mb-1">
                  <Code2 className="w-4 h-4" />
                  <h4>{t.about.cardHackathonTitle}</h4>
                </div>
                <p className="text-xs text-slate-400">{t.about.cardHackathonDesc}</p>
              </div>
            </div>

            {!isStandalonePage ? (
              <div className="pt-2">
                <Link
                  href={aboutPageHref}
                  prefetch={true}
                  className="inline-flex items-center gap-2.5 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold bg-[#121626] text-amber-300 border border-amber-500/35 hover:bg-amber-500 hover:text-black hover:border-amber-400 transition shadow-lg"
                >
                  <span>{labels.fullBioPageBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="p-6 sm:p-7 rounded-2xl bg-gradient-to-b from-[#0e111d] to-[#0a0c16] border border-amber-500/30 space-y-6 text-sm text-slate-300 shadow-2xl">
                <div>
                  <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>{t.about.fullBioTitle}</span>
                  </h2>
                  <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">
                    {t.about.bioIntro}
                  </p>
                </div>

                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-sm font-bold text-amber-400 mb-2">{t.about.eduTitle}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {t.about.eduText}
                  </p>
                </div>

                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-sm font-bold text-amber-400 mb-2">{t.about.venturesTitle}</h3>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                    {t.about.venturesList.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400 font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-sm font-bold text-amber-400 mb-2">{t.about.appSecTitle}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {t.about.appSecText}
                  </p>
                </div>
              </div>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
