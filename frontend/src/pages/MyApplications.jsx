import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ClipboardList, MapPin, Star } from "lucide-react";
import API from "../utils/api";
import AppShell from "../components/AppShell";
import Contact from "../components/Contact";
import Timeline from "../components/Timeline";
import { RateSheet } from "../components/profile";
import { Avatar, BoardSkeleton, Btn, Card, EmptyState, ErrorState, Notice, Wage } from "../components/ui";
import useFetch from "../utils/useFetch";
import { timeAgo } from "../utils/format";

function Row({ a }) {
  const { t, i18n } = useTranslation();
  const [rating, setRating] = useState(false);
  const [rated, setRated] = useState(true); // hide the button until we know
  const job = a.jobId;
  const boss = job?.contractorId;
  const canRate = a.status === "accepted" && boss?._id;

  useEffect(() => {
    if (!canRate) return;
    API.get(`/ratings/check/${a._id}`).then((r) => setRated(r.data.rated)).catch(() => {});
  }, [a._id, canRate]);

  if (!job) return null;
  return (
    <Card as="article" className="p-5">
      <Wage amount={job.wage} size="lg" />
      <h2 className="mt-3 text-xl font-semibold">{job.title}</h2>
      <p className="mt-0.5 flex items-center gap-1.5 text-[15px] text-ink-2"><MapPin size={16} aria-hidden />{job.location}</p>
      <div className="mt-4 space-y-4 border-t border-black/[0.08] pt-4">
        <Timeline status={a.status} paid={a.paymentStatus === "paid"} />
        {a.status === "accepted" && a.paymentStatus !== "paid" ? <Notice kind="info">{t("apps.waitPay")}</Notice> : null}
        {a.status === "rejected" ? <p className="text-ink-2">{t("apps.rejectedNote")}</p> : null}
        {boss ? (
          <div className="flex items-center gap-3">
            <Avatar user={boss} size={44} />
            <p className="text-[17px] font-semibold">{boss.name || t("jobs.contractor")}</p>
          </div>
        ) : null}
        {a.status === "accepted" ? <Contact mobile={boss?.mobile} /> : null}
        {canRate && !rated ? <Btn variant="ghost" full icon={Star} onClick={() => setRating(true)}>{t("rating.rateContractor")}</Btn> : null}
        <p className="text-[15px] text-ink-2">{t("apps.appliedAgo", { when: timeAgo(a.createdAt, i18n.language) })}</p>
      </div>
      {canRate ? <RateSheet open={rating} onClose={() => setRating(false)} applicationId={a._id} ratedTo={boss._id} name={boss.name || t("jobs.contractor")} onDone={() => setRated(true)} /> : null}
    </Card>
  );
}

export default function MyApplications() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(async () => (await API.get("/applications")).data.data);

  return (
    <AppShell title={t("apps.title")}>
      <div className="space-y-4" aria-busy={loading}>
        {loading ? <BoardSkeleton /> : null}
        {error ? <ErrorState error={error} onRetry={reload} /> : null}
        {data && data.length === 0 ? <EmptyState icon={ClipboardList} title={t("apps.empty")} body={t("apps.emptyBody")} action={<Btn onClick={() => navigate("/jobs")}>{t("apps.findJobs")}</Btn>} /> : null}
        {data?.map((a) => <Row key={a._id} a={a} />)}
      </div>
    </AppShell>
  );
}
