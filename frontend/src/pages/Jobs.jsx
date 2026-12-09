import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArrowDownWideNarrow, Briefcase, Search, SearchX } from "lucide-react";
import API from "../utils/api";
import AppShell from "../components/AppShell";
import JobCard from "../components/JobCard";
import { BoardSkeleton, Btn, Card, Chip, EmptyState, ErrorState, Switch, useToast } from "../components/ui";
import { patchUser, getUser } from "../utils/auth";
import { errText } from "../utils/format";
import { SKILLS } from "../utils/skills";

export default function Jobs() {
  const { t } = useTranslation();
  const toast = useToast();
  const [skill, setSkill] = useState("all");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [byWage, setByWage] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [state, setState] = useState("loading"); // loading | ready | error
  const [error, setError] = useState(null);
  const [more, setMore] = useState(false);
  const [applied, setApplied] = useState({}); // jobId -> status
  const [applying, setApplying] = useState(null);
  const [avail, setAvail] = useState(getUser()?.availableToday ?? true);

  // debounce the search box
  useEffect(() => {
    const id = setTimeout(() => setQuery(q.trim()), 350);
    return () => clearTimeout(id);
  }, [q]);

  const params = useMemo(() => ({ skill, location: query, sort: byWage ? "wage" : undefined, limit: 10 }), [skill, query, byWage]);

  const load = useCallback(async (p = 1) => {
    p === 1 ? setState("loading") : setMore(true);
    try {
      const res = await API.get("/jobs", { params: { ...params, page: p } });
      setJobs((cur) => (p === 1 ? res.data.data : [...cur, ...res.data.data]));
      setHasMore(!!res.data.hasMore);
      setPage(p);
      setState("ready");
    } catch (err) {
      setError(err);
      setState("error");
    } finally {
      setMore(false);
    }
  }, [params]);

  useEffect(() => {
    load(1);
  }, [load]);

  useEffect(() => {
    API.get("/applications")
      .then((res) => setApplied(Object.fromEntries((res.data.data || []).filter((a) => a.jobId).map((a) => [a.jobId._id, a.status]))))
      .catch(() => {});
  }, []);

  const apply = async (job) => {
    if (applying) return;
    setApplying(job._id);
    try {
      await API.post("/applications", { jobId: job._id });
      setApplied((a) => ({ ...a, [job._id]: "applied" }));
      toast(t("jobs.applied"));
    } catch (err) {
      if (err.response?.status === 409) setApplied((a) => ({ ...a, [job._id]: a[job._id] || "applied" }));
      toast(errText(err, t("errors.body")) || t("errors.offlineBody"), "error");
    } finally {
      setApplying(null);
    }
  };

  const toggleAvail = async (next) => {
    setAvail(next);
    try {
      await API.put("/auth/profile/update", { availableToday: next });
      patchUser({ availableToday: next });
    } catch {
      setAvail(!next);
      toast(t("errors.body"), "error");
    }
  };

  return (
    <AppShell title={t("jobs.title")}>
      <Card className="flex items-center justify-between gap-4 px-4 py-3">
        <p className="text-[17px] font-medium">{avail ? t("jobs.availableOn") : t("jobs.availableOff")}</p>
        <Switch checked={avail} onChange={toggleAvail} label={t("jobs.availableOn")} />
      </Card>

      <div className="relative mt-3">
        <Search size={20} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("jobs.searchPlace")} aria-label={t("jobs.searchPlace")} className="h-12 w-full rounded-2xl bg-fill pl-11 pr-3 text-[17px] placeholder:text-ink-3" />
      </div>

      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2" role="group" aria-label={t("jobs.filterSkill")}>
        <Chip icon={ArrowDownWideNarrow} active={byWage} onClick={() => setByWage((v) => !v)}>{t("jobs.sortWage")}</Chip>
        <Chip active={skill === "all"} onClick={() => setSkill("all")}>{t("jobs.all")}</Chip>
        {SKILLS.map(({ key, Icon }) => (
          <Chip key={key} icon={Icon} active={skill === key} onClick={() => setSkill(key)}>{t("skills." + key)}</Chip>
        ))}
      </div>

      <div className="mt-3 space-y-4" aria-busy={state === "loading"}>
        {state === "loading" ? <BoardSkeleton /> : null}
        {state === "error" ? <ErrorState error={error} onRetry={() => load(1)} /> : null}
        {state === "ready" && jobs.length === 0 ? (
          <EmptyState icon={query || skill !== "all" ? SearchX : Briefcase} title={query || skill !== "all" ? t("jobs.noResults") : t("jobs.empty")} body={query || skill !== "all" ? t("jobs.noResultsBody") : t("jobs.emptyBody")} action={query || skill !== "all" ? <Btn variant="ghost" onClick={() => { setQ(""); setSkill("all"); }}>{t("jobs.clear")}</Btn> : null} />
        ) : null}
        {state === "ready" && jobs.map((j) => <JobCard key={j._id} job={j} applied={applied[j._id]} applying={applying === j._id} onApply={apply} />)}
        {state === "ready" && hasMore ? <Btn variant="ghost" full loading={more} onClick={() => load(page + 1)}>{t("jobs.more")}</Btn> : null}
      </div>
    </AppShell>
  );
}
