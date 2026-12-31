export const adminContentLanguages = ["en", "ru"] as const;

export type AdminContentLanguage = (typeof adminContentLanguages)[number];

export type AdminLanguageOption = {
  label: string;
  value: AdminContentLanguage;
  displayCode: string;
  flagUrl: string;
};

export const adminLanguageOptions: AdminLanguageOption[] = [
  {
    label: "English",
    value: "en",
    displayCode: "EN",
    flagUrl: "https://flagcdn.com/gb.svg",
  },
  {
    label: "German",
    value: "ru",
    displayCode: "DE",
    flagUrl: "https://flagcdn.com/de.svg",
  },
];
