export type SupportedLocale =
  | "en"
  | "es"
  | "de"
  | "no"
  | "zh"
  | "ur"
  | "fr"
  | "ar"
  | "pt"
  | "hi"
  | "ja"
  | "tr";

export interface LocaleMeta {
  code: SupportedLocale;
  name: string;
  nativeName: string;
  dir: "ltr" | "rtl";
  flag: string;
}

export const LANG_COOKIE_NAME = "toolspace_lang";
export const GEO_COOKIE_NAME = "toolspace_geo_lang";

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: "en", name: "English", nativeName: "English", dir: "ltr", flag: "EN" },
  { code: "es", name: "Spanish", nativeName: "Español", dir: "ltr", flag: "ES" },
  { code: "de", name: "German", nativeName: "Deutsch", dir: "ltr", flag: "DE" },
  { code: "no", name: "Norwegian", nativeName: "Norsk", dir: "ltr", flag: "NO" },
  { code: "zh", name: "Chinese", nativeName: "中文", dir: "ltr", flag: "ZH" },
  { code: "ur", name: "Urdu", nativeName: "اردو", dir: "rtl", flag: "UR" },
  { code: "fr", name: "French", nativeName: "Français", dir: "ltr", flag: "FR" },
  { code: "ar", name: "Arabic", nativeName: "العربية", dir: "rtl", flag: "AR" },
  { code: "pt", name: "Portuguese", nativeName: "Português", dir: "ltr", flag: "PT" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", dir: "ltr", flag: "HI" },
  { code: "ja", name: "Japanese", nativeName: "日本語", dir: "ltr", flag: "JA" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", dir: "ltr", flag: "TR" },
];

export const LOCALE_MAP: Record<SupportedLocale, LocaleMeta> = Object.fromEntries(
  SUPPORTED_LOCALES.map((l) => [l.code, l])
) as Record<SupportedLocale, LocaleMeta>;

const COUNTRY_TO_LOCALE: Record<string, SupportedLocale> = {
  // Spanish-speaking
  ES: "es",
  MX: "es",
  AR: "es",
  CO: "es",
  CL: "es",
  PE: "es",
  VE: "es",
  EC: "es",
  // German-speaking
  DE: "de",
  AT: "de",
  CH: "de",
  LI: "de",
  // Norwegian-speaking
  NO: "no",
  SJ: "no",
  // Chinese-speaking
  CN: "zh",
  TW: "zh",
  HK: "zh",
  MO: "zh",
  // Urdu-speaking
  PK: "ur",
  // French-speaking
  FR: "fr",
  BE: "fr",
  LU: "fr",
  MC: "fr",
  // Arabic-speaking
  SA: "ar",
  AE: "ar",
  EG: "ar",
  QA: "ar",
  KW: "ar",
  BH: "ar",
  OM: "ar",
  JO: "ar",
  MA: "ar",
  // Portuguese-speaking
  PT: "pt",
  BR: "pt",
  // Hindi-speaking
  IN: "hi",
  // Japanese-speaking
  JP: "ja",
  // Turkish-speaking
  TR: "tr",
};

export function isSupportedLocale(value: string | null | undefined): value is SupportedLocale {
  if (!value) return false;
  return value in LOCALE_MAP;
}

export function normalizeLanguageTag(tag: string | null | undefined): SupportedLocale | null {
  if (!tag) return null;
  const base = tag.trim().toLowerCase().split(/[-_]/)[0];
  if (base === "nb" || base === "nn") return "no";
  return isSupportedLocale(base) ? base : null;
}

export function detectLocaleFromHeaders(
  countryCode: string | null | undefined,
  acceptLanguage: string | null | undefined
): SupportedLocale {
  // 1. Country code from Vercel / Cloudflare GeoIP header takes priority for regional matching
  if (countryCode) {
    const upper = countryCode.trim().toUpperCase();
    if (upper in COUNTRY_TO_LOCALE) {
      return COUNTRY_TO_LOCALE[upper];
    }
  }

  // 2. Fallback to Accept-Language header
  if (acceptLanguage) {
    const parts = acceptLanguage.split(",");
    for (const part of parts) {
      const lang = part.split(";")[0]?.trim();
      const matched = normalizeLanguageTag(lang);
      if (matched) return matched;
    }
  }

  return "en";
}

export interface UiDictionary {
  nav: {
    allTools: string;
    categories: string;
    popularTools: string;
    guides: string;
    about: string;
    searchPlaceholder: string;
    viewDirectory: string;
    activeCategories: string;
    browseAll: string;
    language: string;
    skipToContent: string;
  };
  footer: {
    tagline: string;
    toolCategories: string;
    allToolsDirectory: string;
    platform: string;
    legalPolicies: string;
    allRightsReserved: string;
    support: string;
  };
}

const DICTIONARIES: Record<SupportedLocale, UiDictionary> = {
  en: {
    nav: {
      allTools: "All Tools",
      categories: "Categories",
      popularTools: "Popular Tools",
      guides: "Guides",
      about: "About",
      searchPlaceholder: "Search tools...",
      viewDirectory: "View directory",
      activeCategories: "Active Categories",
      browseAll: "Browse all",
      language: "Language",
      skipToContent: "Skip to main content",
    },
    footer: {
      tagline:
        "Free, fast, browser-accessible online utilities with no mandatory registration or paywalls.",
      toolCategories: "Tool Categories",
      allToolsDirectory: "All Tools Directory",
      platform: "Platform",
      legalPolicies: "Legal & Policies",
      allRightsReserved: "All rights reserved.",
      support: "Support",
    },
  },
  es: {
    nav: {
      allTools: "Todas las herramientas",
      categories: "Categorías",
      popularTools: "Populares",
      guides: "Guías",
      about: "Acerca de",
      searchPlaceholder: "Buscar herramientas...",
      viewDirectory: "Ver directorio",
      activeCategories: "Categorías activas",
      browseAll: "Ver todo",
      language: "Idioma",
      skipToContent: "Ir al contenido principal",
    },
    footer: {
      tagline:
        "Utilidades en línea gratuitas y rápidas en tu navegador, sin registro obligatorio ni muros de pago.",
      toolCategories: "Categorías",
      allToolsDirectory: "Todas las herramientas",
      platform: "Plataforma",
      legalPolicies: "Legal y políticas",
      allRightsReserved: "Todos los derechos reservados.",
      support: "Soporte",
    },
  },
  de: {
    nav: {
      allTools: "Alle Tools",
      categories: "Kategorien",
      popularTools: "Beliebte Tools",
      guides: "Ratgeber",
      about: "Über uns",
      searchPlaceholder: "Tools suchen...",
      viewDirectory: "Verzeichnis ansehen",
      activeCategories: "Aktive Kategorien",
      browseAll: "Alle anzeigen",
      language: "Sprache",
      skipToContent: "Zum Hauptinhalt springen",
    },
    footer: {
      tagline:
        "Kostenlose, schnelle Online-Tools direkt im Browser – ohne Registrierungspflicht oder Bezahlschranken.",
      toolCategories: "Tool-Kategorien",
      allToolsDirectory: "Alle Tools",
      platform: "Plattform",
      legalPolicies: "Rechtliches",
      allRightsReserved: "Alle Rechte vorbehalten.",
      support: "Support",
    },
  },
  no: {
    nav: {
      allTools: "Alle verktøy",
      categories: "Kategorier",
      popularTools: "Populære verktøy",
      guides: "Guider",
      about: "Om oss",
      searchPlaceholder: "Søk etter verktøy...",
      viewDirectory: "Se katalog",
      activeCategories: "Aktive kategorier",
      browseAll: "Se alle",
      language: "Språk",
      skipToContent: "Hopp til hovedinnhold",
    },
    footer: {
      tagline:
        "Gratis og raske nettverktøy direkte i nettleseren, uten krav om registrering eller betalingsmur.",
      toolCategories: "Verktøykategorier",
      allToolsDirectory: "Alle verktøy",
      platform: "Plattform",
      legalPolicies: "Juridisk og personvern",
      allRightsReserved: "Alle rettigheter forbeholdt.",
      support: "Kundestøtte",
    },
  },
  zh: {
    nav: {
      allTools: "全部工具",
      categories: "工具分类",
      popularTools: "热门工具",
      guides: "使用指南",
      about: "关于我们",
      searchPlaceholder: "搜索工具...",
      viewDirectory: "查看目录",
      activeCategories: "可用分类",
      browseAll: "浏览全部",
      language: "语言",
      skipToContent: "跳至主要内容",
    },
    footer: {
      tagline: "免费、快速的在线浏览器实用工具，无需注册，无付费墙。",
      toolCategories: "工具分类",
      allToolsDirectory: "全部工具目录",
      platform: "平台信息",
      legalPolicies: "法律与政策",
      allRightsReserved: "保留所有权利。",
      support: "技术支持",
    },
  },
  ur: {
    nav: {
      allTools: "تمام ٹولز",
      categories: "کیٹیگریز",
      popularTools: "مقبول ٹولز",
      guides: "رہنمائی",
      about: "ہمارے بارے میں",
      searchPlaceholder: "ٹولز تلاش کریں...",
      viewDirectory: "ڈائریکٹری دیکھیں",
      activeCategories: "فعال کیٹیگریز",
      browseAll: "سب دیکھیں",
      language: "زبان",
      skipToContent: "مرکزی مواد پر جائیں",
    },
    footer: {
      tagline:
        "مفت، تیز اور براؤزر میں چلنے والے آن لائن ٹولز، بغیر کسی لازمی رجسٹریشن یا فیس کے۔",
      toolCategories: "ٹول کیٹیگریز",
      allToolsDirectory: "تمام ٹولز ڈائریکٹری",
      platform: "پلیٹ فارم",
      legalPolicies: "قوانین اور پالیسیاں",
      allRightsReserved: "جملہ حقوق محفوظ ہیں۔",
      support: "سپورٹ",
    },
  },
  fr: {
    nav: {
      allTools: "Tous les outils",
      categories: "Catégories",
      popularTools: "Outils populaires",
      guides: "Guides",
      about: "À propos",
      searchPlaceholder: "Rechercher un outil...",
      viewDirectory: "Voir l'annuaire",
      activeCategories: "Catégories actives",
      browseAll: "Tout parcourir",
      language: "Langue",
      skipToContent: "Aller au contenu principal",
    },
    footer: {
      tagline:
        "Des utilitaires en ligne gratuits et rapides dans votre navigateur, sans inscription obligatoire ni mur payant.",
      toolCategories: "Catégories d'outils",
      allToolsDirectory: "Tous les outils",
      platform: "Plateforme",
      legalPolicies: "Mentions légales",
      allRightsReserved: "Tous droits réservés.",
      support: "Assistance",
    },
  },
  ar: {
    nav: {
      allTools: "جميع الأدوات",
      categories: "التصنيفات",
      popularTools: "الأدوات الشائعة",
      guides: "الأدلة",
      about: "من نحن",
      searchPlaceholder: "ابحث عن أداة...",
      viewDirectory: "عرض الدليل",
      activeCategories: "التصنيفات النشطة",
      browseAll: "تصفح الكل",
      language: "اللغة",
      skipToContent: "تخطي إلى المحتوى الرئيسي",
    },
    footer: {
      tagline:
        "أدوات مجانية وسريعة تعمل في المتصفح دون تسجيل إلزامي أو اشتراكات مدفوعة.",
      toolCategories: "تصنيفات الأدوات",
      allToolsDirectory: "دليل جميع الأدوات",
      platform: "المنصة",
      legalPolicies: "السياسات القانونية",
      allRightsReserved: "جميع الحقوق محفوظة.",
      support: "الدعم",
    },
  },
  pt: {
    nav: {
      allTools: "Todas as ferramentas",
      categories: "Categorias",
      popularTools: "Populares",
      guides: "Guias",
      about: "Sobre",
      searchPlaceholder: "Pesquisar ferramentas...",
      viewDirectory: "Ver diretório",
      activeCategories: "Categorias ativas",
      browseAll: "Ver tudo",
      language: "Idioma",
      skipToContent: "Ir para o conteúdo principal",
    },
    footer: {
      tagline:
        "Utilitários online gratuitos e rápidos no navegador, sem cadastro obrigatório ou paywalls.",
      toolCategories: "Categorias",
      allToolsDirectory: "Todas as ferramentas",
      platform: "Plataforma",
      legalPolicies: "Legal e políticas",
      allRightsReserved: "Todos os direitos reservados.",
      support: "Suporte",
    },
  },
  hi: {
    nav: {
      allTools: "सभी टूल्स",
      categories: "श्रेणियाँ",
      popularTools: "लोकप्रिय टूल्स",
      guides: "गाइड",
      about: "हमारे बारे में",
      searchPlaceholder: "टूल्स खोजें...",
      viewDirectory: "डायरेक्टरी देखें",
      activeCategories: "सक्रिय श्रेणियाँ",
      browseAll: "सभी देखें",
      language: "भाषा",
      skipToContent: "मुख्य सामग्री पर जाएँ",
    },
    footer: {
      tagline:
        "मुफ़्त, तेज़ और ब्राउज़र में चलने वाले ऑनलाइन टूल्स, बिना अनिवार्य रजिस्ट्रेशन या पेवॉल के।",
      toolCategories: "टूल श्रेणियाँ",
      allToolsDirectory: "सभी टूल्स डायरेक्टरी",
      platform: "प्लेटफ़ॉर्म",
      legalPolicies: "कानूनी और नीतियाँ",
      allRightsReserved: "सर्वाधिकार सुरक्षित।",
      support: "सहायता",
    },
  },
  ja: {
    nav: {
      allTools: "すべてのツール",
      categories: "カテゴリー",
      popularTools: "人気ツール",
      guides: "ガイド",
      about: "概要",
      searchPlaceholder: "ツールを検索...",
      viewDirectory: "一覧を見る",
      activeCategories: "カテゴリー",
      browseAll: "すべて見る",
      language: "言語",
      skipToContent: "メインコンテンツへ",
    },
    footer: {
      tagline:
        "登録不要・完全無料でブラウザからすぐ使える高速オンラインツール集。",
      toolCategories: "カテゴリー",
      allToolsDirectory: "すべてのツール",
      platform: "プラットフォーム",
      legalPolicies: "規約とポリシー",
      allRightsReserved: "All rights reserved.",
      support: "サポート",
    },
  },
  tr: {
    nav: {
      allTools: "Tüm Araçlar",
      categories: "Kategoriler",
      popularTools: "Popüler Araçlar",
      guides: "Rehberler",
      about: "Hakkında",
      searchPlaceholder: "Araç ara...",
      viewDirectory: "Dizini gör",
      activeCategories: "Aktif Kategoriler",
      browseAll: "Tümünü gör",
      language: "Dil",
      skipToContent: "Ana içeriğe geç",
    },
    footer: {
      tagline:
        "Zorunlu kayıt veya ödeme duvarı olmadan tarayıcıda çalışan ücretsiz ve hızlı çevrimiçi araçlar.",
      toolCategories: "Araç Kategorileri",
      allToolsDirectory: "Tüm Araçlar Dizini",
      platform: "Platform",
      legalPolicies: "Yasal ve Politikalar",
      allRightsReserved: "Tüm hakları saklıdır.",
      support: "Destek",
    },
  },
};

export function getDictionary(locale: SupportedLocale): UiDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}
