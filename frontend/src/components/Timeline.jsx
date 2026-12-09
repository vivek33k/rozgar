import { useTranslation } from "react-i18next";
import { Check, X } from "lucide-react";

/* Applied -> Accepted -> Paid. Rejected ends the line with a cross. */
export default function Timeline({ status, paid }) {
  const { t } = useTranslation();
  const rejected = status === "rejected";
  const reached = rejected ? 0 : paid ? 2 : status === "accepted" ? 1 : 0;
  const steps = [
    ["applied", t("status.applied")],
    [rejected ? "rejected" : "accepted", rejected ? t("status.rejected") : t("status.accepted")],
    ["paid", t("status.paid")],
  ];
  return (
    <ol className="flex items-start" aria-label={t("apps.progress")}>
      {steps.map(([key, label], i) => {
        const isCross = rejected && i === 1;
        const on = isCross || i <= reached;
        return (
          <li key={key} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 ? <span aria-hidden className={`absolute right-1/2 top-[13px] h-[3px] w-full rounded-full ${isCross ? "bg-bad" : on ? "bg-accent" : "bg-fill"}`} /> : null}
            <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full ${isCross ? "bg-bad text-white" : on ? "bg-accent text-white" : "bg-fill text-transparent"}`}>
              {isCross ? <X size={16} strokeWidth={3} aria-hidden /> : <Check size={16} strokeWidth={3} aria-hidden />}
            </span>
            <span className={`mt-1.5 text-[14px] font-medium leading-tight ${on ? "text-ink" : "text-ink-3"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
