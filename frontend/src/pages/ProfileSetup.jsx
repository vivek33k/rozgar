import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Check } from "lucide-react";
import API from "../utils/api";
import AppShellLite from "../components/PublicShell";
import { Btn, Notice } from "../components/ui";
import { PhotoPicker, ProfileFields, profileValues, validateProfile } from "../components/profile";
import { getUser, homeFor, patchUser } from "../utils/auth";
import { errText, focusFirstError } from "../utils/format";

// Worker: 3 short steps. Contractor: 1 step.
const STEPS = { worker: [["basic"], ["work"], ["place"]], contractor: [["basic", "place"]] };

export default function ProfileSetup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = getUser();
  const role = user?.role || "worker";
  const steps = STEPS[role];
  const [i, setI] = useState(0);
  const [v, setV] = useState(profileValues(user));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [photoUser, setPhotoUser] = useState(user);
  const [formError, setFormError] = useState("");
  const last = i === steps.length - 1;

  const next = async () => {
    const e = validateProfile(role, v, t, steps[i]);
    setErrors(e);
    if (Object.keys(e).length) return focusFirstError();
    if (!last) return setI(i + 1);
    setBusy(true);
    setFormError("");
    try {
      const body = { name: v.name.trim(), location: v.location.trim() };
      if (role === "worker") Object.assign(body, { age: v.age ? Number(v.age) : undefined, skill: v.skill, wages: String(v.wages), workingHours: v.workingHours, availableToday: true });
      await API.post("/auth/profile", body);
      patchUser({ ...body, profileComplete: true });
      navigate(homeFor({ ...getUser() }), { replace: true });
    } catch (err) {
      setFormError(errText(err, t("errors.body")) || t("errors.offlineBody"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShellLite title={t("setup.title")}>
      <h1 className="text-[2rem] font-bold">{t("setup.title")}</h1>
      {steps.length > 1 ? (
        <div className="mt-3" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={i + 1} aria-label={t("setup.progress", { n: i + 1, total: steps.length })}>
          <div className="flex gap-1.5">{steps.map((_, k) => <span key={k} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${k <= i ? "bg-accent" : "bg-fill"}`} />)}</div>
          <p className="mt-2 text-[15px] text-ink-2 num">{t("setup.progress", { n: i + 1, total: steps.length })}</p>
        </div>
      ) : null}

      <div className="mt-6">
        <ProfileFields role={role} v={v} set={(p) => setV((o) => ({ ...o, ...p }))} errors={errors} show={steps[i]} />
        {last && role === "worker" ? (
          <div className="mt-6">
            <p className="mb-2 px-1 text-[15px] font-medium text-ink-2">{t("profile.photo")} <span className="font-normal">({t("common.optional")})</span></p>
            <PhotoPicker user={photoUser} onChange={setPhotoUser} />
          </div>
        ) : null}
      </div>
      {formError ? <Notice className="mt-4">{formError}</Notice> : null}
      <div className="mt-8 flex gap-3">
        {i > 0 ? <Btn variant="ghost" size="lg" onClick={() => setI(i - 1)}>{t("common.back")}</Btn> : null}
        <Btn size="lg" full icon={last ? Check : ArrowRight} loading={busy} onClick={next}>{last ? t("setup.finish") : t("common.next")}</Btn>
      </div>
    </AppShellLite>
  );
}
