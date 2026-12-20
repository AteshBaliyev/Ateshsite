'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, MessageSquare, Send, Newspaper, GraduationCap } from 'lucide-react';
import { InstagramIcon } from '@/components/Icons';
import { useLanguage } from '@/context/LanguageContext';
import { localizeRoute } from '@/lib/i18n/page-labels';
import LanguageSwitcher from '@/components/LanguageSwitcher';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, locale, isAzAudience } = useLanguage();
  const pathname = usePathname();
  const cleanPath = (pathname || '/').replace(/^\/(?:en|az|zh|ru|tr|es|hi|ar|fr|de)(?=\/|$)/, '') || '/';
  const isBlogActive = cleanPath === '/bloq' || cleanPath.startsWith('/bloq/');
  const isCoursesActive = cleanPath === '/kurslar' || cleanPath.startsWith('/kurslar/');
  const isStudioActive = cleanPath === '/atesh-studio' || cleanPath.startsWith('/atesh-studio/');
  const isAboutActive = cleanPath === '/haqqimda';
  const isProjectsActive = cleanPath === '/layiheler' || cleanPath.startsWith('/layiheler/') || cleanPath.startsWith('/projects/');
  const isVideosActive = cleanPath === '/videolar';
  const isContactActive = cleanPath === '/elaqe';

  const homeHref = localizeRoute(locale, '/');
  const studioHref = localizeRoute(locale, '/atesh-studio');
  const aboutHref = localizeRoute(locale, '/haqqimda');
  const projectsHref = localizeRoute(locale, '/layiheler');
  const videosHref = '/videolar';
  const blogHref = localizeRoute(locale, '/bloq');
  const contactHref = localizeRoute(locale, '/elaqe');

  return (
    <header className="sticky top-0 z-50 w-full border-b border-amber-500/15 bg-[#07080c]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2">
          {/* Logo & Identity */}
          <Link href={homeHref} prefetch={true} className="flex items-center gap-2.5 sm:space-x-3 group min-w-0">
            <div className="relative w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 p-[1.5px] shadow-[0_0_18px_rgba(212,175,55,0.35)] transition group-hover:shadow-[0_0_24px_rgba(212,175,55,0.55)] shrink-0">
              <div className="w-full h-full bg-[#07080d] rounded-[10px] overflow-hidden flex items-center justify-center p-1">
                <Image
                  src="/images/logo.png"
                  alt="Atesh Studio Official Logo"
                  width={44}
                  height={44}
                  priority
                  className="w-full h-full object-contain transition group-hover:scale-105"
                />
              </div>
            </div>
            <div className="min-w-0 notranslate" translate="no">
              <div className="font-bold text-sm sm:text-lg text-slate-100 tracking-wide truncate">
                Atəş Balıyev
              </div>
              <p className="hidden sm:block text-[11px] sm:text-xs text-amber-400/90 font-medium truncate">
                {t.nav.tagline}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5 text-sm font-medium text-slate-300">
            <Link
              href={homeHref}
              prefetch={true}
              className="px-3 py-2 rounded-lg hover:text-amber-400 hover:bg-amber-500/10 transition"
            >
              {t.nav.home}
            </Link>
            <Link
              href={studioHref}
              prefetch={true}
              className={`px-3 py-2 rounded-lg transition font-semibold ${
                isStudioActive
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'text-amber-300 hover:text-amber-200 hover:bg-amber-500/15'
              }`}
            >
              {t.nav.studio}
            </Link>
            <Link
              href={aboutHref}
              prefetch={true}
              className={`px-3 py-2 rounded-lg transition ${
                isAboutActive
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'hover:text-amber-400 hover:bg-amber-500/10'
              }`}
            >
              {t.nav.about}
            </Link>
            <Link
              href={projectsHref}
              prefetch={true}
              className={`px-3 py-2 rounded-lg transition ${
                isProjectsActive
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'hover:text-amber-400 hover:bg-amber-500/10'
              }`}
            >
              {t.nav.projects}
            </Link>
            {isAzAudience && (
              <Link
                href={videosHref}
                prefetch={true}
                className={`px-3 py-2 rounded-lg transition ${
                  isVideosActive
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'hover:text-amber-400 hover:bg-amber-500/10'
                }`}
              >
                {t.nav.videos}
              </Link>
            )}
            <Link
              href={blogHref}
              prefetch={true}
              className={`px-3 py-2 rounded-lg transition font-semibold flex items-center gap-1.5 ${
                isBlogActive
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'hover:text-amber-400 hover:bg-amber-500/10'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.nav.blog}</span>
            </Link>
            <Link
              href="/kurslar"
              prefetch={true}
              className={`px-3 py-2 rounded-lg transition font-semibold flex items-center gap-1.5 ${
                isCoursesActive
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-[0_0_12px_rgba(255,184,0,0.2)]'
                  : 'text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 border border-amber-500/25'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#FFB800] shrink-0" />
              <span>Kurslar</span>
              <span className="px-1.5 py-0.5 text-[10px] font-extrabold leading-none rounded bg-gradient-to-r from-[#FFB800] to-yellow-400 text-black">
                -56%
              </span>
            </Link>
            <Link
              href={contactHref}
              prefetch={true}
              className={`px-3 py-2 rounded-lg transition ${
                isContactActive
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'hover:text-amber-400 hover:bg-amber-500/10'
              }`}
            >
              {t.nav.contact}
            </Link>
          </nav>

          {/* Desktop Right: Language Switcher + Social Pills */}
          <div className="hidden md:flex items-center space-x-2.5">
            <LanguageSwitcher />

            <a
              href="https://wa.me/994556422545"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Direct"
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 rounded-lg hover:bg-emerald-900/40 hover:border-emerald-400 transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{t.nav.whatsapp}</span>
            </a>
          </div>

          {/* Mobile Right: Direct Visible Blog & Courses Buttons + Language Switcher + Hamburger */}
          <div className="flex md:hidden items-center gap-1 shrink-0">
            <Link
              href={blogHref}
              prefetch={true}
              onClick={() => setMobileMenuOpen(false)}
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold border transition whitespace-nowrap ${
                isBlogActive
                  ? 'bg-amber-500 text-black border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/35 hover:bg-amber-500/25'
              }`}
            >
              <Newspaper className="w-3.5 h-3.5 shrink-0" />
              <span>{t.nav.blog}</span>
            </Link>

            <Link
              href="/kurslar"
              prefetch={true}
              onClick={() => setMobileMenuOpen(false)}
              className={`inline-flex items-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold border transition whitespace-nowrap ${
                isCoursesActive
                  ? 'bg-[#FFB800] text-black border-amber-300 shadow-[0_0_12px_rgba(255,184,0,0.5)]'
                  : 'bg-[#FFB800]/15 text-[#FFB800] border-[#FFB800]/45 hover:bg-[#FFB800]/25'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span>Kurslar</span>
            </Link>

            <LanguageSwitcher size="sm" />

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
              aria-expanded={mobileMenuOpen}
              className="p-1.5 rounded-lg text-slate-300 hover:text-amber-400 hover:bg-amber-500/10 transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-amber-500/20 bg-[#0c0e18]/95 px-4 pt-3 pb-6 space-y-3">
          <nav className="flex flex-col space-y-1 text-base font-medium">
            <Link
              href="/kurslar"
              prefetch={true}
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-xl border font-bold transition flex items-center justify-between mb-1.5 ${
                isCoursesActive
                  ? 'bg-amber-500/25 border-[#FFB800]/60 text-amber-200'
                  : 'bg-gradient-to-r from-[#FFB800]/15 to-amber-500/5 border-[#FFB800]/40 text-[#FFB800] hover:bg-[#FFB800]/20'
              }`}
            >
              <span className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#FFB800] shrink-0" />
                <span>Kurslar</span>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#FFB800] to-yellow-400 text-black text-[10px] font-black tracking-wide">
                -56% ENDİRİM
              </span>
            </Link>
            <Link
              href={homeHref}
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg text-slate-200 hover:bg-amber-500/15 hover:text-amber-400 transition"
            >
              {t.nav.home}
            </Link>
            <Link
              href={blogHref}
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-lg flex items-center gap-2 font-bold transition ${
                isBlogActive
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-amber-300 hover:bg-amber-500/15 hover:text-amber-200'
              }`}
            >
              <Newspaper className="w-4 h-4" />
              <span>{t.nav.blog}</span>
            </Link>
            <Link
              href={studioHref}
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-lg transition ${
                isStudioActive
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-slate-200 hover:bg-amber-500/15 hover:text-amber-400'
              }`}
            >
              {t.nav.studio}
            </Link>
            <Link
              href={aboutHref}
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-lg transition ${
                isAboutActive
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-slate-200 hover:bg-amber-500/15 hover:text-amber-400'
              }`}
            >
              {t.nav.about}
            </Link>
            <Link
              href={projectsHref}
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-lg transition ${
                isProjectsActive
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-slate-200 hover:bg-amber-500/15 hover:text-amber-400'
              }`}
            >
              {t.nav.projects}
            </Link>
            {isAzAudience && (
              <Link
                href={videosHref}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 rounded-lg transition ${
                  isVideosActive
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'text-slate-200 hover:bg-amber-500/15 hover:text-amber-400'
                }`}
              >
                {t.nav.videos}
              </Link>
            )}
            <Link
              href={contactHref}
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2.5 rounded-lg transition ${
                isContactActive
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'text-slate-200 hover:bg-amber-500/15 hover:text-amber-400'
              }`}
            >
              {t.nav.contact}
            </Link>
          </nav>

          <div className="pt-3 border-t border-slate-800 grid grid-cols-3 gap-2">
            <a
              href="https://instagram.com/atesh_baliyev?igsh=MXNseDRyeGNwZzZpNw=="
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-semibold text-pink-400 bg-pink-950/40 border border-pink-500/30 rounded-lg"
            >
              <InstagramIcon className="w-3.5 h-3.5" />
              <span>{t.nav.instagram}</span>
            </a>
            <a
              href="https://wa.me/994556422545"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 rounded-lg"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{t.nav.whatsapp}</span>
            </a>
            <a
              href="https://t.me/Baliyews"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-semibold text-sky-400 bg-sky-950/40 border border-sky-500/30 rounded-lg"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t.nav.telegram}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
