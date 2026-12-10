const COUNTRY_DISPLAY: Record<string, { name: string; flag: string }> = {
  AZ: { name: 'Azərbaycan', flag: '🇦🇿' },
  TR: { name: 'Türkiyə', flag: '🇹🇷' },
  RU: { name: 'Rusiya', flag: '🇷🇺' },
  US: { name: 'ABŞ', flag: '🇺🇸' },
  DE: { name: 'Almaniya', flag: '🇩🇪' },
  GB: { name: 'Böyük Britaniya', flag: '🇬🇧' },
  CN: { name: 'Çin', flag: '🇨🇳' },
  FR: { name: 'Fransa', flag: '🇫🇷' },
  ES: { name: 'İspaniya', flag: '🇪🇸' },
  IN: { name: 'Hindistan', flag: '🇮🇳' },
  SA: { name: 'Səudiyyə Ərəbistanı', flag: '🇸🇦' },
  AE: { name: 'BƏƏ (Dubay)', flag: '🇦🇪' },
  UA: { name: 'Ukrayna', flag: '🇺🇦' },
  GE: { name: 'Gürcüstan', flag: '🇬🇪' },
  KZ: { name: 'Qazaxıstan', flag: '🇰🇿' },
  UZ: { name: 'Özbəkistan', flag: '🇺🇿' },
  NL: { name: 'Niderland', flag: '🇳🇱' },
  IT: { name: 'İtaliya', flag: '🇮🇹' },
  CA: { name: 'Kanada', flag: '🇨🇦' },
  BR: { name: 'Braziliya', flag: '🇧🇷' },
  JP: { name: 'Yaponiya', flag: '🇯🇵' },
  KR: { name: 'Cənubi Koreya', flag: '🇰🇷' },
  UNKNOWN: { name: 'Digər / Lokal', flag: '🌍' },
};

export function getCountryMeta(code: string): { name: string; flag: string } {
  const upper = code.toUpperCase();
  if (COUNTRY_DISPLAY[upper]) {
    return COUNTRY_DISPLAY[upper];
  }
  try {
    const regionNames = new Intl.DisplayNames(['az', 'en'], { type: 'region' });
    const name = regionNames.of(upper) || upper;
    const flag =
      upper.length === 2
        ? String.fromCodePoint(...upper.split('').map((c) => 127397 + c.charCodeAt(0)))
        : '🌍';
    return { name, flag };
  } catch {
    return { name: upper, flag: '🌍' };
  }
}
