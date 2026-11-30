export interface LanguageOption {
  code: string;
  shortLabel: string;
  englishName: string;
  nativeName: string;
  flag: string;
  region: "India" | "International";
}

const RAW_LANGUAGES: LanguageOption[] = [
  // International & Global
  { code: "ar", shortLabel: "AR", englishName: "Arabic", nativeName: "العربية", flag: "🇦🇪", region: "International" },
  { code: "zh", shortLabel: "ZH", englishName: "Chinese", nativeName: "中文", flag: "🇨🇳", region: "International" },
  { code: "en", shortLabel: "English", englishName: "English", nativeName: "English", flag: "🌐", region: "International" },
  { code: "fr", shortLabel: "FR", englishName: "French", nativeName: "Français", flag: "🇫🇷", region: "International" },
  { code: "de", shortLabel: "DE", englishName: "German", nativeName: "Deutsch", flag: "🇩🇪", region: "International" },
  { code: "id", shortLabel: "ID", englishName: "Indonesian", nativeName: "Bahasa Indonesia", flag: "🇮🇩", region: "International" },
  { code: "it", shortLabel: "IT", englishName: "Italian", nativeName: "Italiano", flag: "🇮🇹", region: "International" },
  { code: "ja", shortLabel: "JA", englishName: "Japanese", nativeName: "日本語", flag: "🇯🇵", region: "International" },
  { code: "ko", shortLabel: "KO", englishName: "Korean", nativeName: "한국어", flag: "🇰🇷", region: "International" },
  { code: "ms", shortLabel: "MS", englishName: "Malay", nativeName: "Bahasa Melayu", flag: "🇲🇾", region: "International" },
  { code: "fa", shortLabel: "FA", englishName: "Persian", nativeName: "فارسی", flag: "🇮🇷", region: "International" },
  { code: "pt", shortLabel: "PT", englishName: "Portuguese", nativeName: "Português", flag: "🇵🇹", region: "International" },
  { code: "ru", shortLabel: "RU", englishName: "Russian", nativeName: "Русский", flag: "🇷🇺", region: "International" },
  { code: "es", shortLabel: "ES", englishName: "Spanish", nativeName: "Español", flag: "🇪🇸", region: "International" },
  { code: "th", shortLabel: "TH", englishName: "Thai", nativeName: "ไทย", flag: "🇹🇭", region: "International" },
  { code: "tr", shortLabel: "TR", englishName: "Turkish", nativeName: "Türkçe", flag: "🇹🇷", region: "International" },
  { code: "vi", shortLabel: "VI", englishName: "Vietnamese", nativeName: "Tiếng Việt", flag: "🇻🇳", region: "International" },

  // All 22 Scheduled Indian Languages
  { code: "as", shortLabel: "AS", englishName: "Assamese", nativeName: "অসমীয়া", flag: "🇮🇳", region: "India" },
  { code: "bn", shortLabel: "BN", englishName: "Bengali", nativeName: "বাংলা", flag: "🇮🇳", region: "India" },
  { code: "brx", shortLabel: "BRX", englishName: "Bodo", nativeName: "बड़ो", flag: "🇮🇳", region: "India" },
  { code: "doi", shortLabel: "DOI", englishName: "Dogri", nativeName: "डोगरी", flag: "🇮🇳", region: "India" },
  { code: "gu", shortLabel: "GU", englishName: "Gujarati", nativeName: "ગુજરાતી", flag: "🇮🇳", region: "India" },
  { code: "hi", shortLabel: "HI", englishName: "Hindi", nativeName: "हिंदी", flag: "🇮🇳", region: "India" },
  { code: "kn", shortLabel: "KN", englishName: "Kannada", nativeName: "ಕನ್ನಡ", flag: "🇮🇳", region: "India" },
  { code: "ks", shortLabel: "KS", englishName: "Kashmiri", nativeName: "कॉशुर", flag: "🇮🇳", region: "India" },
  { code: "kok", shortLabel: "KOK", englishName: "Konkani", nativeName: "कोंकणी", flag: "🇮🇳", region: "India" },
  { code: "mai", shortLabel: "MAI", englishName: "Maithili", nativeName: "मैथिली", flag: "🇮🇳", region: "India" },
  { code: "ml", shortLabel: "ML", englishName: "Malayalam", nativeName: "മലയാളം", flag: "🇮🇳", region: "India" },
  { code: "mni", shortLabel: "MNI", englishName: "Manipuri", nativeName: "মৈতৈলোন্", flag: "🇮🇳", region: "India" },
  { code: "mr", shortLabel: "MR", englishName: "Marathi", nativeName: "मराठी", flag: "🇮🇳", region: "India" },
  { code: "ne", shortLabel: "NE", englishName: "Nepali", nativeName: "नेपाली", flag: "🇮🇳", region: "India" },
  { code: "or", shortLabel: "OR", englishName: "Odia", nativeName: "ଓଡ଼ିଆ", flag: "🇮🇳", region: "India" },
  { code: "pa", shortLabel: "PA", englishName: "Punjabi", nativeName: "ਪੰਜਾਬੀ", flag: "🇮🇳", region: "India" },
  { code: "sa", shortLabel: "SA", englishName: "Sanskrit", nativeName: "संस्कृतम्", flag: "🇮🇳", region: "India" },
  { code: "sat", shortLabel: "SAT", englishName: "Santali", nativeName: "ᱥᱟᱱᱛᱟᱲᱤ", flag: "🇮🇳", region: "India" },
  { code: "sd", shortLabel: "SD", englishName: "Sindhi", nativeName: "सिन्धी", flag: "🇮🇳", region: "India" },
  { code: "ta", shortLabel: "TA", englishName: "Tamil", nativeName: "தமிழ்", flag: "🇮🇳", region: "India" },
  { code: "te", shortLabel: "TE", englishName: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳", region: "India" },
  { code: "ur", shortLabel: "UR", englishName: "Urdu", nativeName: "اردو", flag: "🇮🇳", region: "India" },
];

export const CAREERMAP_LANGUAGES: LanguageOption[] = [...RAW_LANGUAGES].sort((a, b) =>
  a.englishName.localeCompare(b.englishName, "en")
);

export function getLanguageOption(code: string): LanguageOption {
  return (
    CAREERMAP_LANGUAGES.find((l) => l.code === code) ||
    CAREERMAP_LANGUAGES.find((l) => l.code === "en") ||
    CAREERMAP_LANGUAGES[0]
  );
}
