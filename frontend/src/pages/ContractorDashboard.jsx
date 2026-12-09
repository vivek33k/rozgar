import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronRight, Lock, MapPin, Pencil, Plus, Trash2, Unlock, Users, Briefcase } from "lucide-react";
import API from "../utils/api";
import AppShell from "../components/AppShell";
import { BoardSkeleton, Btn, Card, EmptyState, ErrorState, Sheet, StatusPill, Wage, useToast } from "../components/ui";
import useFetch from "../utils/useFetch";
import { errText, timeAgo } from "../utils/format";
import { getUser } from "../utils/auth";

export default function ContractorDashboard() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const user = getUser();
  const { data, loading, error, reload } = useFetch(async () => (await API.get("/jobs/my-jobs")).data.data);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(null);

  const act = async (id, fn, okMsg) => {
    if (busy) return;
    setBusy(id);
    try {
      await fn();
      toast(okMsg);
      await reload();
    } catch (err) {
      toast(errText(err, t("errors.body")) || t("errors.offlineBody"), "error");
    } finally {
      setBusy(null);
    }
  };

  const open = data?.filter((j) => j.status === "open").length ?? 0;
  const waiting = data?.reduce((n, j) => n + (j.counts?.applied || 0), 0) ?? 0;

  return (
    <AppShell
      title={t("dash.title")}
      subtitle={user?.name ? t("dash.hello", { name: user.name }) : undefined}
      action={<Btn icon={Plus} onClick={() => navigate("/create-job")} className="hidden sm:inline-flex">{t("dash.post")}</Btn>}
    >
      {data && data.length > 0 ? (
        <div className="mb-4 grid grid-cols-2 gap-3">
          <Card className="px-4 py-3"><p className="num text-[34px] font-semibold leading-none">{open}</p><p className="mt-1 text-[15px] text-ink-2">{t("dash.openJobs")}</p></Card>
          <Card className="px-4 py-3"><p className="num text-[34px] font-semibold leading-none text-accent">{waiting}</p><p className="mt-1 text-[15px] text-ink-2">{t("dash.waiting")}</p></Card>
        </div>
      ) : null}

      <div className="space-y-4" aria-busy={loading}>
        {loading ? <BoardSkeleton /> : null}
        {error ? <ErrorState error={error} onRetry={reload} /> : null}
        {data && data.length === 0 ? <EmptyState icon={Briefcase} title={t("dash.empty")} body={t("dash.emptyBody")} action={<Btn icon={Plus} onClick={() => navigate("/create-job")}>{t("dash.post")}</Btn>} /> : null}
        {data?.map((j) => (
          <Card as="article" key={j._id} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <Wage amount={j.wage} size="md" />
              <StatusPill kind={j.status} />
            </div>
            <div className="mt-3 space-y-3">
              <h2 className="text-xl font-semibold">{j.title}</h2>
              <p className="flex items-center gap-1.5 text-[15px] text-ink-2"><MapPin size={16} aria-hidden />{j.location} · {timeAgo(j.createdAt, i18n.language)}</p>
              <Link to={`/applicants/${j._id}`} className="press flex min-h-[3.25rem] items-center justify-between gap-3 rounded-2xl bg-fill-2 px-4 text-[17px] font-semibold hover:bg-fill">
                <span className="flex items-center gap-2"><Users size={22} className="text-accent" aria-hidden />{t("dash.applicants")}</span>
                <span className="num flex items-center gap-2 text-[15px] font-medium text-ink-2">
                  {j.counts?.applied ? <span className="rounded-full bg-accent px-2.5 py-0.5 text-[14px] font-semibold text-white">{t("dash.newCount", { count: j.counts.applied })}</span> : null}
                  {t("dash.acceptedOf", { a: j.counts?.accepted || 0, n: j.workersNeeded || 1 })}
                  <ChevronRight size={18} className="text-ink-3" aria-hidden />
                </span>
              </Link>
              <div className="grid grid-cols-3 gap-2">
                <Btn variant="ghost" size="sm" icon={Pencil} onClick={() => navigate(`/create-job?edit=${j._id}`)}>{t("common.edit")}</Btn>
                <Btn variant="ghost" size="sm" icon={j.status === "closed" ? Unlock : Lock} loading={busy === j._id} onClick={() => act(j._id, () => API.patch(`/jobs/${j._id}/status`), j.status === "closed" ? t("dash.reopened") : t("dash.closed"))}>{j.status === "closed" ? t("dash.reopen") : t("dash.close")}</Btn>
                <Btn variant="ghost" size="sm" icon={Trash2} onClick={() => setDel(j)}>{t("common.delete")}</Btn>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Sheet open={!!del} onClose={() => setDel(null)} title={t("dash.deleteTitle")}>
        <p className="mb-4 text-[17px] text-ink-2">{t("dash.deleteBody", { title: del?.title })}</p>
        <div className="grid grid-cols-2 gap-3">
          <Btn variant="ghost" onClick={() => setDel(null)}>{t("common.cancel")}</Btn>
          <Btn variant="danger" loading={busy === del?._id} onClick={async () => { const id = del._id; await act(id, () => API.delete(`/jobs/${id}`), t("dash.deleted")); setDel(null); }}>{t("common.delete")}</Btn>
        </div>
      </Sheet>
    </AppShell>
  );
}
