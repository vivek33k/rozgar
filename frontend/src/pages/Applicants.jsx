import { useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BadgeIndianRupee, Check, MapPin, Star, UserX, Users, X } from "lucide-react";
import API from "../utils/api";
import AppShell from "../components/AppShell";
import Contact from "../components/Contact";
import Timeline from "../components/Timeline";
import { RateSheet, RatingBadge } from "../components/profile";
import { Avatar, BoardSkeleton, Btn, Card, EmptyState, ErrorState, Sheet, Wage, useToast } from "../components/ui";
import useFetch from "../utils/useFetch";
import { errText } from "../utils/format";
import { useEffect } from "react";

function Applicant({ a, onChanged }) {
  const { t } = useTranslation();
  const toast = useToast();
  const w = a.workerId;
  const [busy, setBusy] = useState("");
  const [pay, setPay] = useState(false);
  const [rating, setRating] = useState(false);
  const [rated, setRated] = useState(true);
  const paid = a.paymentStatus === "paid";

  useEffect(() => {
    if (a.status !== "accepted" || !paid) return;
    API.get(`/ratings/check/${a._id}`).then((r) => setRated(r.data.rated)).catch(() => {});
  }, [a._id, a.status, paid]);

  const call = async (key, fn, msg) => {
    if (busy) return;
    setBusy(key);
    try {
      await fn();
      toast(msg);
      await onChanged();
    } catch (err) {
      toast(errText(err, t("errors.body")) || t("errors.offlineBody"), "error");
    } finally {
      setBusy("");
    }
  };

  if (!w) return null;
  return (
    <Card as="article" className="overflow-hidden">
      <div className="flex gap-4 p-5">
        <Avatar user={w} size={64} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-semibold">{w.name || t("applicants.unnamed")}</h2>
          <p className="text-[16px] font-medium">{w.skill ? t("skills." + w.skill, { defaultValue: w.skill }) : ""}{w.age ? ` · ${t("profile.ageYears", { count: w.age })}` : ""}</p>
          <p className="flex items-center gap-1.5 text-[15px] text-ink-2"><MapPin size={16} aria-hidden />{w.location || "-"}</p>
          <div className="mt-1"><RatingBadge userId={w._id} /></div>
        </div>
      </div>
      {w.wages ? <div className="flex items-center justify-between gap-3 border-t border-black/[0.08] px-5 py-3"><span className="text-[16px] text-ink-2">{t("applicants.asks")}</span><Wage amount={w.wages} size="md" /></div> : null}
      <div className="space-y-3 border-t border-black/[0.08] bg-fill-2 p-5">
        {w.availableToday === false ? <p className="text-[15px] font-medium text-ink-2">{t("applicants.notAvailable")}</p> : null}
        <Timeline status={a.status} paid={paid} />
        {a.status === "applied" ? (
          <div className="grid grid-cols-2 gap-3">
            <Btn variant="primary" icon={Check} loading={busy === "ok"} onClick={() => call("ok", () => API.patch(`/applications/${a._id}/status`, { status: "accepted" }), t("applicants.acceptedToast"))}>{t("applicants.accept")}</Btn>
            <Btn variant="ghost" icon={X} loading={busy === "no"} onClick={() => call("no", () => API.patch(`/applications/${a._id}/status`, { status: "rejected" }), t("applicants.rejectedToast"))}>{t("applicants.reject")}</Btn>
          </div>
        ) : null}
        {a.status === "accepted" ? <Contact mobile={w.mobile} /> : null}
        {a.status === "accepted" && !paid ? <Btn full variant="dark" icon={BadgeIndianRupee} onClick={() => setPay(true)}>{t("applicants.markPaid")}</Btn> : null}
        {a.status === "accepted" && paid && !rated ? <Btn full variant="ghost" icon={Star} onClick={() => setRating(true)}>{t("rating.rateWorker")}</Btn> : null}
      </div>

      <Sheet open={pay} onClose={() => setPay(false)} title={t("applicants.payTitle")}>
        <p className="mb-4 text-[17px] text-ink-2">{t("applicants.payBody", { name: w.name })}</p>
        <div className="grid grid-cols-2 gap-3">
          <Btn variant="ghost" onClick={() => setPay(false)}>{t("common.cancel")}</Btn>
          <Btn loading={busy === "pay"} onClick={async () => { await call("pay", () => API.patch(`/applications/${a._id}/payment`, { paymentStatus: "paid" }), t("applicants.paidToast")); setPay(false); }}>{t("applicants.confirmPaid")}</Btn>
        </div>
      </Sheet>
      <RateSheet open={rating} onClose={() => setRating(false)} applicationId={a._id} ratedTo={w._id} name={w.name || t("applicants.unnamed")} onDone={() => setRated(true)} />
    </Card>
  );
}

export default function Applicants() {
  const { t } = useTranslation();
  const { jobId } = useParams();
  const { data, loading, error, reload } = useFetch(async () => {
    const [job, apps] = await Promise.all([API.get(`/jobs/${jobId}`), API.get(`/applications/job/${jobId}`)]);
    return { job: job.data.data, apps: apps.data.data };
  }, [jobId]);

  const order = { applied: 0, accepted: 1, rejected: 2 };
  const apps = data ? [...data.apps].sort((a, b) => order[a.status] - order[b.status]) : [];

  return (
    <AppShell title={t("applicants.title")} subtitle={data?.job?.title} back="/contractor-dashboard">
      <div className="space-y-4" aria-busy={loading}>
        {loading && !data ? <BoardSkeleton rows={2} /> : null}
        {error ? <ErrorState error={error} onRetry={reload} /> : null}
        {data && apps.length === 0 ? <EmptyState icon={Users} title={t("applicants.empty")} body={t("applicants.emptyBody")} /> : null}
        {apps.map((a) => <Applicant key={a._id} a={a} onChanged={reload} />)}
        {data && apps.some((a) => a.status === "rejected") ? <p className="flex items-center gap-2 px-1 text-[15px] text-ink-2"><UserX size={18} aria-hidden />{t("applicants.rejectedBelow")}</p> : null}
      </div>
    </AppShell>
  );
}
