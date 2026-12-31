'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Flame,
  GraduationCap,
  HelpCircle,
  Infinity as InfinityIcon,
  Maximize2,
  MessageSquare,
  Play,
  Send,
  ShieldCheck,
  Star,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  buildCourseWhatsAppUrl,
  trackOrderClick,
  type Course,
} from '@/data/courses';
import { extractYouTubeVideoId } from '@/lib/youtube';
import { trackMetaEvent } from '@/components/MetaPixel';
import CourseMediaFrame from '@/components/CourseMediaFrame';

interface CourseDetailClientProps {
  course: Course;
}

export default function CourseDetailClient({ course }: CourseDetailClientProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedPkgId, setSelectedPkgId] = useState(course.packages[0]?.id || 'standart');
  const [expandedModules, setExpandedModules] = useState<number[]>([0, 1]);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const mainCtaRef = useRef<HTMLDivElement>(null);

  const totalSlides = course.images.length;
  const currentImage = course.images[activeSlide] || course.images[0];
  const selectedPkg =
    course.packages.find((p) => p.id === selectedPkgId) || course.packages[0];
  const demoVideoId = extractYouTubeVideoId(course.demoVideoUrl);

  const goPrevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % totalSlides);
  };

  useEffect(() => {
    trackMetaEvent('ViewContent', {
      content_name: course.title,
      content_ids: [course.id],
      content_type: 'product',
      value: course.priceAzn,
      currency: 'AZN',
    });
  }, [course.id, course.title, course.priceAzn]);

  // Quietly warm only the adjacent WebP slide after mount so swiping feels instant without hurting initial LCP
  useEffect(() => {
    if (typeof window === 'undefined' || totalSlides < 2) return;
    const preload = (idx: number) => {
      const target = course.images[idx];
      if (!target?.src) return;
      const img = new window.Image();
      img.decoding = 'async';
      img.src = target.src;
    };
    const timer = window.setTimeout(() => {
      preload((activeSlide + 1) % totalSlides);
      if (activeSlide > 0) preload(activeSlide - 1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [activeSlide, totalSlides, course.images]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
      if (e.key === 'ArrowRight') setActiveSlide((prev) => (prev + 1) % totalSlides);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxOpen, totalSlides]);

  useEffect(() => {
    let rafId = 0;
    const updateSticky = () => {
      rafId = 0;
      if (mainCtaRef.current) {
        const rect = mainCtaRef.current.getBoundingClientRect();
        setShowStickyBar((prev) => {
          const next = rect.bottom < 0;
          return prev === next ? prev : next;
        });
      } else {
        setShowStickyBar((prev) => {
          const next = window.scrollY > 420;
          return prev === next ? prev : next;
        });
      }
    };
    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateSticky);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    updateSticky();
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const toggleModule = (idx: number) => {
    setExpandedModules((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const whatsappUrl = buildCourseWhatsAppUrl(
    course.title,
    selectedPkg.name,
    selectedPkg.priceAzn
  );

  const handleOrderClick = () => {
    trackOrderClick(selectedPkg.name, selectedPkg.priceAzn);
  };

  const demoAskUrl = `https://wa.me/${buildCourseWhatsAppUrl(course.title, 'Demo istəyi', selectedPkg.priceAzn).split('wa.me/')[1]?.split('?')[0]}?text=${encodeURIComponent(
    `Salam Atəş, "${course.title}" kursunun içi barədə qısa demo görmək istəyirəm.`
  )}`;

  const savedPercent = Math.round(
    ((selectedPkg.originalPriceAzn - selectedPkg.priceAzn) / selectedPkg.originalPriceAzn) * 100
  );

  return (
    <div className="bg-[#0B0B0E] text-slate-100 pb-24 sm:pb-28 relative overflow-x-clip">
      <div className="ambient-glow w-[450px] h-[450px] -top-20 left-[-140px] bg-[#FFB800]/20" />
      <div className="ambient-glow w-[420px] h-[420px] top-[520px] right-[-140px] bg-emerald-500/10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10 space-y-14 sm:space-y-20 relative z-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <Link href="/" prefetch={true} className="hover:text-[#FFB800] transition font-medium">
            Ana Səhifə
          </Link>
          <span>→</span>
          <Link href="/kurslar" prefetch={true} className="hover:text-[#FFB800] transition font-medium">
            Kurslar
          </Link>
          <span>→</span>
          <span className="text-[#FFB800] font-semibold truncate max-w-[220px] sm:max-w-none">
            AI Öyrənmək Kursu
          </span>
        </nav>

        {/* HERO 2-COLUMN CONVERSION BLOCK */}
        <section aria-label="Kurs Haqqında Əsas Məlumat" className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT COLUMN: 6-Image Interactive 1:1 Gallery */}
          <div className="lg:col-span-5 space-y-3.5 lg:sticky lg:top-24">
            <div
              className="relative aspect-square w-full rounded-2xl overflow-hidden border border-[#FFB800]/35 bg-[#0e1017] shadow-[0_8px_40px_rgba(255,184,0,0.12)] group select-none touch-pan-y"
              onTouchStart={(e) => {
                touchStartX.current = e.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                if (touchStartX.current === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
                const diff = touchStartX.current - endX;
                if (Math.abs(diff) > 40) {
                  if (diff > 0) goNextSlide();
                  else goPrevSlide();
                }
                touchStartX.current = null;
              }}
            >
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Şəkli böyüt"
                className="w-full h-full block relative cursor-zoom-in text-left"
              >
                <CourseMediaFrame
                  src={currentImage.src}
                  alt={currentImage.alt}
                  captionTitle={currentImage.captionTitle}
                  badge={currentImage.badge}
                  index={activeSlide}
                  total={totalSlides}
                  priority={activeSlide === 0}
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
              </button>

              {/* Top-Right Counter Badge */}
              <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-full bg-black/75 border border-[#FFB800]/40 text-white text-xs font-mono font-bold backdrop-blur-md">
                  {activeSlide + 1} / {totalSlides}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Tam ekran bax"
                  className="p-1.5 rounded-full bg-black/75 border border-slate-700 text-slate-200 hover:text-[#FFB800] hover:border-[#FFB800] transition backdrop-blur-md"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Left / Right Arrows */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrevSlide();
                }}
                aria-label="Əvvəlki şəkil"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/70 border border-[#FFB800]/35 text-white hover:bg-[#FFB800] hover:text-black transition flex items-center justify-center shadow-lg"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNextSlide();
                }}
                aria-label="Növbəti şəkil"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/70 border border-[#FFB800]/35 text-white hover:bg-[#FFB800] hover:text-black transition flex items-center justify-center shadow-lg"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* 6 Square Thumbnails */}
            <div className="grid grid-cols-6 gap-2">
              {course.images.map((img, idx) => {
                const isActive = idx === activeSlide;
                return (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`${idx + 1}. şəkil: ${img.alt}`}
                    className={`relative aspect-square rounded-xl overflow-hidden border transition-all ${
                      isActive
                        ? 'border-[#FFB800] ring-2 ring-[#FFB800]/40 scale-[1.03]'
                        : 'border-slate-800 opacity-70 hover:opacity-100 hover:border-amber-500/40'
                    }`}
                  >
                    <CourseMediaFrame
                      src={img.thumbSrc || img.src}
                      alt={img.alt}
                      index={idx}
                      sizes="90px"
                      compactFallback
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Trust & Package Purchase Block */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFB800]/15 border border-[#FFB800]/40 text-[#FFB800] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider">
              <span>{course.badge}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black text-white leading-[1.16] tracking-tight">
              {course.title}
            </h1>

            {/* Trust Line */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1 font-bold text-[#FFB800]">
                {[0, 1, 2, 3, 4].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-[#FFB800] text-[#FFB800]" />
                ))}
                <span className="text-white ml-1">{course.rating}/5</span>
              </span>
              <span className="text-slate-600 hidden sm:inline">•</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-200 font-bold text-xs">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>{course.studentCount}</span>
              </span>
              <span className="text-slate-600 hidden sm:inline">•</span>
              <span className="text-slate-300 font-medium text-xs">{course.trustCredential}</span>
            </div>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {course.heroSummary}
            </p>

            {/* Dynamic Price Block */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#10121b]/90 border border-[#FFB800]/30 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-baseline gap-3">
                <span className="text-4xl sm:text-5xl font-black text-[#FFB800] tracking-tight">
                  {selectedPkg.priceAzn} AZN
                </span>
                <span className="text-xl text-slate-400 line-through font-semibold">
                  {selectedPkg.originalPriceAzn} AZN
                </span>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-gradient-to-r from-red-600 to-amber-500 text-white text-xs font-black tracking-wide shadow-md">
                {selectedPkg.id === 'standart'
                  ? course.startDiscountLabel
                  : `-${savedPercent}% ${selectedPkg.discountBadge}`}
              </span>
            </div>

            {/* Interactive 2 Package Selector Cards */}
            <div className="space-y-2.5">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Paketi seçin:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {course.packages.map((pkg) => {
                  const isSelected = pkg.id === selectedPkg.id;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setSelectedPkgId(pkg.id)}
                      aria-pressed={isSelected}
                      className={`text-left p-4 rounded-2xl border transition-all relative flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'bg-gradient-to-br from-[#19150a] via-[#11131e] to-[#0B0B0E] border-[#FFB800] ring-2 ring-[#FFB800]/35 shadow-[0_8px_28px_rgba(255,184,0,0.16)]'
                          : 'bg-[#0e1018]/80 border-slate-800 hover:border-[#FFB800]/45'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="font-black text-white text-base">{pkg.name}</span>
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-[#FFB800] border-[#FFB800] text-black'
                                : 'border-slate-600 text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        </div>

                        <div className="flex items-baseline gap-2 mb-2">
                          <span className="text-xl font-black text-[#FFB800]">
                            {pkg.priceAzn} AZN
                          </span>
                          <span className="text-xs text-slate-400 line-through">
                            {pkg.originalPriceAzn} AZN
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FFB800]/15 text-[#FFB800]">
                            {pkg.discountBadge}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-400 mb-3">{pkg.tagline}</p>

                        <ul className="space-y-1.5">
                          {pkg.features.map((feat) => (
                            <li key={feat} className="flex items-start gap-2 text-xs text-slate-200">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#FFB800] shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Conversion CTA Button */}
            <div ref={mainCtaRef} className="space-y-3 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleOrderClick}
                className="w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl font-black text-sm sm:text-base text-black bg-gradient-to-r from-[#FFB800] via-amber-400 to-emerald-400 hover:brightness-110 hover:-translate-y-0.5 active:scale-[0.99] shadow-[0_6px_30px_rgba(255,184,0,0.38)] transition-all text-center"
              >
                <Zap className="w-5 h-5 fill-black shrink-0" />
                <span>İNDİ QOŞUL (WHATSAPP İLƏ SİFARİŞ) →</span>
              </a>

              {/* 3 Trust Micro Badges */}
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] sm:text-xs text-slate-300 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#FFB800]" />
                  <span>Ödənişdən sonra ani giriş</span>
                </span>
                <span className="text-slate-600 hidden sm:inline">•</span>
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                  <span>M10 / Kartdan-karta ödəniş</span>
                </span>
                <span className="text-slate-600 hidden sm:inline">•</span>
                <span className="inline-flex items-center gap-1.5">
                  <InfinityIcon className="w-3.5 h-3.5 text-sky-400" />
                  <span>Ömürlük Telegram girişi</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION C: DEMO VIDEO */}
        <section aria-label="Kursun Demo Videosu" className="max-w-5xl mx-auto">
          {demoVideoId ? (
            <div className="card-luxury p-4 sm:p-6 border-[#FFB800]/30 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#FFB800]">
                <Play className="w-4 h-4 fill-[#FFB800]" />
                <span>Kursun Demo Videosu və Real Nəticələr</span>
              </div>
              <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-slate-800 bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${demoVideoId}?rel=0`}
                  title={`${course.title} — Demo Video`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-gradient-to-r from-[#131008] via-[#0e1018] to-[#0B0B0E] border border-[#FFB800]/30 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#FFB800]/15 border border-[#FFB800]/40 flex items-center justify-center text-[#FFB800] shrink-0">
                  <Play className="w-6 h-6 fill-[#FFB800]" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-base sm:text-xl font-black text-white">
                    🎬 Kursun Demo Videosu və Real İşlər — Tezliklə Əlavə Olunur
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Qapalı Telegram qrupunun daxili görünüşünü və real sayt nümunələrini dərhal görmək istəyirsinizsə birbaşa yazın.
                  </p>
                </div>
              </div>
              <a
                href={demoAskUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-black text-xs sm:text-sm font-bold transition shrink-0 w-full md:w-auto text-center"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Gözləmədən WhatsApp-dan kursun içi barədə qısa demo istə</span>
              </a>
            </div>
          )}
        </section>

        {/* SECTION D: 7 MODULES / 12 VIDEO CURRICULUM ACCORDION */}
        <section aria-label="Kursun Proqramı" className="max-w-5xl mx-auto space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFB800]/10 border border-[#FFB800]/30 text-[#FFB800] text-xs font-bold uppercase tracking-wider">
              <GraduationCap className="w-4 h-4" />
              <span>7 Mövzu • 12 Praktiki Video Dərs + Bonuslar</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Kursun Tam Proqramı
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Sıfırdan iş mühitinin qurulmasına, mükəmməl dizayna, pulsuz hostinqə və müştəriyə satışa qədər bütün addımlar.
            </p>
          </div>

          <div className="space-y-3">
            {course.modules.map((mod, idx) => {
              const isOpen = expandedModules.includes(idx);
              return (
                <div
                  key={mod.number}
                  className="rounded-2xl bg-[#0e1018]/90 border border-[#FFB800]/20 overflow-hidden transition-colors hover:border-[#FFB800]/45"
                >
                  <button
                    type="button"
                    onClick={() => toggleModule(idx)}
                    aria-expanded={isOpen}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-xl bg-[#FFB800]/15 border border-[#FFB800]/35 text-[#FFB800] font-black text-xs flex items-center justify-center shrink-0">
                        {String(mod.number).padStart(2, '0')}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                          {mod.title}
                        </h3>
                        <span className="text-[11px] font-semibold text-amber-300/90">
                          {mod.videoCountLabel}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-[#FFB800] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Keep lessons mounted in DOM for crawler & GEO indexing, toggle smoothly with CSS grid */}
                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <ul className="px-4 sm:px-5 pb-5 pt-1 space-y-2 border-t border-slate-800/70">
                        {mod.lessons.map((lesson) => (
                          <li
                            key={lesson}
                            className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 pt-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#FFB800] shrink-0 mt-0.5" />
                            <span>{lesson}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION E: INSTRUCTOR E-E-A-T TRUST SECTION */}
        <section aria-label="Müəllim Haqqında" className="max-w-5xl mx-auto">
          <div className="card-luxury p-6 sm:p-9 border-[#FFB800]/30 bg-gradient-to-br from-[#11131e] via-[#0B0B0E] to-[#131008]">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8">
              <div className="relative w-28 h-36 sm:w-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-[#FFB800]/50 shadow-[0_0_25px_rgba(255,184,0,0.22)] shrink-0 bg-[#07080d]">
                <Image
                  src="/images/atesh-baliyev.png"
                  alt="Atəş Balıyev — Atesh Studio qurucusu və AI Developer"
                  fill
                  sizes="160px"
                  className="object-cover object-top"
                />
              </div>

              <div className="space-y-4 flex-1 text-center md:text-left">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFB800]">
                    Müəllim • Sistem Memarı
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                    Atəş Balıyev (Atesh Baliyev)
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-200/90 font-semibold mt-1">
                    Atesh Studio Qurucusu • AI Developer • Prime Media Group Rəhbəri
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <strong>Trendim.store</strong>, <strong>Bondify (@BondifyAppBot)</strong>,{' '}
                  <strong>GlowSnake.io</strong>, <strong>TələbəX</strong> və{' '}
                  <strong>Fermerim.az</strong> kimi real AI sistemləri və mobil/veb tətbiqlərin
                  müəllifidir. <strong>SAF 2025 VEX V5 Robotexnika Çempionatının Qızıl Medalçısı</strong>{' '}
                  və <strong>TransportTech AgTech Hakatonunun (4444 AZN) 1-ci yer qalibidir</strong>.
                  Bu kursda nəzəriyyə yox, özünün real müştəri layihələrində və bizneslərində hər gün istifadə etdiyi Vibe Coding metodikasını öyrədir.
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090b12] border border-[#FFB800]/25 text-xs text-slate-200 font-semibold">
                    <Award className="w-3.5 h-3.5 text-[#FFB800]" />
                    <span>SAF 2025 Qızıl Medal</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090b12] border border-[#FFB800]/25 text-xs text-slate-200 font-semibold">
                    <Trophy className="w-3.5 h-3.5 text-[#FFB800]" />
                    <span>TransportTech 1-ci Yer</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090b12] border border-emerald-500/30 text-xs text-emerald-300 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>300K+ Rəqəmsal Şəbəkə</span>
                  </span>
                </div>

                <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-3">
                  <Link
                    href="/haqqimda"
                    prefetch={true}
                    className="text-xs font-bold text-[#FFB800] hover:underline"
                  >
                    Müəllim haqqında ətraflı →
                  </Link>
                  <a
                    href="https://t.me/Baliyews"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-sky-400 hover:underline"
                  >
                    <Send className="w-3 h-3" />
                    <span>Telegram (@Baliyews)</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION E2: VIBE CODING & AI PROGRAMMING EXPLAINER (SEO + GEO) */}
        <section
          aria-label="Vibe Coding və Süni İntellekt Proqramlaşdırma Nədir?"
          className="max-w-5xl mx-auto"
        >
          <div className="rounded-2xl bg-gradient-to-br from-[#12100a] via-[#0e1018] to-[#0B0B0E] border border-[#FFB800]/30 p-6 sm:p-8 space-y-4 shadow-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFB800]/10 border border-[#FFB800]/35 text-[#FFB800] text-[11px] font-bold uppercase tracking-wider">
              <span>Vibe Coding • No-Code • Prompt Mühəndisliyi</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-black text-white leading-tight">
              Vibe Coding və Süni İntellekt Proqramlaşdırma Nədir?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              <strong className="text-amber-300">Vibe Coding</strong> (vibe proqramlaşdırma) ənənəvi kod əzbərləmədən,
              süni intellekt alətlərinə düzgün və strukturlaşdırılmış promptlar verərək real veb-saytlar, onlayn mağazalar
              və tətbiqlər yaratmaq metodudur. Saatlarla sintaksis xətası axtarmaq əvəzinə, ideyanı düzgün dizayn və
              funksionallıq tapşırıqları ilə dəqiqələr içində işlək məhsula çevirməyə imkan verir.
            </p>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Bu <strong className="text-white">süni intellekt proqramlaşdırma</strong> və{' '}
              <strong className="text-white">AI öyrənmək kursu</strong> məhz Azərbaycan dilində sıfırdan no-code/AI
              proqramlaşdırma, prompt mühəndisliyi və müasir biznes saytlarının pulsuz yayımlanmasını praktikada öyrədir.
              12 addım-addım video dərs və hazır prompt bankı ilə kod yazmadan peşəkar nəticə əldə etmək mümkündür.
            </p>
          </div>
        </section>

        {/* SECTION F: SEO & AI SEARCH FAQ ACCORDION */}
        <section aria-label="Tez-tez Verilən Suallar" className="max-w-5xl mx-auto space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFB800]/10 border border-[#FFB800]/30 text-[#FFB800] text-xs font-bold uppercase tracking-wider">
              <HelpCircle className="w-4 h-4" />
              <span>Suallar və Cavablar</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-white">
              Tez-tez Verilən Suallar (FAQ)
            </h2>
          </div>

          <div className="space-y-3">
            {course.faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-2xl bg-[#0e1018]/90 border border-[#FFB800]/20 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left"
                  >
                    <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                      {faq.question}
                    </h3>
                    <ChevronDown
                      className={`w-5 h-5 text-[#FFB800] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/70">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* SECTION G: STICKY BOTTOM BAR */}
      <div
        className={`fixed bottom-0 inset-x-0 z-40 border-t border-[#FFB800]/35 bg-[#0B0B0E]/95 backdrop-blur-md shadow-[0_-8px_30px_rgba(0,0,0,0.75)] transition-all duration-300 ${
          showStickyBar
            ? 'translate-y-0 opacity-100'
            : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-black text-white truncate">
              {course.shortTitle}
            </p>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-[#FFB800]">{selectedPkg.priceAzn} AZN</span>
              <span className="text-slate-400 line-through text-[11px]">
                {selectedPkg.originalPriceAzn} AZN
              </span>
              <span className="hidden sm:inline text-slate-400">• {selectedPkg.name}</span>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOrderClick}
            className="inline-flex items-center gap-1.5 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-black text-xs sm:text-sm text-black bg-gradient-to-r from-[#FFB800] via-amber-400 to-emerald-400 hover:brightness-110 transition shadow-lg shrink-0"
          >
            <Zap className="w-4 h-4 fill-black" />
            <span>İndi Qoşul</span>
          </a>
        </div>
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Şəkil qalereyası"
          className="fixed inset-0 z-[80] bg-black/92 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-xs text-slate-300 px-1">
              <span className="font-mono font-bold text-[#FFB800]">
                {activeSlide + 1} / {totalSlides}
              </span>
              <span className="truncate max-w-[70%] text-center">{currentImage.alt}</span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Bağla"
                className="p-2 rounded-lg bg-slate-900 border border-slate-700 text-white hover:border-[#FFB800]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-[#FFB800]/40 bg-[#0B0B0E]">
              <CourseMediaFrame
                src={currentImage.src}
                alt={currentImage.alt}
                captionTitle={currentImage.captionTitle}
                badge={currentImage.badge}
                index={activeSlide}
                total={totalSlides}
                sizes="90vw"
                className="object-contain"
              />
              <button
                type="button"
                onClick={goPrevSlide}
                aria-label="Əvvəlki şəkil"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/75 border border-[#FFB800]/40 text-white hover:bg-[#FFB800] hover:text-black flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNextSlide}
                aria-label="Növbəti şəkil"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/75 border border-[#FFB800]/40 text-white hover:bg-[#FFB800] hover:text-black flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
