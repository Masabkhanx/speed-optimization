import dayjs from 'dayjs';

// Import all required locales based on actual available project locales
// Matching: ar, az, bg, bs, cs, da, de, el, en, es, es-419, es-ES, et, fa, fi, fil, fr, he, hi, hr, hu, hy-AM, id, it, ja, ka, kk, kmr, ko, ky, lt, lv, mk, ms, nb, nl, pl, pt, pt-BR, pt-PT, ro, ru, sk, sq, sr-CS, sv-SE, th, tr, uk, ur-PK, uz, vi, vls-BE, zh, zh-CN, zh-Hant

import 'dayjs/locale/ar';      // Arabic
import 'dayjs/locale/az';      // Azerbaijani
import 'dayjs/locale/bg';      // Bulgarian
import 'dayjs/locale/bs';      // Bosnian
import 'dayjs/locale/cs';      // Czech
import 'dayjs/locale/da';      // Danish
import 'dayjs/locale/de';      // German
import 'dayjs/locale/el';      // Greek
import 'dayjs/locale/en';      // English
import 'dayjs/locale/es';      // Spanish
import 'dayjs/locale/et';      // Estonian
import 'dayjs/locale/fa';      // Persian/Farsi
import 'dayjs/locale/fi';      // Finnish
import 'dayjs/locale/fr';      // French
import 'dayjs/locale/he';      // Hebrew
import 'dayjs/locale/hi';      // Hindi
import 'dayjs/locale/hr';      // Croatian
import 'dayjs/locale/hu';      // Hungarian
import 'dayjs/locale/hy-am';   // Armenian
import 'dayjs/locale/id';      // Indonesian
import 'dayjs/locale/it';      // Italian
import 'dayjs/locale/ja';      // Japanese
import 'dayjs/locale/ka';      // Georgian
import 'dayjs/locale/kk';      // Kazakh
import 'dayjs/locale/ko';      // Korean
import 'dayjs/locale/ky';      // Kyrgyz
import 'dayjs/locale/lt';      // Lithuanian
import 'dayjs/locale/lv';      // Latvian
import 'dayjs/locale/mk';      // Macedonian
import 'dayjs/locale/ms';      // Malay
import 'dayjs/locale/nb';      // Norwegian Bokmål
import 'dayjs/locale/nl';      // Dutch
import 'dayjs/locale/pl';      // Polish
import 'dayjs/locale/pt';      // Portuguese
import 'dayjs/locale/pt-br';   // Portuguese (Brazil)
import 'dayjs/locale/ro';      // Romanian
import 'dayjs/locale/ru';      // Russian
import 'dayjs/locale/sk';      // Slovak
import 'dayjs/locale/sq';      // Albanian
import 'dayjs/locale/sr';      // Serbian
import 'dayjs/locale/sv';      // Swedish
import 'dayjs/locale/th';      // Thai
import 'dayjs/locale/tr';      // Turkish
import 'dayjs/locale/uk';      // Ukrainian
import 'dayjs/locale/ur';      // Urdu
import 'dayjs/locale/uz';      // Uzbek
import 'dayjs/locale/vi';      // Vietnamese
import 'dayjs/locale/zh';      // Chinese (Simplified)
import 'dayjs/locale/zh-cn';   // Chinese (China)
import 'dayjs/locale/zh-tw';   // Chinese (Traditional)

import localizedFormat from 'dayjs/plugin/localizedFormat';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(localizedFormat);
dayjs.extend(relativeTime);

// Language to dayjs locale mapping - Updated to match actual project locales
const LOCALE_MAP: Record<string, string> = {
  // Core languages from project
  'ar': 'ar',           // Arabic
  'az': 'az',           // Azerbaijani
  'bg': 'bg',           // Bulgarian
  'bs': 'bs',           // Bosnian
  'cs': 'cs',           // Czech
  'da': 'da',           // Danish
  'de': 'de',           // German
  'el': 'el',           // Greek
  'en': 'en',           // English
  'es': 'es',           // Spanish
  'es-419': 'es',       // Spanish (Latin America)
  'es-ES': 'es',        // Spanish (Spain)
  'et': 'et',           // Estonian
  'fa': 'fa',           // Persian/Farsi
  'fi': 'fi',           // Finnish
  'fil': 'en',          // Filipino - fallback to English
  'fr': 'fr',           // French
  'he': 'he',           // Hebrew
  'hi': 'hi',           // Hindi
  'hr': 'hr',           // Croatian
  'hu': 'hu',           // Hungarian
  'hy-AM': 'hy-am',     // Armenian
  'id': 'id',           // Indonesian
  'it': 'it',           // Italian
  'ja': 'ja',           // Japanese
  'ka': 'ka',           // Georgian
  'kk': 'kk',           // Kazakh
  'kmr': 'en',          // Kurdish - fallback to English
  'ko': 'ko',           // Korean
  'ky': 'ky',           // Kyrgyz
  'lt': 'lt',           // Lithuanian
  'lv': 'lv',           // Latvian
  'mk': 'mk',           // Macedonian
  'ms': 'ms',           // Malay
  'nb': 'nb',           // Norwegian Bokmål
  'nl': 'nl',           // Dutch
  'pl': 'pl',           // Polish
  'pt': 'pt',           // Portuguese
  'pt-BR': 'pt-br',     // Portuguese (Brazil)
  'pt-br': 'pt-br',     // Portuguese (Brazil) - alternative
  'pt-PT': 'pt',        // Portuguese (Portugal)
  'ro': 'ro',           // Romanian
  'ru': 'ru',           // Russian
  'sk': 'sk',           // Slovak
  'sq': 'sq',           // Albanian
  'sr-CS': 'sr',        // Serbian
  'sv-SE': 'sv',        // Swedish
  'th': 'th',           // Thai
  'tr': 'tr',           // Turkish
  'uk': 'uk',           // Ukrainian
  'ur-PK': 'ur',        // Urdu
  'uz': 'uz',           // Uzbek
  'vi': 'vi',           // Vietnamese
  'vls-BE': 'nl',       // West Flemish - fallback to Dutch
  'zh': 'zh',           // Chinese (Simplified)
  'zh-CN': 'zh-cn',     // Chinese (China)
  'zh-Hant': 'zh-tw',   // Chinese (Traditional)
};

// Date format patterns by language - Updated with all project locales
const DATE_FORMATS: Record<string, string> = {
  'ar': 'D MMMM، YYYY',                    // Arabic: ١٥ مارس، ٢٠٢٤
  'az': 'D MMMM YYYY',                     // Azerbaijani: 15 mart 2024
  'bg': 'D MMMM YYYY [г.]',                // Bulgarian: 15 март 2024 г.
  'bs': 'D. MMMM YYYY.',                   // Bosnian: 15. mart 2024.
  'cs': 'D. MMMM YYYY',                    // Czech: 15. března 2024
  'da': 'D. MMMM YYYY',                    // Danish: 15. marts 2024
  'de': 'D. MMMM YYYY',                    // German: 15. März 2024
  'el': 'D MMMM YYYY',                     // Greek: 15 Μαρτίου 2024
  'en': 'MMMM D, YYYY',                    // English: March 15, 2024
  'es': 'D [de] MMMM [de] YYYY',           // Spanish: 15 de marzo de 2024
  'es-419': 'D [de] MMMM [de] YYYY',       // Spanish (Latin America)
  'es-ES': 'D [de] MMMM [de] YYYY',        // Spanish (Spain)
  'et': 'D. MMMM YYYY',                    // Estonian: 15. märts 2024
  'fa': 'D MMMM YYYY',                     // Persian: ۱۵ مارس ۲۰۲۴
  'fi': 'D. MMMM[ta] YYYY',                // Finnish: 15. maaliskuuta 2024
  'fil': 'MMMM D, YYYY',                   // Filipino: Marso 15, 2024
  'fr': 'D MMMM YYYY',                     // French: 15 mars 2024
  'he': 'D [ב]MMMM YYYY',                  // Hebrew: 15 במרץ 2024
  'hi': 'D MMMM YYYY',                     // Hindi: 15 मार्च 2024
  'hr': 'D. MMMM YYYY.',                   // Croatian: 15. ožujka 2024.
  'hu': 'YYYY. MMMM D.',                   // Hungarian: 2024. március 15.
  'hy-AM': 'D MMMM, YYYY',                 // Armenian: 15 մարտ, 2024
  'id': 'D MMMM YYYY',                     // Indonesian: 15 Maret 2024
  'it': 'D MMMM YYYY',                     // Italian: 15 marzo 2024
  'ja': 'YYYY年M月D日',                     // Japanese: 2024年3月15日
  'ka': 'D MMMM, YYYY',                    // Georgian: 15 მარტი, 2024
  'kk': 'D MMMM YYYY [ж.]',                // Kazakh: 15 наурыз 2024 ж.
  'kmr': 'MMMM D, YYYY',                   // Kurdish: March 15, 2024
  'ko': 'YYYY년 M월 D일',                   // Korean: 2024년 3월 15일
  'ky': 'D MMMM YYYY [ж.]',                // Kyrgyz: 15 март 2024 ж.
  'lt': 'YYYY [m.] MMMM D [d.]',           // Lithuanian: 2024 m. kovo 15 d.
  'lv': 'YYYY. [gada] D. MMMM',            // Latvian: 2024. gada 15. marts
  'mk': 'D MMMM YYYY [г.]',                // Macedonian: 15 март 2024 г.
  'ms': 'D MMMM YYYY',                     // Malay: 15 Mac 2024
  'nb': 'D. MMMM YYYY',                    // Norwegian: 15. mars 2024
  'nl': 'D MMMM YYYY',                     // Dutch: 15 maart 2024
  'pl': 'D MMMM YYYY',                     // Polish: 15 marca 2024
  'pt': 'D [de] MMMM [de] YYYY',           // Portuguese: 15 de março de 2024
  'pt-BR': 'D [de] MMMM [de] YYYY',        // Portuguese (Brazil): 15 de março de 2024
  'pt-br': 'D [de] MMMM [de] YYYY',        // Portuguese (Brazil) - alternative
  'pt-PT': 'D [de] MMMM [de] YYYY',        // Portuguese (Portugal): 15 de março de 2024
  'ro': 'D MMMM YYYY',                     // Romanian: 15 martie 2024
  'ru': 'D MMMM YYYY [г.]',                // Russian: 15 марта 2024 г.
  'sk': 'D. MMMM YYYY',                    // Slovak: 15. marca 2024
  'sq': 'D MMMM YYYY',                     // Albanian: 15 mars 2024
  'sr-CS': 'D. MMMM YYYY.',                // Serbian: 15. март 2024.
  'sv-SE': 'D MMMM YYYY',                  // Swedish: 15 mars 2024
  'th': 'D MMMM YYYY',                     // Thai: 15 มีนาคม 2024
  'tr': 'D MMMM YYYY',                     // Turkish: 15 Mart 2024
  'uk': 'D MMMM YYYY [р.]',                // Ukrainian: 15 березня 2024 р.
  'ur-PK': 'D MMMM، YYYY',                  // Urdu: 15 مارچ، 2024
  'uz': 'D MMMM, YYYY',                    // Uzbek: 15 mart, 2024
  'vi': 'D MMMM, YYYY',                    // Vietnamese: 15 tháng 3, 2024
  'vls-BE': 'D MMMM YYYY',                 // West Flemish: 15 maart 2024
  'zh': 'YYYY年M月D日',                     // Chinese (Simplified): 2024年3月15日
  'zh-CN': 'YYYY年M月D日',                  // Chinese (China): 2024年3月15日
  'zh-Hant': 'YYYY年M月D日',                // Chinese (Traditional): 2024年3月15日
};

// Short date formats for compact display
const SHORT_DATE_FORMATS: Record<string, string> = {
  'ar': 'D/M/YYYY',                        // Arabic: ١٥/٣/٢٠٢٤
  'az': 'DD.MM.YYYY',                      // Azerbaijani: 15.03.2024
  'bg': 'D.M.YYYY [г.]',                   // Bulgarian: 15.3.2024 г.
  'bs': 'D.M.YYYY.',                       // Bosnian: 15.3.2024.
  'cs': 'D.M.YYYY',                        // Czech: 15.3.2024
  'da': 'D/M-YYYY',                        // Danish: 15/3-2024
  'de': 'DD.MM.YYYY',                      // German: 15.03.2024
  'el': 'D/M/YYYY',                        // Greek: 15/3/2024
  'en': 'M/D/YYYY',                        // English: 3/15/2024
  'es': 'D/M/YYYY',                        // Spanish: 15/3/2024
  'es-419': 'D/M/YYYY',                    // Spanish (Latin America)
  'es-ES': 'D/M/YYYY',                     // Spanish (Spain)
  'et': 'D.M.YYYY',                        // Estonian: 15.3.2024
  'fa': 'YYYY/M/D',                        // Persian: ۲۰۲۴/۳/۱��
  'fi': 'D.M.YYYY',                        // Finnish: 15.3.2024
  'fil': 'M/D/YYYY',                       // Filipino: 3/15/2024
  'fr': 'DD/MM/YYYY',                      // French: 15/03/2024
  'he': 'D.M.YYYY',                        // Hebrew: 15.3.2024
  'hi': 'D/M/YYYY',                        // Hindi: 15/3/2024
  'hr': 'D.M.YYYY.',                       // Croatian: 15.3.2024.
  'hu': 'YYYY.MM.DD.',                     // Hungarian: 2024.03.15.
  'hy-AM': 'DD.MM.YYYY',                   // Armenian: 15.03.2024
  'id': 'D/M/YYYY',                        // Indonesian: 15/3/2024
  'it': 'DD/MM/YYYY',                      // Italian: 15/03/2024
  'ja': 'YYYY/M/D',                        // Japanese: 2024/3/15
  'ka': 'DD.MM.YYYY',                      // Georgian: 15.03.2024
  'kk': 'DD.MM.YYYY',                      // Kazakh: 15.03.2024
  'kmr': 'M/D/YYYY',                       // Kurdish: 3/15/2024
  'ko': 'YYYY.M.D.',                       // Korean: 2024.3.15.
  'ky': 'DD.MM.YYYY',                      // Kyrgyz: 15.03.2024
  'lt': 'YYYY-MM-DD',                      // Lithuanian: 2024-03-15
  'lv': 'DD.MM.YYYY.',                     // Latvian: 15.03.2024.
  'mk': 'DD.MM.YYYY',                      // Macedonian: 15.03.2024
  'ms': 'D/M/YYYY',                        // Malay: 15/3/2024
  'nb': 'DD.MM.YYYY',                      // Norwegian: 15.03.2024
  'nl': 'D-M-YYYY',                        // Dutch: 15-3-2024
  'pl': 'DD.MM.YYYY',                      // Polish: 15.03.2024
  'pt': 'DD/MM/YYYY',                      // Portuguese: 15/03/2024
  'pt-BR': 'DD/MM/YYYY',                   // Portuguese (Brazil): 15/03/2024
  'pt-br': 'DD/MM/YYYY',                   // Portuguese (Brazil) - alternative
  'pt-PT': 'DD/MM/YYYY',                   // Portuguese (Portugal): 15/03/2024
  'ro': 'DD.MM.YYYY',                      // Romanian: 15.03.2024
  'ru': 'DD.MM.YYYY',                      // Russian: 15.03.2024
  'sk': 'D.M.YYYY',                        // Slovak: 15.3.2024
  'sq': 'DD.MM.YYYY',                      // Albanian: 15.03.2024
  'sr-CS': 'DD.MM.YYYY.',                  // Serbian: 15.03.2024.
  'sv-SE': 'YYYY-MM-DD',                   // Swedish: 2024-03-15
  'th': 'D/M/YYYY',                        // Thai: 15/3/2024
  'tr': 'DD.MM.YYYY',                      // Turkish: 15.03.2024
  'uk': 'DD.MM.YYYY',                      // Ukrainian: 15.03.2024
  'ur-PK': 'DD/MM/YYYY',                   // Urdu: 15/03/2024
  'uz': 'DD.MM.YYYY',                      // Uzbek: 15.03.2024
  'vi': 'DD/MM/YYYY',                      // Vietnamese: 15/03/2024
  'vls-BE': 'D-M-YYYY',                    // West Flemish: 15-3-2024
  'zh': 'YYYY/M/D',                        // Chinese (Simplified): 2024/3/15
  'zh-CN': 'YYYY/M/D',                     // Chinese (China): 2024/3/15
  'zh-Hant': 'YYYY/M/D',                   // Chinese (Traditional): 2024/3/15
};

/**
 * Format date according to the current language/locale
 * @param date - Date string or Date object
 * @param language - Language code (e.g., 'en', 'de', 'fr')
 * @param format - Optional custom format string
 * @returns Formatted date string
 */
export function formatDate(
  date: string | Date | null | undefined,
  language: string = 'en',
  format?: string
): string {
  if (!date) return 'N/A';

  try {
    const locale = LOCALE_MAP[language] || 'en';
    const dateFormat = format || DATE_FORMATS[language] || DATE_FORMATS['en'];
    
    return dayjs(date).locale(locale).format(dateFormat);
  } catch (error) {
    console.warn('Date formatting error:', error);
    return dayjs(date).format('MMMM D, YYYY'); // Fallback to English format
  }
}

/**
 * Format date in short format according to language
 * @param date - Date string or Date object
 * @param language - Language code
 * @returns Short formatted date string
 */
export function formatShortDate(
  date: string | Date | null | undefined,
  language: string = 'en'
): string {
  if (!date) return 'N/A';

  try {
    const locale = LOCALE_MAP[language] || 'en';
    const dateFormat = SHORT_DATE_FORMATS[language] || SHORT_DATE_FORMATS['en'];
    
    return dayjs(date).locale(locale).format(dateFormat);
  } catch (error) {
    console.warn('Short date formatting error:', error);
    return dayjs(date).format('M/D/YYYY'); // Fallback to English short format
  }
}

/**
 * Format date with relative time (e.g., "2 days ago")
 * @param date - Date string or Date object
 * @param language - Language code
 * @returns Relative time string
 */
export function formatRelativeDate(
  date: string | Date | null | undefined,
  language: string = 'en'
): string {
  if (!date) return 'N/A';

  try {
    const locale = LOCALE_MAP[language] || 'en';
    return dayjs(date).locale(locale).fromNow();
  } catch (error) {
    console.warn('Relative date formatting error:', error);
    return dayjs(date).fromNow(); // Fallback
  }
}

/**
 * Format date and time according to language
 * @param date - Date string or Date object
 * @param language - Language code
 * @param includeTime - Whether to include time
 * @param use24Hour - Whether to use 24-hour format (default: true for most locales)
 * @returns Formatted date and time string
 */
export function formatDateTime(
  date: string | Date | null | undefined,
  language: string = 'en',
  includeTime: boolean = false,
  use24Hour: boolean = true
): string {
  if (!date) return 'N/A';

  try {
    const locale = LOCALE_MAP[language] || 'en';
    const baseFormat = DATE_FORMATS[language] || DATE_FORMATS['en'];
    
    let timeFormat = '';
    if (includeTime) {
      // Some languages prefer 12-hour format
      const prefer12Hour = ['en', 'fil'].includes(language);
      if (prefer12Hour && !use24Hour) {
        timeFormat = ', h:mm A';
      } else {
        timeFormat = ', HH:mm';
      }
    }
    
    const format = `${baseFormat}${timeFormat}`;
    
    return dayjs(date).locale(locale).format(format);
  } catch (error) {
    console.warn('DateTime formatting error:', error);
    const fallbackFormat = includeTime ? 'MMMM D, YYYY, HH:mm' : 'MMMM D, YYYY';
    return dayjs(date).format(fallbackFormat);
  }
}

/**
 * Get localized month names
 * @param language - Language code
 * @returns Array of month names
 */
export function getLocalizedMonths(language: string = 'en'): string[] {
  const locale = LOCALE_MAP[language] || 'en';
  const months: string[] = [];
  
  try {
    for (let i = 0; i < 12; i++) {
      months.push(dayjs().locale(locale).month(i).format('MMMM'));
    }
  } catch (error) {
    console.warn('Month localization error:', error);
    // Fallback to English months
    for (let i = 0; i < 12; i++) {
      months.push(dayjs().locale('en').month(i).format('MMMM'));
    }
  }
  
  return months;
}

/**
 * Get localized day names
 * @param language - Language code
 * @returns Array of day names
 */
export function getLocalizedDays(language: string = 'en'): string[] {
  const locale = LOCALE_MAP[language] || 'en';
  const days: string[] = [];
  
  try {
    for (let i = 0; i < 7; i++) {
      days.push(dayjs().locale(locale).day(i).format('dddd'));
    }
  } catch (error) {
    console.warn('Day localization error:', error);
    // Fallback to English days
    for (let i = 0; i < 7; i++) {
      days.push(dayjs().locale('en').day(i).format('dddd'));
    }
  }
  
  return days;
}

/**
 * Get short localized day names
 * @param language - Language code
 * @returns Array of short day names
 */
export function getLocalizedShortDays(language: string = 'en'): string[] {
  const locale = LOCALE_MAP[language] || 'en';
  const days: string[] = [];
  
  try {
    for (let i = 0; i < 7; i++) {
      days.push(dayjs().locale(locale).day(i).format('ddd'));
    }
  } catch (error) {
    console.warn('Short day localization error:', error);
    // Fallback to English short days
    for (let i = 0; i < 7; i++) {
      days.push(dayjs().locale('en').day(i).format('ddd'));
    }
  }
  
  return days;
}

/**
 * Check if a language is RTL (Right-to-Left)
 * @param language - Language code
 * @returns Boolean indicating if language is RTL
 */
export function isRTLLanguage(language: string): boolean {
  const rtlLanguages = ['ar', 'he', 'fa', 'ur-PK'];
  return rtlLanguages.includes(language);
}

/**
 * Get all supported languages
 * @returns Array of supported language codes
 */
export function getSupportedLanguages(): string[] {
  return Object.keys(LOCALE_MAP);
}

/**
 * Check if a language is supported
 * @param language - Language code to check
 * @returns Boolean indicating if language is supported
 */
export function isLanguageSupported(language: string): boolean {
  return language in LOCALE_MAP;
}

export default formatDate;