import { useTranslation } from "react-i18next";

/* Segmented control, the way iOS draws it */
export default function LanguageToggle() {
  const { t, i18n } = useTranslation();
  const set = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem("rozgar_lang", lang);
  };
  const cur = i18n.language;
  const btn = (lang, label) => (
    <button
      type="button"
      onClick={() => set(lang)}
      aria-pressed={cur === lang}
      lang={lang}
      className={`press h-9 min-w-[2.75rem] rounded-full px-3 text-[15px] font-semibold transition-colors ${cur === lang ? "bg-white text-ink shadow-[0_1px_3px_rgba(0,0,0,0.18)]" : "text-ink-2"}`}
    >
      {label}
    </button>
  );
  return (
    <div role="group" aria-label={t("common.language")} className="inline-flex rounded-full bg-fill p-0.5">
      {btn("hi", "हिं")}
      {btn("en", "EN")}
    </div>
  );
}
