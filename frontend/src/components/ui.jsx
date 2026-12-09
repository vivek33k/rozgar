import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "motion/react";
import { AlertTriangle, CheckCircle2, Clock3, Inbox, Loader2, RefreshCw, X, XCircle } from "lucide-react";
import { BASE_URL } from "../utils/api";
import { initials, rupees } from "../utils/format";

const ICON = { strokeWidth: 2 };

/* Springs: critically damped by default; bounce only after a flick (see Sheet). */
const SPRING = { type: "spring", bounce: 0, duration: 0.42 };

/* ---------- Button ---------- */
const BTN = {
  primary: "bg-accent text-white hover:bg-accent-deep",
  dark: "bg-ink text-white hover:bg-black",
  ghost: "bg-fill text-accent hover:bg-[#DEDEE3]",
  danger: "bg-bad text-white hover:bg-[#B8241A]",
  plain: "bg-transparent text-accent hover:bg-accent-tint",
};

export function Btn({ as: Tag = "button", variant = "primary", size = "md", icon: Icon, loading, full, className = "", children, disabled, ...rest }) {
  const sizes = { sm: "h-9 px-4 text-[15px]", md: "h-12 px-6 text-[17px]", lg: "h-14 px-8 text-[17px]" };
  return (
    <Tag
      {...rest}
      disabled={Tag === "button" ? disabled || loading : undefined}
      className={`press inline-flex items-center justify-center gap-2 rounded-full font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${BTN[variant]} ${sizes[size]} ${full ? "w-full" : ""} ${className}`}
    >
      {loading ? <Loader2 size={20} {...ICON} className="animate-spin" aria-hidden /> : Icon ? <Icon size={20} {...ICON} aria-hidden /> : null}
      {children}
    </Tag>
  );
}

/* ---------- Card / grouped list ---------- */
export const Card = ({ as: Tag = "div", className = "", children, ...rest }) => (
  <Tag {...rest} className={`rounded-card bg-card shadow-soft ${className}`}>{children}</Tag>
);

/* ---------- Form field ---------- */
export function Field({ label, hint, error, className = "", as = "input", children, ...rest }) {
  const id = useId();
  const Tag = as;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block px-1 text-[15px] font-medium text-ink-2">{label}</label>
      <Tag
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? id + "e" : hint ? id + "h" : undefined}
        {...rest}
        className={`block min-h-[3.25rem] w-full rounded-2xl bg-card px-4 py-3 text-[17px] shadow-[inset_0_0_0_1px_rgba(60,60,67,0.16)] transition-shadow ${error ? "shadow-[inset_0_0_0_2px_#D92D20]" : "focus:shadow-[inset_0_0_0_2px_#0B6EF5]"}`}
      >
        {children}
      </Tag>
      {error ? (
        <p id={id + "e"} className="mt-1.5 flex items-start gap-1.5 px-1 text-[15px] font-medium text-bad"><AlertTriangle size={17} {...ICON} className="mt-1 shrink-0" aria-hidden />{error}</p>
      ) : hint ? (
        <p id={id + "h"} className="mt-1.5 px-1 text-[15px] text-ink-2">{hint}</p>
      ) : null}
    </div>
  );
}

/* ---------- Inline notice (error / info) ---------- */
export function Notice({ kind = "error", children, className = "" }) {
  const cls = kind === "error" ? "bg-bad-tint text-bad" : "bg-accent-tint text-accent-deep";
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`rounded-2xl px-4 py-3 text-[16px] font-medium ${cls} ${className}`}>{children}</p>
  );
}

/* ---------- Chip (filter / choice) ---------- */
export function Chip({ active, icon: Icon, children, ...rest }) {
  return (
    <button
      type="button"
      aria-pressed={!!active}
      {...rest}
      className={`press inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[16px] font-medium ${active ? "bg-ink text-white" : "bg-card text-ink shadow-[inset_0_0_0_1px_rgba(60,60,67,0.16)] hover:bg-fill-2"}`}
    >
      {Icon ? <Icon size={18} {...ICON} aria-hidden /> : null}
      {children}
    </button>
  );
}

/* ---------- Switch (iOS-style) ---------- */
export function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 ${checked ? "bg-good" : "bg-[#D1D1D6]"}`}
    >
      <motion.span
        aria-hidden
        className="absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.25)]"
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: "spring", bounce: 0.15, duration: 0.32 }}
      />
    </button>
  );
}

/* ---------- Wage: the number people look for first ---------- */
export function Wage({ amount, size = "lg" }) {
  const { t } = useTranslation();
  const big = size === "xl" ? "text-5xl" : size === "lg" ? "text-[34px]" : size === "md" ? "text-[26px]" : "text-xl";
  return (
    <p className="whitespace-nowrap font-semibold leading-none num">
      <span className={big}>{rupees(amount)}</span>
      <span className="ml-1 text-[15px] font-medium text-ink-2">{t("common.perDay")}</span>
    </p>
  );
}

/* ---------- Status pill: icon + word, never colour alone ---------- */
const PILL = {
  applied: ["bg-fill text-ink-2", Clock3, "status.applied"],
  accepted: ["bg-good-tint text-good", CheckCircle2, "status.accepted"],
  rejected: ["bg-bad-tint text-bad", XCircle, "status.rejected"],
  paid: ["bg-good text-white", CheckCircle2, "status.paid"],
  pending: ["bg-warn-tint text-warn", Clock3, "status.paymentPending"],
  open: ["bg-good-tint text-good", CheckCircle2, "status.open"],
  filled: ["bg-accent-tint text-accent", CheckCircle2, "status.filled"],
  closed: ["bg-fill text-ink-2", XCircle, "status.closed"],
};
export function StatusPill({ kind }) {
  const { t } = useTranslation();
  const [cls, Icon, key] = PILL[kind] || PILL.applied;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[14px] font-semibold ${cls}`}>
      <Icon size={15} strokeWidth={2.25} aria-hidden />
      {t(key)}
    </span>
  );
}

/* ---------- Avatar ---------- */
export function Avatar({ user, size = 56 }) {
  const src = user?.profileImage ? BASE_URL + user.profileImage : null;
  return src ? (
    <img src={src} alt="" width={size} height={size} loading="lazy" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span aria-hidden className="flex shrink-0 items-center justify-center rounded-full bg-accent-tint font-semibold text-accent" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials(user?.name)}
    </span>
  );
}

/* ---------- Loading, empty, error ---------- */
export function BoardSkeleton({ rows = 3 }) {
  const { t } = useTranslation();
  return (
    <div role="status" aria-label={t("common.loading")} className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <Card key={i} className="animate-shimmer p-5">
          <div className="h-5 w-24 rounded-full bg-fill" />
          <div className="mt-4 h-4 w-3/4 rounded-full bg-fill" />
          <div className="mt-2.5 h-4 w-1/2 rounded-full bg-fill" />
        </Card>
      ))}
    </div>
  );
}

/* Illustration: a stack of ghost cards with the icon on the front one. */
export function ArtTile({ icon: Icon = Inbox }) {
  return (
    <div aria-hidden className="relative mx-auto h-28 w-36">
      <span className="absolute inset-x-3 top-0 h-20 -rotate-6 rounded-2xl bg-fill" />
      <span className="absolute inset-x-3 top-1 h-20 rotate-6 rounded-2xl bg-accent-tint" />
      <span className="absolute inset-x-0 top-5 flex h-[88px] items-center justify-center rounded-3xl bg-card shadow-float">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white"><Icon size={26} {...ICON} /></span>
      </span>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, body, action }) {
  return (
    <div className="px-6 py-10 text-center">
      <ArtTile icon={Icon} />
      <h2 className="mt-6 text-[22px] font-semibold">{title}</h2>
      {body ? <p className="mx-auto mt-1.5 max-w-[34ch] text-ink-2">{body}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  const { t } = useTranslation();
  const offline = !error?.response;
  return (
    <div role="alert" className="rounded-card bg-bad-tint px-6 py-10 text-center">
      <AlertTriangle size={34} {...ICON} className="mx-auto text-bad" aria-hidden />
      <h2 className="mt-3 text-[20px] font-semibold">{offline ? t("errors.offlineTitle") : t("errors.title")}</h2>
      <p className="mx-auto mt-1 max-w-[34ch] text-ink-2">{offline ? t("errors.offlineBody") : error?.response?.data?.message || t("errors.body")}</p>
      {onRetry ? <div className="mt-5 flex justify-center"><Btn variant="dark" icon={RefreshCw} onClick={onRetry}>{t("common.retry")}</Btn></div> : null}
    </div>
  );
}

/* ---------- Toast ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const reduce = useReducedMotion();
  const show = useCallback((message, kind = "ok") => setToast({ message, kind, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(id);
  }, [toast]);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 md:bottom-8">
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.id}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={SPRING}
              className={`glass-dark pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl px-4 py-3 text-[16px] font-medium shadow-float ${toast.kind === "error" ? "text-[#FF8A80]" : "text-white"}`}
            >
              {toast.kind === "error" ? <AlertTriangle size={20} {...ICON} className="mt-0.5 shrink-0" aria-hidden /> : <CheckCircle2 size={20} {...ICON} className="mt-0.5 shrink-0 text-[#4ADE80]" aria-hidden />}
              <span className="text-white">{toast.message}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Bottom sheet: grab it, flick it away ---------- */
// Apple's projection: where would this flick come to rest?
const project = (v, rate = 0.998) => ((v / 1000) * rate) / (1 - rate);

export function Sheet({ open, onClose, title, children }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const box = useRef(null);
  const drag = useDragControls();
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const back = document.activeElement;
    box.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") return closeRef.current();
      if (e.key !== "Tab" || !box.current) return;
      const f = [...box.current.querySelectorAll('button,[href],input,textarea,select,[tabindex]:not([tabindex="-1"])')].filter((n) => !n.disabled);
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      back?.focus?.();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="scrim"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => closeRef.current()}
        >
          <motion.div
            ref={box}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-sheet bg-card px-5 pb-8 pt-2 shadow-float outline-none sm:rounded-sheet sm:pb-6"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={SPRING}
            drag={reduce ? false : "y"}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              // dismiss by where the flick would land, not just where the finger let go
              if (info.offset.y + project(info.velocity.y) > 140) closeRef.current();
            }}
          >
            <div onPointerDown={(e) => drag.start(e)} className="touch-none">
              <span aria-hidden className="mx-auto mb-3 block h-1.5 w-10 rounded-full bg-[#D1D1D6]" />
              <div className="mb-3 flex items-start justify-between gap-3">
                <h2 className="text-[22px] font-semibold">{title}</h2>
                <button onClick={() => closeRef.current()} aria-label={t("common.close")} className="press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-fill text-ink-2">
                  <X size={18} strokeWidth={2.25} />
                </button>
              </div>
            </div>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
