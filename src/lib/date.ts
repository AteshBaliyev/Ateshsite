import { LOCALE_OPTION_MAP, type Locale } from '@/lib/i18n/config';

const AZ_MONTHS_SHORT = [
  'Yan',
  'Fev',
  'Mar',
  'Apr',
  'May',
  'İyn',
  'İyl',
  'Avq',
  'Sen',
  'Okt',
  'Noy',
  'Dek',
];

const AZ_MONTHS_LONG = [
  'Yanvar',
  'Fevral',
  'Mart',
  'Aprel',
  'May',
  'İyun',
  'İyul',
  'Avqust',
  'Sentyabr',
  'Oktyabr',
  'Noyabr',
  'Dekabr',
];

const EN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const EN_MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const RU_MONTHS_SHORT = [
  'Янв',
  'Фев',
  'Мар',
  'Апр',
  'Май',
  'Июн',
  'Июл',
  'Авг',
  'Сен',
  'Окт',
  'Ноя',
  'Дек',
];

const RU_MONTHS_LONG = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

function getBakuDateParts(dateInput?: string | Date) {
  const date = dateInput ? new Date(dateInput) : new Date();
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Baku',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(safeDate);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }

  return {
    year: Number(map.year),
    monthIndex: Math.max(0, Math.min(11, Number(map.month) - 1)),
    day: Number(map.day),
    dayPadded: map.day,
    monthPadded: map.month,
    hour: map.hour,
    minute: map.minute,
  };
}

/**
 * Formats dates consistently across SSR and mobile browsers in Asia/Baku timezone.
 */
export function formatBlogDate(
  dateInput: string | Date,
  locale: Locale = 'az',
  style: 'short' | 'long' = 'short'
): string {
  const { year, monthIndex, day } = getBakuDateParts(dateInput);

  if (locale === 'en') {
    const month = style === 'long' ? EN_MONTHS_LONG[monthIndex] : EN_MONTHS_SHORT[monthIndex];
    return `${month} ${day}, ${year}`;
  }

  if (locale === 'ru') {
    const month = style === 'long' ? RU_MONTHS_LONG[monthIndex] : RU_MONTHS_SHORT[monthIndex];
    return `${day} ${month} ${year}`;
  }

  if (locale === 'az') {
    const month = style === 'long' ? AZ_MONTHS_LONG[monthIndex] : AZ_MONTHS_SHORT[monthIndex];
    return `${day} ${month} ${year}`;
  }

  const parsed = dateInput ? new Date(dateInput) : new Date();
  const safeDate = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const bcp47 = LOCALE_OPTION_MAP[locale]?.bcp47 || 'en-US';
  return new Intl.DateTimeFormat(bcp47, {
    timeZone: 'Asia/Baku',
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
  }).format(safeDate);
}

/**
 * Converts an ISO date (or now) into `YYYY-MM-DDTHH:mm` in Asia/Baku timezone for datetime-local inputs.
 */
export function toBakuDatetimeLocal(dateInput?: string): string {
  const { year, monthPadded, dayPadded, hour, minute } = getBakuDateParts(dateInput);
  const safeHour = hour === '24' ? '00' : hour;
  return `${year}-${monthPadded}-${dayPadded}T${safeHour}:${minute}`;
}

/**
 * Converts a `YYYY-MM-DDTHH:mm` Baku local value to UTC ISO string.
 */
export function bakuDatetimeLocalToIso(value?: string): string | undefined {
  if (!value || !value.trim()) return undefined;
  const trimmed = value.trim();
  // If already has timezone info (Z or +04:00)
  if (trimmed.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(trimmed)) {
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
  }
  const withTz = `${trimmed.length === 16 ? `${trimmed}:00` : trimmed}+04:00`;
  const parsed = new Date(withTz);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}
