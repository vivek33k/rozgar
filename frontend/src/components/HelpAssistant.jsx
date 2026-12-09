import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CircleHelp, Loader2, ArrowUp } from "lucide-react";
import API from "../utils/api";
import { Sheet } from "./ui";

const QUICK = [1, 2, 3, 4, 5, 6];

/* Help: instant offline answers first, the AI chatbot only for free-text questions. */
export default function HelpAssistant() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);

  useEffect(() => {
    if (open) end.current?.scrollIntoView({ block: "end" });
  }, [msgs, open, busy]);

  const ask = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setMsgs((m) => [...m, { who: "me", text }]);
    setInput("");
    setBusy(true);
    try {
      const res = await API.post("/chatbot", { message: text });
      setMsgs((m) => [...m, { who: "bot", text: res.data.reply }]);
    } catch {
      setMsgs((m) => [...m, { who: "bot", text: t("help.failed"), error: true }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label={t("help.title")} className="press flex h-9 w-9 items-center justify-center rounded-full bg-fill text-accent">
        <CircleHelp size={20} strokeWidth={2} aria-hidden />
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title={t("help.title")}>
        <div className="max-h-[56dvh] space-y-3 overflow-y-auto pr-1" role="log" aria-live="polite">
          <p className="text-ink-2">{t("help.greeting")}</p>
          <div className="flex flex-wrap gap-2">
            {QUICK.map((n) => (
              <button key={n} onClick={() => setMsgs((m) => [...m, { who: "me", text: t(`help.q${n}`) }, { who: "bot", text: t(`help.a${n}`) }])} className="press rounded-full bg-accent-tint px-4 py-2 text-left text-[15px] font-medium text-accent">
                {t(`help.q${n}`)}
              </button>
            ))}
          </div>
          {msgs.map((m, i) => (
            <p key={i} className={`max-w-[85%] rounded-[20px] px-4 py-2.5 ${m.who === "me" ? "ml-auto bg-accent text-white" : m.error ? "bg-bad-tint text-bad" : "bg-fill"}`}>{m.text}</p>
          ))}
          {busy ? <p className="flex w-fit items-center gap-2 rounded-[20px] bg-fill px-4 py-2.5 text-ink-2"><Loader2 size={16} className="animate-spin" aria-hidden />{t("common.loading")}</p> : null}
          <div ref={end} />
        </div>
        <form onSubmit={ask} className="mt-3 flex items-center gap-2 rounded-full bg-fill py-1.5 pl-4 pr-1.5">
          <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} placeholder={t("help.placeholder")} aria-label={t("help.placeholder")} className="h-10 min-w-0 flex-1 bg-transparent" />
          <button type="submit" disabled={busy || !input.trim()} aria-label={t("help.send")} className="press flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white disabled:opacity-30">
            <ArrowUp size={20} strokeWidth={2.5} />
          </button>
        </form>
      </Sheet>
    </>
  );
}
