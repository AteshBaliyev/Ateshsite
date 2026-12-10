import Link from 'next/link';
import { StudioApp } from '@/data/studioApps';
import type { Locale } from '@/lib/i18n/config';
import { translations } from '@/lib/translations';
import { PAGE_DETAIL_LABELS, localizeRoute } from '@/lib/i18n/page-labels';
import { SITE_CONFIG } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Gamepad2,
  Layers,
  Send,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';

interface StudioAppDetailViewProps {
  app: StudioApp;
  otherApps: StudioApp[];
  locale: Locale;
}

export default function StudioAppDetailView({
  app,
  otherApps,
  locale,
}: StudioAppDetailViewProps) {
  const t = translations[locale] || translations.en;
  const labels = PAGE_DETAIL_LABELS[locale] || PAGE_DETAIL_LABELS.en;
  const studioUrl = localizeRoute(locale, '/atesh-studio');
  const contactUrl = localizeRoute(locale, '/elaqe');
  const tagline = app.tagline[locale] || app.tagline.en;
  const overview = app.overview[locale] || app.overview.en;
  const category = app.category[locale] || app.category.en;
  const status = app.status[locale] || app.status.en;
  const features = app.features[locale] || app.features.en;
  const compliance = app.complianceBadge
    ? app.complianceBadge[locale] || app.complianceBadge.en
    : t.studio.playStoreStatus;
  const canonicalUrl = `${SITE_CONFIG.url}${localizeRoute(locale, `/atesh-studio/${app.id}`)}`;

  const appJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.name,
    applicationCategory: category,
    operatingSystem: 'Android, Web, iOS (Telegram Mini App)',
    description: overview,
    url: canonicalUrl,
    author: {
      '@type': 'Person',
      name: 'Atəş Balıyev (Atesh Baliyev)',
      url: SITE_CONFIG.url,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Atesh Studio',
      url: `${SITE_CONFIG.url}/atesh-studio`,
    },
  };

  return (
    <>
      <JsonLd data={appJsonLd} />

      <article className="py-12 sm:py-18 relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={studioUrl}
              prefetch={true}
              className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 hover:text-amber-300 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{labels.backToStudio}</span>
            </Link>
            <span className="text-xs text-slate-500 font-mono">
              /atesh-studio/{app.id}
            </span>
          </nav>

          {/* Header Card */}
          <header className="card-luxury p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-yellow-500/10 border border-amber-500/35 flex items-center justify-center text-amber-400 shadow-lg shrink-0">
                  {app.iconType === 'game' || app.iconType === 'arcade' ? (
                    <Gamepad2 className="w-8 h-8" />
                  ) : app.iconType === 'ecommerce' ? (
                    <ShoppingBag className="w-8 h-8" />
                  ) : app.iconType === 'social' ? (
                    <Send className="w-8 h-8 text-sky-400" />
                  ) : (
                    <Smartphone className="w-8 h-8" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block mb-1">
                    Atesh Studio • {category}
                  </span>
                  <h1 className="text-3xl sm:text-5xl font-black text-white">{app.name}</h1>
                </div>
              </div>

              <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${app.statusBadgeColor}`}>
                {status}
              </span>
            </div>

            <p className="text-lg sm:text-xl text-amber-200/95 font-medium leading-relaxed">
              {tagline}
            </p>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {overview}
            </p>

            {app.highlights.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {app.highlights.map((item) => (
                  <div
                    key={item.label}
                    className="p-3.5 rounded-xl bg-[#090b14] border border-amber-500/15"
                  >
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      {item.label}
                    </span>
                    <span className="text-sm font-bold text-white mt-0.5 block">{item.value}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {app.liveUrl && (
                <a
                  href={app.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-button inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold"
                >
                  <span>{app.liveLabel ? app.liveLabel[locale] || app.liveLabel.en : t.studio.liveWeb}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
              <Link
                href={contactUrl}
                prefetch={true}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#101423] border border-amber-500/30 text-xs sm:text-sm font-bold text-amber-300 hover:bg-amber-500/15 transition"
              >
                <span>{t.nav.contact}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </header>

          {/* Features & Tech Stack */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card-luxury p-6 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-400" />
                <span>{labels.studioMetricsTitle}</span>
              </h2>
              <ul className="space-y-3">
                {features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card-luxury p-6 space-y-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>{labels.studioArchitectureTitle}</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {app.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs px-3 py-1.5 rounded-lg bg-[#090b14] border border-amber-500/20 text-slate-200 font-mono"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <div className="pt-3 border-t border-slate-800 space-y-2 text-xs text-slate-400">
                <p className="flex items-center gap-2 text-emerald-300 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{compliance}</span>
                </p>
                <div className="flex flex-wrap gap-4 pt-1">
                  <Link href="/privacy" className="text-amber-300 hover:underline">
                    {t.studio.viewPrivacyPolicy} →
                  </Link>
                  <Link href="/data-deletion" className="text-slate-300 hover:underline">
                    {t.studio.dataDeletionSla} →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Other Atesh Studio Apps */}
          {otherApps.length > 0 && (
            <section className="pt-6 border-t border-slate-800">
              <h3 className="text-lg font-bold text-white mb-4">{t.studio.appsTitle}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {otherApps.map((other) => (
                  <Link
                    key={other.id}
                    href={localizeRoute(locale, `/atesh-studio/${other.id}`)}
                    prefetch={true}
                    className="card-luxury p-4 hover:border-amber-400/50 transition space-y-1.5"
                  >
                    <h4 className="font-bold text-white text-sm">{other.name}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2">
                      {other.tagline[locale] || other.tagline.en}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
