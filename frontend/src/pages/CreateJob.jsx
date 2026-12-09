import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Minus, Plus, Send } from "lucide-react";
import API from "../utils/api";
import AppShell from "../components/AppShell";
import { Btn, Chip, Field, ErrorState, BoardSkeleton, Notice, useToast } from "../components/ui";
import { errText, focusFirstError } from "../utils/format";
import { SKILLS } from "../utils/skills";

function Stepper({ label, value, min, max, onChange, suffix }) {
  const { t } = useTranslation();
  const b = "press flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-fill text-accent disabled:opacity-40";
  return (
    <div>
      <p className="mb-1.5 px-1 text-[15px] font-medium text-ink-2">{label}</p>
      <div className="flex min-h-[3.25rem] items-center justify-between gap-1 rounded-2xl bg-card px-1.5 shadow-[inset_0_0_0_1px_rgba(60,60,67,0.16)]">
        <button type="button" className={b} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={t("common.decrease", { label })}><Minus size={20} aria-hidden /></button>
        <p className="min-w-0 text-center text-[19px] font-semibold num" aria-live="polite">{value}{suffix ? <span className="ml-1 text-[15px] font-medium text-ink-2">{suffix}</span> : null}</p>
        <button type="button" className={b} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={t("common.increase", { label })}><Plus size={20} aria-hidden /></button>
      </div>
    </div>
  );
}

const today = () => new Date().toISOString().slice(0, 10);

export default function CreateJob() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const editId = params.get("edit");
  const [v, setV] = useState({ skill: "", title: "", wage: "", location: "", workersNeeded: 1, durationDays: 1, startDate: "", description: "" });
  const [titleTouched, setTitleTouched] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [load, setLoad] = useState(editId ? "loading" : "ready");
  const set = (p) => setV((o) => ({ ...o, ...p }));

  useEffect(() => {
    if (!editId) return;
    API.get(`/jobs/${editId}`)
      .then((r) => {
        const j = r.data.data;
        setV({ skill: j.skill || "", title: j.title, wage: j.wage, location: j.location, workersNeeded: j.workersNeeded || 1, durationDays: j.durationDays || 1, startDate: j.startDate ? j.startDate.slice(0, 10) : "", description: j.description || "" });
        setTitleTouched(true);
        setLoad("ready");
      })
      .catch(() => setLoad("error"));
  }, [editId]);

  const pickSkill = (key) => set({ skill: key, title: titleTouched ? v.title : t("skills." + key) });

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (!v.skill) next.skill = t("post.needSkill");
    if (!v.title.trim()) next.title = t("post.needTitle");
    if (!v.wage || Number(v.wage) < 100) next.wage = t("post.badWage");
    if (!v.location.trim()) next.location = t("post.needLocation");
    setErrors(next);
    if (Object.keys(next).length) return focusFirstError();
    setBusy(true);
    const body = { skill: v.skill, title: v.title.trim(), wage: Number(v.wage), location: v.location.trim(), workersNeeded: v.workersNeeded, durationDays: v.durationDays, description: v.description.trim(), startDate: v.startDate || null };
    try {
      if (editId) await API.put(`/jobs/${editId}`, body);
      else await API.post("/jobs", body);
      toast(editId ? t("post.updated") : t("post.posted"));
      navigate("/contractor-dashboard", { replace: true });
    } catch (err) {
      setErrors({ form: errText(err, t("errors.body")) || t("errors.offlineBody") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell title={editId ? t("post.editTitle") : t("post.title")} back="/contractor-dashboard">
      {load === "loading" ? <BoardSkeleton rows={2} /> : load === "error" ? <ErrorState error={{}} onRetry={() => window.location.reload()} /> : (
        <form onSubmit={submit} className="space-y-6" noValidate>
          <fieldset tabIndex={-1} data-error={!!errors.skill} className="outline-none">
            <legend className="mb-1.5 px-1 text-[15px] font-medium text-ink-2">{t("post.skill")}</legend>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map(({ key, Icon }) => <Chip key={key} icon={Icon} active={v.skill === key} onClick={() => pickSkill(key)}>{t("skills." + key)}</Chip>)}
            </div>
            {errors.skill ? <p role="alert" className="mt-1.5 px-1 text-[15px] font-medium text-bad">{errors.skill}</p> : null}
          </fieldset>
          <Field label={t("post.wage")} type="number" inputMode="numeric" min={100} max={20000} value={v.wage} onChange={(e) => set({ wage: e.target.value })} hint={t("post.wageHint")} error={errors.wage} />
          <Field label={t("post.location")} value={v.location} onChange={(e) => set({ location: e.target.value })} maxLength={80} error={errors.location} hint={t("post.locationHint")} />
          <div className="grid grid-cols-2 gap-4">
            <Stepper label={t("post.workers")} value={v.workersNeeded} min={1} max={50} onChange={(n) => set({ workersNeeded: n })} />
            <Stepper label={t("post.duration")} value={v.durationDays} min={1} max={90} onChange={(n) => set({ durationDays: n })} suffix={t("post.daysShort")} />
          </div>
          <Field label={t("post.startDate")} type="date" min={today()} value={v.startDate} onChange={(e) => set({ startDate: e.target.value })} hint={t("common.optional")} />
          <Field label={t("post.jobTitle")} value={v.title} onChange={(e) => { setTitleTouched(true); set({ title: e.target.value }); }} maxLength={80} error={errors.title} />
          <Field as="textarea" rows={3} label={t("post.details")} value={v.description} onChange={(e) => set({ description: e.target.value })} maxLength={500} hint={t("common.optional")} />
          {errors.form ? <Notice>{errors.form}</Notice> : null}
          <Btn type="submit" size="lg" full icon={Send} loading={busy}>{editId ? t("post.save") : t("post.publish")}</Btn>
        </form>
      )}
    </AppShell>
  );
}
