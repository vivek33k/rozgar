import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function HelpAssistant() {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);

  const { t } = useTranslation();

  const faqs = [
    {
      question: t("chatbot.q1"),
      answer: t("chatbot.a1"),
    },
    {
      question: t("chatbot.q2"),
      answer: t("chatbot.a2"),
    },
    {
      question: t("chatbot.q3"),
      answer: t("chatbot.a3"),
    },
    {
      question: t("chatbot.q4"),
      answer: t("chatbot.a4"),
    },
    {
      question: t("chatbot.q5"),
      answer: t("chatbot.a5"),
    },
    {
      question: t("chatbot.q6"),
      answer: t("chatbot.a6"),
    },
  ];

  const handleQuestion = (idx) => {
    setActiveIndex(activeIndex === idx ? null : idx);
  };

  return (
    <>
      {/* ── POPUP WINDOW ── */}
      <div
        className={`
          fixed bottom-24 right-4 sm:right-6 z-[100000]
          w-[calc(100vw-2rem)] sm:w-[360px] max-w-sm
          bg-white rounded-2xl shadow-2xl border border-gray-100
          flex flex-col
          transition-all duration-300 ease-out origin-bottom-right
          ${
            open
              ? "opacity-100 scale-100 pointer-events-auto"
              : "opacity-0 scale-90 pointer-events-none"
          }
        `}
        style={{ maxHeight: "80vh" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-orange-500 to-orange-400 rounded-t-2xl flex-shrink-0">
          <div>
            <h2 className="text-white font-extrabold text-base leading-tight">
              {t("chatbot.title")}
            </h2>

            <p className="text-orange-100 text-xs mt-0.5 font-medium leading-tight">
              {t("chatbot.subtitle")}
            </p>
          </div>

          <button
            onClick={() => {
              setOpen(false);
              setActiveIndex(null);
            }}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white text-sm transition-colors flex-shrink-0 ml-3"
            aria-label="Close help"
          >
            ✕
          </button>
        </div>

        {/* FAQ LIST */}
        <div className="overflow-y-auto flex-1 px-4 py-4 space-y-2">
          {faqs.map((faq, idx) => (
            <div key={idx}>
              <button
                onClick={() => handleQuestion(idx)}
                className={`
                  w-full text-left px-4 py-3.5 rounded-xl border text-sm font-semibold
                  transition-all duration-200 min-h-[48px]
                  ${
                    activeIndex === idx
                      ? "bg-orange-50 border-orange-300 text-orange-700"
                      : "bg-gray-50 border-gray-100 text-gray-800 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600"
                  }
                `}
              >
                <span className="flex items-center justify-between gap-2">
                  <span>{faq.question}</span>

                  <span
                    className={`text-xs flex-shrink-0 transition-transform duration-200 ${
                      activeIndex === idx
                        ? "rotate-180 text-orange-500"
                        : "text-gray-400"
                    }`}
                  >
                    ▼
                  </span>
                </span>
              </button>

              {/* ANSWER */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-out ${
                  activeIndex === idx
                    ? "max-h-40 opacity-100 mt-1.5"
                    : "max-h-0 opacity-0"
                }`}
              >
                <div className="bg-orange-50 border border-orange-100 rounded-xl px-4 py-3">
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <div className="px-5 py-3 border-t border-gray-100 flex-shrink-0">
          <p className="text-xs text-gray-400 text-center">
            {t("chatbot.moreHelp")}{" "}
            <a
              href="mailto:support@rozgar.in"
              className="text-orange-500 font-semibold hover:underline"
            >
              support@rozgar.in
            </a>
          </p>
        </div>
      </div>

      {/* ── FLOATING BUTTON ── */}
      <button
        onClick={() => {
          setOpen((v) => !v);

          if (open) {
            setActiveIndex(null);
          }
        }}
        aria-label="Open help assistant"
        className={`
          fixed bottom-6 right-4 sm:right-6 z-[100000]
          w-14 h-14 rounded-full
          bg-gradient-to-br from-orange-400 to-orange-600
          shadow-lg shadow-orange-300/60
          flex items-center justify-center
          text-2xl
          transition-all duration-300
          hover:scale-110 hover:shadow-xl hover:shadow-orange-400/60
          active:scale-95
          ${open ? "rotate-12" : "rotate-0"}
        `}
      >
        {open ? (
          <span className="text-white text-xl font-bold leading-none">
            ✕
          </span>
        ) : (
          "💬"
        )}
      </button>
    </>
  );
}