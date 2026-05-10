import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import API from "../utils/api";

export default function HelpAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const { t, i18n } = useTranslation();

  // Auto-scroll to latest message
  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  // Focus input when chat opens
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await API.post("/chatbot", { message: text });
      setMessages((prev) => [...prev, { role: "ai", text: res.data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text:
            i18n.language === "hi"
              ? "माफ़ करें, अभी जवाब नहीं मिल सका। थोड़ी देर बाद कोशिश करें।"
              : "Sorry, I couldn't respond right now. Please try again.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleOpen = () => {
    setOpen((v) => !v);
    if (open) {
      setInput("");
    }
  };

  const greeting =
    i18n.language === "hi"
      ? "नमस्ते! मैं Rozgar Assistant हूँ। आप मुझसे नौकरी, आवेदन, प्रोफाइल या किसी भी प्लेटफॉर्म संबंधी सवाल पूछ सकते हैं।"
      : "Hello! I'm Rozgar Assistant. Ask me anything about jobs, applications, profiles, or how the platform works.";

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
          ${open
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
            <p className="text-orange-100 text-xs mt-0.5 font-medium leading-tight flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-300 inline-block" />
              {t("chatbot.subtitle")}
            </p>
          </div>
          <button
            onClick={() => { setOpen(false); setInput(""); }}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white text-sm transition-colors flex-shrink-0 ml-3"
            aria-label="Close help"
          >
            ✕
          </button>
        </div>

        {/* MESSAGES */}
        <div className="overflow-y-auto flex-1 px-4 py-4 space-y-3">

          {/* Greeting bubble — always shown */}
          <div className="flex items-start gap-2">
            <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
              🤖
            </div>
            <div className="bg-orange-50 border border-orange-100 rounded-2xl rounded-tl-none px-4 py-3 max-w-[85%]">
              <p className="text-sm text-gray-700 leading-relaxed">{greeting}</p>
            </div>
          </div>

          {/* Conversation */}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-end gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "ai" && (
                <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-sm flex-shrink-0 mb-0.5">
                  🤖
                </div>
              )}
              <div
                className={`px-4 py-3 rounded-2xl text-sm leading-relaxed max-w-[85%] whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-orange-500 text-white rounded-br-none shadow-sm shadow-orange-200"
                    : msg.error
                    ? "bg-red-50 border border-red-100 text-red-600 rounded-tl-none"
                    : "bg-gray-50 border border-gray-100 text-gray-700 rounded-tl-none"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="flex items-end gap-2">
              <div className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-sm flex-shrink-0 mb-0.5">
                🤖
              </div>
              <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-none px-4 py-3">
                <div className="flex gap-1 items-center">
                  <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* INPUT ROW */}
        <div className="px-4 py-3 border-t border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder={
                i18n.language === "hi"
                  ? "कोई सवाल पूछें..."
                  : "Ask a question..."
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white text-gray-800 transition-shadow disabled:opacity-60 disabled:bg-gray-50"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="w-10 h-10 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl flex items-center justify-center transition-colors flex-shrink-0 shadow-sm"
              aria-label="Send"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </div>
          <p className="text-xs text-gray-400 text-center mt-2">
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
        onClick={handleOpen}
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
          <span className="text-white text-xl font-bold leading-none">✕</span>
        ) : (
          "💬"
        )}
      </button>
    </>
  );
}