export type Locale = "en" | "fa";

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"] as const;

export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function normalizeUnicodeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function formatDisplayDigits(value: string, locale: Locale): string {
  return locale === "fa" ? toPersianDigits(value) : value;
}

export interface Dictionary {
  brandName: string;
  headline: string;
  subtitle: string;
  fromLabel: string;
  toLabel: string;
  popularBases: string;
  allBases: string;
  inputPlaceholder: (base: number) => string;
  clearInput: string;
  readyForInput: (baseName: string) => string;
  validValue: (baseName: string) => string;
  swapBases: string;
  copyResult: string;
  copy: string;
  copied: string;
  copyFailed: string;
  nothingToCopy: string;
  resultPlaceholder: string;
  truncatedNote: (digits: number) => string;
  examplesLabel: string;
  showSteps: string;
  enterValidForSteps: string;
  footerAudience: string;
  createdBy: string;
  authorName: string;
  githubLabel: string;
  githubAriaLabel: string;
  languageButtonLabel: string;
  switchLanguageLabel: string;
  toggleThemeLight: string;
  toggleThemeDark: string;
  toggleTheme: string;
  baseDisplay: (base: number, name: string) => string;
  baseWithNumber: (base: number, name: string) => string;
}

const PERSIAN_BASE_NAMES: Record<number, string> = {
  2: "دودویی",
  3: "سه‌سویی",
  8: "هشت‌هشتی",
  10: "ده‌دهی",
  12: "دوازده‌دهی",
  16: "شانزده‌شانزدهی",
};

export function getLocalizedBaseName(
  base: number,
  englishName: string,
  locale: Locale,
): string {
  if (locale === "en") return englishName;
  return PERSIAN_BASE_NAMES[base] ?? `مبنای ${toPersianDigits(base)}`;
}

export function getLocalizedBaseShortLabel(
  base: number,
  englishShortLabel: string,
  locale: Locale,
): string {
  if (locale === "en") return englishShortLabel;
  return toPersianDigits(base);
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    brandName: "Radix",
    headline: "Convert between number systems.",
    subtitle: "A simple, fast, and precise number base converter.",
    fromLabel: "From",
    toLabel: "To",
    popularBases: "Popular bases",
    allBases: "All bases (2–36)",
    inputPlaceholder: (base) => `Enter Base ${base} number...`,
    clearInput: "Clear input",
    readyForInput: (baseName) => `Ready for ${baseName} input`,
    validValue: (baseName) => `Valid ${baseName} value`,
    swapBases: "Swap source and destination bases",
    copyResult: "Copy converted result",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Copy failed",
    nothingToCopy: "Nothing to copy",
    resultPlaceholder: "Result will appear here",
    truncatedNote: (digits) => `Truncated at ${digits} fractional digits`,
    examplesLabel: "Examples:",
    showSteps: "Show conversion steps",
    enterValidForSteps:
      "Enter a valid number above to see the step-by-step conversion.",
    footerAudience: "Built with care for students and developers.",
    createdBy: "Created by",
    authorName: "Parsa Naderi",
    githubLabel: "GitHub",
    githubAriaLabel: "View Radix on GitHub",
    languageButtonLabel: "فارسی",
    switchLanguageLabel: "Switch to Persian (فارسی)",
    toggleThemeLight: "Switch to light theme",
    toggleThemeDark: "Switch to dark theme",
    toggleTheme: "Toggle theme",
    baseDisplay: (base, name) =>
      name.startsWith("Base ") ? name : `${name} — Base ${base}`,
    baseWithNumber: (base, name) =>
      name.startsWith("Base ") ? name : `${name} (Base ${base})`,
  },
  fa: {
    brandName: "رادیکس",
    headline: "تبدیل بین دستگاه‌های عددی.",
    subtitle: "مبدل ساده، سریع و دقیق مبنای اعداد.",
    fromLabel: "از مبنا",
    toLabel: "به مبنا",
    popularBases: "مبناهای پرکاربرد",
    allBases: "همه مبناها (۲ تا ۳۶)",
    inputPlaceholder: (base) =>
      `عدد در مبنای ${toPersianDigits(base)} را وارد کنید...`,
    clearInput: "پاک کردن ورودی",
    readyForInput: (baseName) => `آماده برای ورودی ${baseName}`,
    validValue: (baseName) => `مقدار معتبر ${baseName}`,
    swapBases: "جابجایی مبنای مبدأ و مقصد",
    copyResult: "کپی نتیجه تبدیل",
    copy: "کپی",
    copied: "کپی شد",
    copyFailed: "خطا در کپی",
    nothingToCopy: "مقداری برای کپی نیست",
    resultPlaceholder: "نتیجه اینجا نمایش داده می‌شود",
    truncatedNote: (digits) =>
      `کوتاه‌شده در ${toPersianDigits(digits)} رقم اعشار`,
    examplesLabel: "مثال‌ها:",
    showSteps: "نمایش مراحل تبدیل",
    enterValidForSteps:
      "برای مشاهده مراحل تبدیل، یک عدد معتبر در بالا وارد کنید.",
    footerAudience: "ساخته شده با دقت برای دانشجویان و توسعه‌دهندگان.",
    createdBy: "ساخته شده توسط",
    authorName: "پارسا نادری",
    githubLabel: "گیت‌هاب",
    githubAriaLabel: "مشاهده رادیکس در گیت‌هاب",
    languageButtonLabel: "انگلیسی",
    switchLanguageLabel: "تغییر زبان به انگلیسی",
    toggleThemeLight: "تغییر به پوسته روشن",
    toggleThemeDark: "تغییر به پوسته تیره",
    toggleTheme: "تغییر پوسته",
    baseDisplay: (base, name) =>
      name.startsWith("مبنای ")
        ? name
        : `${name} — مبنای ${toPersianDigits(base)}`,
    baseWithNumber: (base, name) =>
      name.startsWith("مبنای ")
        ? name
        : `${name} (مبنای ${toPersianDigits(base)})`,
  },
};
