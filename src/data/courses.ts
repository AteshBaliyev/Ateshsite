// ============================================================================
// MƏRKƏZLƏŞDİRİLMİŞ KURS DATA FAYLI (atesh.site/kurslar)
// Gələcəkdə 2-ci, 3-cü kursları əlavə etmək üçün COURSES massivinə yeni obyekt artırın.
// ============================================================================

/** Sifariş düymələri üçün WhatsApp nömrəsi (+ işarəsi olmadan, ölkə kodu ilə) */
export const WHATSAPP_NUMBER = '994556422545'; // <-- ÖZ WHATSAPP NÖMRƏNİZİ BURADA DƏYİŞİN

/** Tezliklə gələcək kurslardan xəbərdar olmaq üçün Telegram kanalı/əlaqə linki */
export const COURSES_TELEGRAM_CHANNEL_URL = 'https://t.me/Baliyews';

export interface CourseImage {
  src: string;
  thumbSrc?: string;
  alt: string;
  captionTitle: string;
  badge?: string;
}

export interface CoursePackage {
  id: string;
  name: string;
  shortLabel: string;
  priceAzn: number;
  originalPriceAzn: number;
  discountBadge: string;
  tagline: string;
  highlighted?: boolean;
  features: string[];
}

export interface CourseModule {
  number: number;
  title: string;
  videoCountLabel: string;
  lessons: string[];
}

export interface CourseFaq {
  question: string;
  answer: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string[];
  badge: string;
  discountPercent: number;
  discountBadge: string;
  startDiscountLabel: string;
  studentCount: string; // <-- Tələbə sayını buradan asanlıqla yeniləyin (məs: "150+ Uğurlu Tələbə")
  rating: number;
  reviewCount: number;
  trustCredential: string;
  heroSummary: string;
  promoHeadline: string;
  promoDescription: string;
  highlights: string[];
  priceAzn: number;
  originalPriceAzn: number;
  demoVideoUrl: string; // <-- YouTube video linkini və ya 11 simvollu ID-sini buraya yazın (məs: "https://youtu.be/...")
  images: CourseImage[];
  packages: CoursePackage[];
  modules: CourseModule[];
  faqs: CourseFaq[];
}

export const COURSES: Course[] = [
  {
    id: 'ai-sayt-kursu',
    slug: 'ai-oyrenmek-suni-intellekt-sayt-kursu',
    title: 'Süni İntellekt (AI) Kursu: 0 Kodla Peşəkar Sayt Yarat',
    shortTitle: 'AI Kursu: 0 Kodla Sayt Yarat',
    seoTitle: 'Süni İntellekt (AI) və Vibe Coding Kursu — Kodsuz Sayt Yarat | Atəş Balıyev',
    seoDescription:
      'Azərbaycanda ilk praktiki Vibe Coding, AI proqramlaşdırma və süni intellekt öyrənmək kursu. Kod yazmadan 1 saata biznes saytı yarat, pulsuz yayımla. 12 video dərs + hazır prompt bankı.',
    seoKeywords: [
      'vibe coding',
      'vibe coding kursu',
      'vibe proqramlaşdırma',
      'süni intellekt kursu',
      'süni intellekt proqramlaşdırma',
      'AI öyrənmək kursu',
      'AI ilə sayt yaratmaq',
      'kodsuz sayt yaratmaq',
      'no-code Azərbaycan',
      'prompt mühəndisliyi',
      'yapay zəka kursu',
      'süni intellekt kursu Azərbaycan',
      'Atəş Balıyev kurslar',
      'Atesh Studio',
    ],
    badge: '🔥 ORİJİNAL PRAKTİKİ KURS • 0 KOD',
    discountPercent: 56,
    discountBadge: '-56% ENDİRİM',
    startDiscountLabel: '-56% START ENDİRİMİ',
    studentCount: '100+ Uğurlu Tələbə',
    rating: 4.9,
    reviewCount: 112,
    trustCredential: '🏆 SAF 2025 Qızıl Medal • TransportTech 1-ci Yer',
    heroSummary:
      'Proqramlaşdırma bilmədən, sıfırdan süni intellektlə bizneslərə 250–400 AZN-ə satılan peşəkar saytları 1 saata yığıb pulsuz yayımlamağı öyrən. Qapalı Telegram qrupunda 12 video dərs + hazır prompt bankı.',
    promoHeadline: 'Süni İntellektlə Kod Yazmadan Sayt Yaratmağı Öyrən',
    promoDescription:
      'Azərbaycanda ən praktiki AI öyrənmək kursu ilə sıfırdan 12 video dərsdə real biznes saytları qurmağı, pulsuz yayımlamağı və 250–400 AZN gəlirə çevirməyi öyrən.',
    highlights: ['0 Kod', '12 Video Dərs', 'Qapalı Telegram + Prompt Bankı'],
    priceAzn: 39,
    originalPriceAzn: 89,
    demoVideoUrl: 'https://youtu.be/Q8kqYvdoM_s', // Kursun rəsmi demo videosu (YouTube)
    images: [
      {
        src: '/images/courses/ai-sayt/ai-oyrenmek-kursu-video-ders.webp',
        thumbSrc: '/images/courses/ai-sayt/ai-oyrenmek-kursu-video-ders-thumb.webp',
        alt: 'AI öyrənmək kursu - video kurs 56 faiz endirim',
        captionTitle: '12 Praktiki Video Dərs • 0 Kod Biliyi',
        badge: '-56% ENDİRİM',
      },
      {
        src: '/images/courses/ai-sayt/kodsuz-sayt-yaratmaq-ai-ferq.webp',
        thumbSrc: '/images/courses/ai-sayt/kodsuz-sayt-yaratmaq-ai-ferq-thumb.webp',
        alt: '0 kod biliyi ilə süni intellektlə peşəkar sayt yaratmaq',
        captionTitle: 'Kod Yazmadan Peşəkar Dizayn Fərqi',
        badge: 'VİBE CODİNG',
      },
      {
        src: '/images/courses/ai-sayt/suni-intellekt-kursu-telegram-qrup.webp',
        thumbSrc: '/images/courses/ai-sayt/suni-intellekt-kursu-telegram-qrup-thumb.webp',
        alt: 'Qapalı Telegram qrupu 12 video dərs və hazır prompt bankı',
        captionTitle: 'Qapalı Telegram Qrupu + Hazır Prompt Bankı',
        badge: 'ÖMÜRLÜK GİRİŞ',
      },
      {
        src: '/images/courses/ai-sayt/3-addimda-ai-ile-sayt-qur.webp',
        thumbSrc: '/images/courses/ai-sayt/3-addimda-ai-ile-sayt-qur-thumb.webp',
        alt: '3 addımda süni intellektlə ilk saytını qur',
        captionTitle: '3 Addımda İlk Biznes Saytını Qur',
        badge: '1 SAATA HAZIR',
      },
      {
        src: '/images/courses/ai-sayt/ai-ile-hazirlanan-sayt-numuneleri.webp',
        thumbSrc: '/images/courses/ai-sayt/ai-ile-hazirlanan-sayt-numuneleri-thumb.webp',
        alt: 'AI ilə hazırlanan biznes saytı, onlayn mağaza və portfolio nümunələri',
        captionTitle: 'Real Biznes, Mağaza və Portfolio Nümunələri',
        badge: 'PORTFOLİO',
      },
      {
        src: '/images/courses/ai-sayt/ai-sayt-kursu-start-endirimi-39-azn.webp',
        thumbSrc: '/images/courses/ai-sayt/ai-sayt-kursu-start-endirimi-39-azn-thumb.webp',
        alt: 'Süni intellekt kursu start endirimi 39 AZN',
        captionTitle: 'Start Endirimi: 89 AZN yerinə 39 AZN',
        badge: '39 AZN',
      },
    ],
    packages: [
      {
        id: 'standart',
        name: 'Standart Paket',
        shortLabel: 'Standart',
        priceAzn: 39,
        originalPriceAzn: 89,
        discountBadge: '-56% ENDİRİM',
        tagline: 'Sıfırdan müstəqil öyrənib sayt qurmaq istəyənlər üçün',
        highlighted: false,
        features: [
          '12 Video Dərs (addım-addım praktika)',
          'Qapalı Telegram Qrupuna ömürlük giriş',
          'Hazır Prompt Bankı (kopyala-yapışdır şablonlar)',
          'Ömürlük Giriş və gələcək yeniləmələr',
        ],
      },
      {
        id: 'pro',
        name: 'PRO + Şəxsi Dəstək',
        shortLabel: 'PRO + Dəstək',
        priceAzn: 89,
        originalPriceAzn: 149,
        discountBadge: 'VIP MENTORLUQ',
        tagline: 'Sürətli nəticə, fərdi yoxlama və ilk satış dəstəyi ilə',
        highlighted: true,
        features: [
          'Standart Paketdəki bütün imkanlar',
          '2 həftə şəxsi sual-cavab mentor dəstəyi',
          'İlk hazırladığın saytın Atəş tərəfindən yoxlanması',
          'Yerli müştəri tapma və satış mesajları dəstəyi',
        ],
      },
    ],
    modules: [
      {
        number: 1,
        title: 'Mövzu 1: Başlanğıc və Sistemin Qurulması',
        videoCountLabel: '2 video',
        lessons: [
          'Kursdan maksimum nəticə üçün yol xəritəsi',
          'İş mühitinin sıfırdan qurulması və əsas ayarlar',
        ],
      },
      {
        number: 2,
        title: 'Mövzu 2: "AI İyi Verməyən" Dizayn və Prompt Mühəndisliyi',
        videoCountLabel: '2 video',
        lessons: [
          'Zəif prompt ilə peşəkar promptun fərqi',
          'Rəng, şrift, animasiya və struktur üçün qızıl prompt şablonu',
        ],
      },
      {
        number: 3,
        title: 'Mövzu 3: Praktika — Sıfırdan Real Biznes Saytı Yığmaq',
        videoCountLabel: '3 video',
        lessons: [
          'Ana səhifə, menyu və güvən blokları',
          'Xidmətlər, qiymət cədvəli və mobil uyğunluq',
          'Avtomatik WhatsApp sifariş düyməsi və əlaqə forması',
        ],
      },
      {
        number: 4,
        title: 'Mövzu 4: Xətaların Həlli və Peşəkar Toxunuşlar',
        videoCountLabel: '2 video',
        lessons: [
          'AI kodu pozanda 1 dəqiqəyə düzəltmə metodu',
          'Sürət, ikonlar, SEO başlıqları və sosial media önizləməsi',
        ],
      },
      {
        number: 5,
        title: 'Mövzu 5: Saytı 0 Xərclə İnternetə Çıxarmaq',
        videoCountLabel: '2 video',
        lessons: [
          'Pulsuz hostinqə yükləyib canlı link almaq',
          'Şəxsi domen (.az, .com, .site) bağlamaq və SSL',
        ],
      },
      {
        number: 6,
        title: 'Mövzu 6: Bonus — İlk Müştərini Tapıb 250–400 AZN-ə Satmaq',
        videoCountLabel: '1 video',
        lessons: [
          'Yerli bizneslərə (kafe, salon, mağaza, usta) təklif mesajları və qiymət strategiyası',
        ],
      },
      {
        number: 7,
        title: 'Mövzu 7: Hazır Prompt Bankı və Qapalı İcma',
        videoCountLabel: 'Fayllar + Sual-Cavab',
        lessons: [
          'Kopyala-yapışdır hazır biznes, mağaza və portfolio promptları',
        ],
      },
    ],
    faqs: [
      {
        question: 'Sıfırdan AI öyrənmək üçün bu kurs uyğundurmu?',
        answer:
          'Bəli. Kurs tamamilə sıfırdan başlayanlar üçün nəzərdə tutulub. Hər bir addım — iş mühitinin qurulmasından tutmuş peşəkar biznes saytını canlı domenə bağlamağa qədər — sadə dildə, praktiki ekran paylaşımı ilə göstərilir.',
      },
      {
        question: 'Azərbaycanda süni intellekt kursu üçün proqramlaşdırma biliyi lazımdırmı?',
        answer:
          'Xeyr, 0 kod biliyi kifayətdir. HTML, CSS və ya JavaScript əzbərləmədən süni intellektə düzgün tapşırıq (prompt) verərək müasir, sürətli və mobil uyğun veb-saytlar yaratmağı öyrənirsiniz.',
      },
      {
        question: 'Kursun dərsləri harada və necə keçirilir?',
        answer:
          'Bütün 12 video dərs və hazır prompt faylları qapalı Telegram qrupunda səliqəli şəkildə yerləşdirilib. İstədiyiniz saatda, telefon və ya kompüterdən ömürlük izləyə və suallarınızı icmada verə bilərsiniz.',
      },
      {
        question: 'AI ilə yaratdığım saytları internetə pulsuz yerləşdirə biləcəyəmmi?',
        answer:
          'Bəli. Mövzu 5-də saytlarınızı sıfır server xərci ilə pulsuz hostinq platformalarına yükləyib saniyələr içində canlı HTTPS linki almaq və istəyə görə .az, .com və ya .site domeni bağlamaq tam göstərilir.',
      },
      {
        question: 'Bu kursu bitirəndən sonra sayt yığıb pul qazanmaq mümkündürmü?',
        answer:
          'Bəli. Mövzu 6 məhz buna həsr olunub: restoran, kafe, gözəllik salonu, mağaza və ustalara hazır sayt təklifi göndərmək, portfolio göstərmək və layihələri 250–400 AZN aralığında satmaq strategiyası verilir.',
      },
      {
        question: 'Ödəniş necə edilir və qapalı qrupa nə vaxt giriş verilir?',
        answer:
          'Sifariş düyməsinə klikləyərək birbaşa WhatsApp-a yazırsınız. M10 və ya kartdan-karta ödənişdən dərhal sonra ani olaraq qapalı Telegram qrupuna və prompt bankına ömürlük giriş linki göndərilir.',
      },
      {
        question: 'Vibe Coding (vibe proqramlaşdırma) nədir və bu kursda öyrədilirmi?',
        answer:
          'Bəli. Vibe Coding (vibe proqramlaşdırma) ənənəvi kod əzbərləmədən süni intellekt alətlərinə düzgün promptlar verərək real veb-saytlar, mağazalar və portfolio layihələri qurmaq metodudur. Kursun bütün 12 video dərsi və hazır prompt bankı məhz praktikada Vibe Coding üzərində qurulub.',
      },
      {
        question: 'Süni intellekt proqramlaşdırma kursu kimlər üçün uyğundur?',
        answer:
          'Heç bir proqramlaşdırma biliyi olmayan yeni başlayanlar, tələbələr, frilanserlər, rəqəmsal marketoloqlar və öz biznesinə sürətli sayt qurmaq istəyən sahibkarlar üçün tam uyğundur. Sıfırdan başlayıb real nəticə və müştəri satışı mərhələsinə qədər addım-addım öyrədilir.',
      },
    ],
  },
];

export function getCourseBySlug(slug: string): Course | undefined {
  const clean = decodeURIComponent(slug).trim().toLowerCase();
  return COURSES.find((c) => c.slug.toLowerCase() === clean);
}

export function buildCourseWhatsAppUrl(
  courseTitle: string,
  packageName: string,
  priceAzn: number
): string {
  const message = `Salam Atəş, "${courseTitle}" (${packageName} - ${priceAzn} AZN) üçün qeydiyyatdan keçmək istəyirəm.`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Sifariş düyməsinə klikləndikdə hadisəni qeydə alan köməkçi funksiya.
 * Gələcəkdə Telegram bot bildirişini aktiv etmək üçün aşağıdakı kommenti aça bilərsiniz.
 */
export function trackOrderClick(packageName: string, priceAzn: number): void {
  try {
    if (typeof window !== 'undefined') {
      // Məsələn, gələcəkdə Telegram bildirişi göndərmək üçün şablon:
      // void fetch('/api/analytics/track', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ event: 'course_order_click', packageName, priceAzn }),
      //   keepalive: true,
      // });
      //
      // Və ya birbaşa Telegram Bot API endpointinizə:
      // void fetch('https://api.telegram.org/bot<TOKEN>/sendMessage', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     chat_id: '<CHAT_ID>',
      //     text: `Yeni kurs sifarişi klikləndi: ${packageName} (${priceAzn} AZN)`,
      //   }),
      //   keepalive: true,
      // });
      // Meta Pixel conversion event for WhatsApp course registration clicks
      const win = window as Window & {
        fbq?: (
          command: 'track',
          eventName: string,
          params?: Record<string, unknown>
        ) => void;
      };
      if (typeof win.fbq === 'function') {
        win.fbq('track', 'Lead', {
          content_name: packageName,
          content_category: 'Course',
          value: priceAzn,
          currency: 'AZN',
        });
      }
      console.info('[Atesh Course Order]', { packageName, priceAzn });
    }
  } catch {
    // Non-blocking
  }
}
