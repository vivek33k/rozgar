import { useTranslation } from "react-i18next";

export default function LanguageToggle() {
  const { i18n } = useTranslation();

  const toggleLang = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem("rozgar_lang", lang);
  };

  const current = i18n.language;

  return (
    <div className="flex items-center bg-gray-100 rounded-lg p-0.5 text-xs font-medium">
      <button
        onClick={() => toggleLang("en")}
        className={"px-2.5 py-1 rounded-md transition-colors " + (current === "en" ? "bg-white text-orange-500 shadow-sm" : "text-gray-500 hover:text-gray-700")}
      >
        EN
      </button>
      <button
        onClick={() => toggleLang("hi")}
        className={"px-2.5 py-1 rounded-md transition-colors " + (current === "hi" ? "bg-white text-orange-500 shadow-sm" : "text-gray-500 hover:text-gray-700")}
      >
        हिंदी
      </button>
    </div>
  );
}