export const rupees = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export const timeAgo = (date, lang) => {
  if (!date) return "";
  const diff = (new Date(date).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(lang === "hi" ? "hi" : "en", { numeric: "auto" });
  const steps = [
    [60, "second"],
    [3600, "minute"],
    [86400, "hour"],
    [604800, "day"],
    [2629800, "week"],
    [31557600, "month"],
  ];
  let unitDiv = 1;
  for (let i = 0; i < steps.length; i++) {
    const [limit, unit] = steps[i];
    if (Math.abs(diff) < limit) return rtf.format(Math.round(diff / unitDiv), unit);
    unitDiv = limit;
  }
  return rtf.format(Math.round(diff / 31557600), "year");
};

export const shortDate = (date, lang) =>
  date ? new Date(date).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short" }) : "";

// After a failed validation: move focus to the first field with an error.
export const focusFirstError = () =>
  setTimeout(() => {
    const el = document.querySelector('[aria-invalid="true"],[data-error="true"]');
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    el?.focus?.({ preventScroll: true });
  }, 0);

export const initials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "R";

// api error -> readable text. Server messages are English, so Hindi users get the
// translated fallback instead. Returns null when the network itself failed.
import i18n from "../i18n";

export const errText = (err, fallback) =>
  err?.code === "ECONNABORTED" || err?.message === "Network Error"
    ? null
    : i18n.language === "hi"
      ? fallback
      : err?.response?.data?.message || fallback;
