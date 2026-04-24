import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageToggle from "../components/LanguageToggle";
import rozgarLogo from "../assets/rozgar-logo.png";

export default function About() {
  const { t } = useTranslation();

  const chooseCards = [
    { icon: "✦", text: t("about.choose1", "Easy to Use") },
    { icon: "⚡", text: t("about.choose2", "Fast Hiring") },
    { icon: "📱", text: t("about.choose3", "Mobile Friendly") },
    { icon: "🎁", text: t("about.choose4", "Free Registration") },
  ];

  const whoItems = [
    { label: t("about.role1", "Painters") },
    { label: t("about.role2", "Plumbers") },
    { label: t("about.role3", "Electricians") },
    { label: t("about.role4", "Helpers") },
    { label: t("about.role5", "Contractors") },
    { label: t("about.role6", "Carpenters") },
  ];

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-3 sm:px-8 py-3 sm:py-3.5 flex items-center justify-between">
          <Link to="/" className="flex-shrink-0">
            <img
              src={rozgarLogo}
              alt="Rozgar"
              className="h-8 sm:h-10 w-auto object-contain"
            />
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <LanguageToggle />
            <Link
              to="/"
              className="text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors px-2 sm:px-4 py-2 rounded-xl hover:bg-orange-50 whitespace-nowrap min-h-[44px] flex items-center"
            >
              ← {t("nav.home", "Home")}
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section className="bg-gradient-to-br from-orange-50 via-white to-orange-50/40 py-16 sm:py-24 px-4 sm:px-6 border-b border-orange-100/60">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 mb-5 leading-tight tracking-tight">
            {t("about.title", "About Rozgar")}
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed font-medium">
            {t(
              "about.subtitle",
              "Rozgar helps workers find jobs and contractors hire trusted workers quickly."
            )}
          </p>
        </div>
      </section>

      {/* ── MISSION / PROBLEM STATEMENT ────────────────────────────────────── */}
      <section className="bg-white py-14 sm:py-20 px-4 sm:px-6 border-b border-gray-100">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">

            {/* Problem */}
            <div className="bg-gray-50 rounded-2xl p-6 sm:p-8 border border-gray-100">
              <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center text-lg mb-5">
                ❌
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 mb-3">
                {t("about.problemTitle", "The Problem")}
              </h3>
              <p className="text-sm sm:text-base text-white-600 leading-relaxed">
                {t(
                  "about.problemText",
                  "Daily-wage workers spend hours looking for jobs. Contractors struggle to find skilled and reliable workers. There was no simple platform made for India’s informal workforce."
                )}
              </p>
            </div>

            {/* Solution */}
            <div className="bg-orange-500 rounded-2xl p-6 sm:p-8">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-lg mb-5">
                ✅
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 mb-3">
                {t("about.solutionTitle", "Our Solution")}
              </h3>
              <p className="text-sm sm:text-base text-white-600 leading-relaxed">
                {t(
                  "about.solutionText",
                  "Rozgar connects workers and contractors in minutes. It works in Hindi and English on any phone. Create a profile, apply instantly, and hire directly. No middlemen, no fees."
                )}
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ── WHO CAN USE IT ─────────────────────────────────────────────────── */}
      <section className="bg-gray-50 py-14 sm:py-20 px-4 sm:px-6 border-b border-gray-100">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10 sm:mb-12">
           
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-3">
              {t("about.whoTitle", "Who Can Use It")}
            </h2>
            <p className="text-gray-500 text-base sm:text-lg max-w-md mx-auto">
              {t("about.whoSubtitle", "Built for every skilled trade in India.")}
            </p>
          </div>

          {/* Role chips */}
          <div className="flex flex-wrap justify-center gap-3">
            {whoItems.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2 bg-white border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all rounded-xl px-4 py-2.5 shadow-sm hover:shadow-md"
              >
                <span className="text-xl">{item.emoji}</span>
                <span className="text-sm sm:text-base font-semibold text-gray-800">{item.label}</span>
              </div>
            ))}
            {/* "and more" pill */}
            <div className="flex items-center gap-2 bg-orange-500 rounded-xl px-4 py-2.5 shadow-sm">
              <span className="text-sm font-bold text-white">
                {t("about.andMore", "and more")}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHY CHOOSE ─────────────────────────────────────────────────────── */}
      <section className="bg-white py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10 sm:mb-12">
            
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              {t("about.chooseTitle", "Why Choose Rozgar")}
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {chooseCards.map((item) => (
              <div
                key={item.text}
                className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-5 sm:p-7 text-center border border-gray-100 hover:border-orange-100 hover:-translate-y-1"
                style={{ borderTopWidth: "4px", borderTopColor: "#F97316" }}
              >
                <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-orange-50 group-hover:bg-orange-100 transition-colors mb-3 text-xl sm:text-2xl">
                  {item.icon}
                </div>
                <p className="text-sm sm:text-base font-extrabold text-gray-800 leading-snug">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-12">

            {/* Brand */}
            <div className="flex flex-col items-center sm:items-start">
              <img
                src={rozgarLogo}
                alt="Rozgar"
                className="h-10 w-auto object-contain mb-4"
              />
              <p className="text-gray-400 text-sm text-center sm:text-left leading-relaxed max-w-[200px]">
                {t("home.heroTitle", "काम ढूंढना अब आसान")}
              </p>
            </div>

            {/* Links */}
            <div className="space-y-4 text-center sm:text-left">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                {t("footer.links", "Links")}
              </h4>
              <div className="flex flex-col gap-1 text-sm items-center sm:items-start">
                <Link to="/" className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center font-medium">
                  {t("nav.home", "Home")}
                </Link>
                <Link to="/about" className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center font-medium">
                  {t("home.about", "About")}
                </Link>
              </div>
            </div>

            {/* Contact */}
            <div className="space-y-4 text-center sm:text-left">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                {t("footer.contact", "Contact")}
              </h4>
              <div className="flex flex-col gap-1 text-sm items-center sm:items-start">
                <a href="mailto:support@rozgar.in" className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center gap-2 font-medium">
                  <span className="text-base">✉️</span> support@rozgar.in
                </a>
                <a href="tel:+918423298368" className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center gap-2 font-medium">
                  <span className="text-base">📞</span> +91 98765 43210
                </a>
                <span className="text-gray-500 py-1.5 flex items-center gap-2">
                  <span className="text-base">📍</span> Mumbai, India
                </span>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-gray-800 mt-10 sm:mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500">
            <span>© 2026 Rozgar. All rights reserved.</span>
            <a
              href="https://instagram.com/ig.flexx"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-orange-400 transition-colors font-medium"
            >
              Built by Vivek Gupta ↗
            </a>
          </div>
        </div>
      </footer>

    </div>
  );
}