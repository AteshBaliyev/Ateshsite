import type { Locale } from '@/lib/i18n/config';

export type LocalizedString = Partial<Record<Locale, string>> & {
  en: string;
  az: string;
  ru: string;
};

export type LocalizedStringList = Partial<Record<Locale, string[]>> & {
  en: string[];
  az: string[];
  ru: string[];
};

export interface StudioApp {
  id: string;
  name: string;
  tagline: LocalizedString;
  overview: LocalizedString;
  category: LocalizedString;
  iconType: 'social' | 'ecommerce' | 'campus' | 'arcade' | 'game';
  techStack: string[];
  status: LocalizedString;
  statusBadgeColor: string;
  features: LocalizedStringList;
  highlights: { label: string; value: string }[];
  complianceBadge?: LocalizedString;
  playStoreReady: boolean;
  liveUrl?: string;
  liveLabel?: LocalizedString;
}

export const STUDIO_APPS: StudioApp[] = [
  {
    id: 'bondify',
    name: 'Bondify',
    tagline: {
      en: 'Real-Time Social Discovery Telegram Mini App (@BondifyAppBot)',
      az: 'Telegram Mini App Sosial Kəşf Platforması (@BondifyAppBot)',
      ru: 'Платформа Знакомств Telegram Mini App (@BondifyAppBot)',
    },
    overview: {
      en: 'Bondify (@BondifyAppBot) is a scalable real-time social discovery and connection Mini App inside Telegram featuring coin economics, Telegram Stars payments, Adsgram rewarded integration, and strict dual-age safety separation.',
      az: 'Bondify (@BondifyAppBot) birbaşa Telegram daxilində real vaxt rejimində işləyən sosial kəşf və ünsiyyət platformasıdır. Xüsusi coin iqtisadiyyatı, Telegram Stars ödəniş axını, Adsgram mükafatlı reklam sistemi və 18+ / Gənclər üçün tam təcrid olunmuş ikili yaş rejimi ilə hazırlanıb.',
      ru: 'Bondify (@BondifyAppBot) — масштабируемое Telegram Mini App для общения и знакомств с внутренней экономикой монет, платежами Telegram Stars, интеграцией Adsgram и строгим разделением возрастных режимов.',
    },
    category: {
      en: 'Telegram Mini App',
      az: 'Telegram Mini App',
      ru: 'Telegram Mini App',
    },
    iconType: 'social',
    techStack: ['Telegram Mini App', 'Node.js', 'Firebase', 'Telegram Stars', 'Adsgram'],
    status: {
      en: 'Live Telegram Mini App',
      az: 'Canlı Telegram Mini App',
      ru: 'Активный Telegram Mini App',
    },
    statusBadgeColor: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
    features: {
      en: [
        'Instant social discovery & real-time chat inside Telegram',
        'Dual age mode for maximum user safety & privacy',
        'Telegram Stars & Adsgram rewarded coin economy',
      ],
      az: [
        'Birbaşa Telegram daxilində real vaxt rejimində tanışlıq və mesajlaşma',
        'İkili yaş rejimi (dual age mode) ilə yüksək istifadəçi təhlükəsizliyi',
        'Telegram Stars və Adsgram vasitəsilə mükafatlı coin iqtisadiyyatı',
      ],
      ru: [
        'Мгновенные знакомства и общение в реальном времени внутри Telegram',
        'Двойной возрастной режим для максимальной безопасности',
        'Интеграция Telegram Stars и внутренняя экономика Adsgram',
      ],
    },
    highlights: [
      { label: 'Platforma', value: 'Telegram Mini App' },
      { label: 'Monetizasiya', value: 'Telegram Stars & Adsgram' },
      { label: 'Təhlükəsizlik', value: 'Dual Age Mode' },
    ],
    complianceBadge: {
      en: 'Telegram Mini App Verified',
      az: 'Telegram Mini App (@BondifyAppBot)',
      ru: 'Telegram Mini App (@BondifyAppBot)',
    },
    playStoreReady: true,
    liveUrl: 'https://t.me/BondifyAppBot',
    liveLabel: {
      en: 'Open @BondifyAppBot',
      az: 'Telegram-da Aç (@BondifyAppBot)',
      ru: 'Открыть @BondifyAppBot',
    },
  },
  {
    id: 'trendim-store',
    name: 'Trendim.store',
    tagline: {
      en: 'Modern E-Commerce Storefront Built Specifically for Azerbaijan',
      az: 'Azərbaycanlılar Üçün Nəzərdə Tutulmuş Rəqəmsal Ticarət Saytı',
      ru: 'Современный Интернет-Магазин Специально для Азербайджана',
    },
    overview: {
      en: 'Trendim.store is a high-speed Next.js retail storefront designed specifically for Azerbaijani shoppers, combining curated gadgets, frictionless mobile checkout, and data-driven Meta & TikTok Ads acquisition funnels.',
      az: 'Trendim.store Azərbaycan auditoriyası üçün xüsusi dizayn edilmiş sürətli rəqəmsal mağaza platformasıdır. Seçilmiş trend məhsullar, mobil dostu sürətli sifariş interfeysi və Meta / TikTok Ads performans reklamları ilə tam avtomatlaşdırılıb.',
      ru: 'Trendim.store — скоростная e-commerce витрина на Next.js для покупателей из Азербайджана с удобным мобильным оформлением заказа и рекламными воронками Meta & TikTok Ads.',
    },
    category: {
      en: 'E-Commerce & Retail',
      az: 'E-Ticarət Platforması',
      ru: 'Электронная Коммерция',
    },
    iconType: 'ecommerce',
    techStack: ['Next.js', 'E-Commerce', 'Meta Ads', 'TikTok Ads', 'Tailwind CSS'],
    status: {
      en: 'Live Storefront / Azerbaijan',
      az: 'Canlı Mağaza / Azərbaycan',
      ru: 'Активный Магазин / Азербайджан',
    },
    statusBadgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    features: {
      en: [
        'Curated trending products & gadgets tailored for Azerbaijani shoppers',
        'Ultra-fast mobile storefront & seamless checkout UX',
        'Scaled with targeted Meta Ads & TikTok Ads campaigns',
      ],
      az: [
        'Azərbaycanlı alıcılar üçün xüsusi seçilmiş trend məhsullar və qadjetlər',
        'Sürətli mobil vitrin dizaynı və rahat sifariş təcrübəsi',
        'Meta Ads və TikTok Ads reklamları ilə avtomatlaşdırılmış satış axını',
      ],
      ru: [
        'Трендовые товары и гаджеты специально для покупателей из Азербайджана',
        'Быстрая мобильная витрина и удобный интерфейс оформления заказов',
        'Масштабирование через таргетированную рекламу Meta и TikTok Ads',
      ],
    },
    highlights: [
      { label: 'Bazar', value: 'Azərbaycan (Lokal)' },
      { label: 'Memarlıq', value: 'Next.js Edge SSR' },
      { label: 'Böyümə', value: 'Meta & TikTok Ads' },
    ],
    complianceBadge: {
      en: 'Official Azerbaijan Storefront',
      az: 'Rəsmi Azərbaycan E-Ticarət Saytı',
      ru: 'Официальный Магазин (Азербайджан)',
    },
    playStoreReady: false,
    liveUrl: 'https://trendim.store',
    liveLabel: {
      en: 'Visit Trendim.store',
      az: 'Sayta Keçid (Trendim.store)',
      ru: 'Перейти на Trendim.store',
    },
  },
  {
    id: 'telebex',
    name: 'TələbəX',
    tagline: {
      en: 'Interactive Student Social Network & Campus Community',
      az: 'Tələbələr üçün İnteraktiv Sosial Media və Kampus Şəbəkəsi',
      ru: 'Интерактивная Студенческая Сеть и Кампус-Сообщество',
    },
    overview: {
      en: 'TələbəX connects university students across Azerbaijan with campus-verified peer groups, academic resource exchange, hackathon announcements, and project collaboration workspaces.',
      az: 'TələbəX Azərbaycan universitetlərinin tələbələri üçün yaradılmış ixtisaslaşmış kampus sosial şəbəkəsidir. Tədris resurslarının mübadiləsi, elmi müzakirələr, qrup layihələri və universitet tədbirlərini vahid tətbiqdə birləşdirir.',
      ru: 'TələbəX объединяет студентов университетов для обмена учебными материалами, участия в кампусных событиях и совместной работы над проектами.',
    },
    category: {
      en: 'Education & Community',
      az: 'Təhsil & İcma',
      ru: 'Образование & Сообщество',
    },
    iconType: 'campus',
    techStack: ['React Native', 'PostgreSQL', 'Node.js', 'Supabase'],
    status: {
      en: 'Pilot Release / Campus Launch',
      az: 'Pilot Mərhələ / Kampus İcması',
      ru: 'Пилотный Запуск / Университеты',
    },
    statusBadgeColor: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
    features: {
      en: [
        'Campus-verified peer discussions & study communities',
        'Academic resource exchange & event scheduling',
        'Modern UI/UX tailored for youth & student organizations',
      ],
      az: [
        'Tələbələr arasında akademik müzakirələr və qrup layihələri',
        'Faydalı təhsil resurslarının və təcrübələrin paylaşılması',
        'Gənclər və tələbə təşkilatları üçün uyğunlaşdırılmış interfeys',
      ],
      ru: [
        'Верифицированные студенческие обсуждения и учебные группы',
        'Обмен академическими материалами и расписание событий',
        'Современный интерфейс, созданный специально для молодежи',
      ],
    },
    highlights: [
      { label: 'Auditoriya', value: 'Universitet Tələbələri' },
      { label: 'Texnologiya', value: 'React Native & Supabase' },
      { label: 'Mərhələ', value: 'Pilot Buraxılış' },
    ],
    playStoreReady: true,
  },
  {
    id: 'glowsnake-arcade',
    name: 'GlowSnake.io & Arcade Games',
    tagline: {
      en: 'Hyper-Casual Reflex, GlowSnake.io & Arcade Mobile Games',
      az: 'GlowSnake.io, GET RICH OR RESET və Arkada Mobil Oyunları',
      ru: 'GlowSnake.io и Гиперказуальные Аркадные Игры',
    },
    overview: {
      en: 'Atesh Studio’s Android arcade division builds ultra-responsive 60 FPS mobile titles including GlowSnake.io, GET RICH OR RESET, and Laser Grid—optimized with Godot Engine, Capacitor Android wrappers, haptic feedback, and AdMob COPPA/Data Safety compliance.',
      az: 'Atesh Studio-nun Android mobil oyun bölməsi Godot Engine və Capacitor texnologiyaları ilə 60 FPS axıcılıqda işləyən GlowSnake.io, GET RICH OR RESET və Laser Grid kimi refleks oyunları hazırlayır. Google Play Data Safety və AdMob qaydalarına tam uyğundur.',
      ru: 'Игровое направление Atesh Studio создает динамичные Android-аркады на Godot Engine и Capacitor — GlowSnake.io, GET RICH OR RESET и Laser Grid с полным соответствием политикам Google Play и AdMob.',
    },
    category: {
      en: 'Hyper-Casual Games',
      az: 'Hiper-təsadüfi Oyunlar',
      ru: 'Гиперказуальные Игры',
    },
    iconType: 'arcade',
    techStack: ['Godot Engine', 'Capacitor Android', 'Mobile Arcade', 'AdMob Integration'],
    status: {
      en: 'Production Ready / Google Play',
      az: 'Yayıma Hazır / Production Ready',
      ru: 'Готово к Публикации',
    },
    statusBadgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    features: {
      en: [
        'Ultra-fast reflex challenges with instant retry mechanic',
        'Satisfying haptic feedback & glowing neon arcade visuals',
        'Privacy-compliant lightweight AdMob monetization',
      ],
      az: [
        'Sürətli refleks sınaqları və neon qrafikalı GlowSnake.io oyunu',
        'Minimalist səs dizaynı və vibro-əlaqə effekti',
        'Təhlükəsiz və yüngül Google AdMob monetizasiyası',
      ],
      ru: [
        'Мгновенный перезапуск и динамичная неоновая графика GlowSnake.io',
        'Приятный тактильный отклик и стильный звук',
        'Безопасная рекламная монетизация через Google AdMob',
      ],
    },
    highlights: [
      { label: 'Mühərrik', value: 'Godot & Capacitor' },
      { label: 'Performans', value: '60 FPS Mobil' },
      { label: 'Uyğunluq', value: 'Google Play & AdMob' },
    ],
    playStoreReady: true,
    liveUrl: 'https://atesh.site/glowsnake-io/privacy-policy.html',
    liveLabel: {
      en: 'GlowSnake.io Compliance Info',
      az: 'GlowSnake.io Məlumat & Məxfilik',
      ru: 'Информация о GlowSnake.io',
    },
  },
];

export function getStudioAppBySlug(slug: string): StudioApp | undefined {
  const clean = decodeURIComponent(slug).trim().toLowerCase();
  if (clean === 'getrich-lasergrid') {
    return STUDIO_APPS.find((a) => a.id === 'glowsnake-arcade');
  }
  return STUDIO_APPS.find((a) => a.id.toLowerCase() === clean);
}
