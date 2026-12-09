import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Bell, BellOff, CheckCheck, XCircle, Send } from "lucide-react";
import API from "../utils/api";
import AppShell from "../components/AppShell";
import { BoardSkeleton, Btn, Card, EmptyState, ErrorState, useToast } from "../components/ui";
import useFetch from "../utils/useFetch";
import { timeAgo } from "../utils/format";

const ICON = { accepted: CheckCheck, rejected: XCircle, applied: Send };

export default function Notifications() {
  const { t, i18n } = useTranslation();
  const toast = useToast();
  const { data, loading, error, reload } = useFetch(async () => (await API.get("/notifications")).data.data);

  const unread = data?.filter((n) => !n.read).length || 0;
  // opening the page marks everything read, after the list is on screen
  useEffect(() => {
    if (!unread) return undefined;
    const id = setTimeout(() => API.patch("/notifications/read-all").catch(() => {}), 2500);
    return () => clearTimeout(id);
  }, [unread]);

  const text = (n) => {
    if (!n.messageKey) return n.message;
    let params = {};
    try {
      params = JSON.parse(n.messageParams || "{}");
    } catch { /* ignore */ }
    return t(n.messageKey, params);
  };

  return (
    <AppShell title={t("notif.title")} action={unread ? <Btn variant="ghost" size="sm" icon={CheckCheck} onClick={async () => { try { await API.patch("/notifications/read-all"); reload(); } catch { toast(t("errors.body"), "error"); } }}>{t("notif.markAll")}</Btn> : null}>
      <div className="space-y-2.5" aria-busy={loading}>
        {loading && !data ? <BoardSkeleton rows={3} /> : null}
        {error ? <ErrorState error={error} onRetry={reload} /> : null}
        {data && data.length === 0 ? <EmptyState icon={BellOff} title={t("notif.empty")} body={t("notif.emptyBody")} /> : null}
        {data?.map((n) => {
          const Icon = ICON[n.type] || Bell;
          return (
            <Card as="article" key={n._id} className="flex items-start gap-3 px-4 py-3.5">
              <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${n.type === "rejected" ? "bg-bad-tint text-bad" : n.type === "accepted" ? "bg-good-tint text-good" : "bg-accent-tint text-accent"}`}>
                <Icon size={19} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className={`text-[17px] ${n.read ? "" : "font-semibold"}`}>{text(n)}</p>
                <p className="mt-0.5 text-[15px] text-ink-2">{timeAgo(n.createdAt, i18n.language)}</p>
              </div>
              {n.read ? null : <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" aria-hidden />}
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
