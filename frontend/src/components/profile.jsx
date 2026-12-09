import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Camera, Star, Trash2 } from "lucide-react";
import API from "../utils/api";
import { patchUser } from "../utils/auth";
import { errText } from "../utils/format";
import { SKILLS } from "../utils/skills";
import { Avatar, Btn, Chip, Field, Sheet, useToast } from "./ui";

const HOURS = ["4", "6", "8", "10"];

/* Fields for a profile. `show` picks which groups render: basic | work | place */
export function ProfileFields({ role, v, set, errors = {}, show = ["basic", "work", "place"] }) {
  const { t } = useTranslation();
  const worker = role === "worker";
  return (
    <div className="space-y-5">
      {show.includes("basic") && (
        <>
          <Field label={t("profile.name")} value={v.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" maxLength={60} error={errors.name} />
          {worker ? <Field label={t("profile.age")} type="number" inputMode="numeric" min={16} max={80} value={v.age} onChange={(e) => set({ age: e.target.value })} error={errors.age} /> : null}
        </>
      )}
      {worker && show.includes("work") && (
        <>
          <fieldset tabIndex={-1} data-error={!!errors.skill} className="outline-none">
            <legend className="mb-2 px-1 text-[15px] font-medium text-ink-2">{t("profile.skill")}</legend>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map(({ key, Icon }) => (
                <Chip key={key} icon={Icon} active={v.skill === key} onClick={() => set({ skill: key })}>{t("skills." + key)}</Chip>
              ))}
            </div>
            {errors.skill ? <p role="alert" className="mt-1.5 px-1 text-[15px] font-medium text-bad">{errors.skill}</p> : null}
          </fieldset>
          <Field label={t("profile.wage")} type="number" inputMode="numeric" min={100} max={5000} value={v.wages} onChange={(e) => set({ wages: e.target.value })} hint={t("profile.wageHint")} error={errors.wages} />
          <fieldset>
            <legend className="mb-2 px-1 text-[15px] font-medium text-ink-2">{t("profile.hours")}</legend>
            <div className="flex flex-wrap gap-2">
              {HOURS.map((h) => (
                <Chip key={h} active={String(v.workingHours) === h} onClick={() => set({ workingHours: h })}>{t("common.hours", { count: Number(h) })}</Chip>
              ))}
            </div>
          </fieldset>
        </>
      )}
      {show.includes("place") && (
        <Field label={worker ? t("profile.location") : t("profile.locationContractor")} value={v.location} onChange={(e) => set({ location: e.target.value })} autoComplete="address-level2" maxLength={80} error={errors.location} />
      )}
    </div>
  );
}

export function validateProfile(role, v, t, show = ["basic", "work", "place"]) {
  const e = {};
  if (show.includes("basic") && !v.name?.trim()) e.name = t("profile.needName");
  if (role === "worker" && show.includes("basic") && v.age && (v.age < 16 || v.age > 80)) e.age = t("profile.badAge");
  if (role === "worker" && show.includes("work")) {
    if (!v.skill) e.skill = t("profile.needSkill");
    if (!v.wages || Number(v.wages) < 100) e.wages = t("profile.badWage");
  }
  if (show.includes("place") && !v.location?.trim()) e.location = t("profile.needLocation");
  return e;
}

export const profileValues = (u = {}) => ({
  name: u.name || "",
  age: u.age || "",
  skill: u.skill || "",
  wages: u.wages || "",
  workingHours: u.workingHours || "8",
  location: u.location || "",
  availableToday: u.availableToday ?? true,
});

/* Photo: pick, upload, remove. 2 MB limit matches the server. */
export function PhotoPicker({ user, onChange }) {
  const { t } = useTranslation();
  const toast = useToast();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast(t("profile.photoBig"), "error");
    const fd = new FormData();
    fd.append("profileImage", file);
    setBusy(true);
    try {
      const res = await API.post("/auth/profile/photo", fd);
      patchUser({ profileImage: res.data.profileImage });
      onChange(res.data.user);
    } catch (err) {
      toast(errText(err, t("errors.body")) || t("errors.offlineBody"), "error");
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    setBusy(true);
    try {
      const res = await API.delete("/auth/profile/photo");
      patchUser({ profileImage: null });
      onChange(res.data.user);
    } catch (err) {
      toast(errText(err, t("errors.body")) || t("errors.offlineBody"), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      <Avatar user={user} size={80} />
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} aria-label={t("profile.photo")} tabIndex={-1} />
        <Btn variant="ghost" size="sm" icon={Camera} loading={busy} onClick={() => input.current?.click()}>{user?.profileImage ? t("profile.changePhoto") : t("profile.addPhoto")}</Btn>
        {user?.profileImage ? <Btn variant="ghost" size="sm" icon={Trash2} disabled={busy} onClick={remove}>{t("profile.removePhoto")}</Btn> : null}
      </div>
    </div>
  );
}

/* Stars, read-only */
export function Stars({ value, size = 20 }) {
  return (
    <span className="inline-flex" aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} strokeWidth={2} className={n <= Math.round(value) ? "fill-[#FFB400] text-[#FFB400]" : "text-[#D1D1D6]"} />
      ))}
    </span>
  );
}

/* "4.5 (12)" for a user; renders nothing if there are no ratings. */
export function RatingBadge({ userId }) {
  const { t } = useTranslation();
  const [r, setR] = useState(null);
  useEffect(() => {
    let live = true;
    API.get(`/ratings/user/${userId}`).then((res) => live && setR(res.data)).catch(() => {});
    return () => {
      live = false;
    };
  }, [userId]);
  if (!r) return null;
  if (!r.count) return <span className="text-ink-2">{t("rating.none")}</span>;
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold num" aria-label={t("rating.aria", { avg: r.average, count: r.count })}>
      <Stars value={Number(r.average)} size={18} />
      {r.average} <span className="font-normal text-ink-2">({r.count})</span>
    </span>
  );
}

/* Rate the other person on an application (opens in a sheet) */
export function RateSheet({ open, onClose, applicationId, ratedTo, name, onDone }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!stars || busy) return;
    setBusy(true);
    try {
      await API.post("/ratings", { applicationId, ratedTo, rating: stars, review: review.trim() || undefined });
      toast(t("rating.thanks"));
      onDone?.();
      onClose();
    } catch (err) {
      toast(errText(err, t("errors.body")) || t("errors.offlineBody"), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("rating.title", { name })}>
      <div role="radiogroup" aria-label={t("rating.stars")} className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} role="radio" aria-checked={stars === n} aria-label={t("rating.starN", { count: n })} onClick={() => setStars(n)} className="press flex h-14 flex-1 items-center justify-center rounded-2xl bg-fill">
            <Star size={28} strokeWidth={2} className={n <= stars ? "fill-[#FFB400] text-[#FFB400]" : "text-[#C7C7CC]"} />
          </button>
        ))}
      </div>
      <Field as="textarea" rows={3} className="mt-4" label={t("rating.review")} value={review} onChange={(e) => setReview(e.target.value)} maxLength={300} />
      <Btn full size="lg" className="mt-4" disabled={!stars} loading={busy} onClick={submit}>{t("rating.submit")}</Btn>
    </Sheet>
  );
}
