import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Check, Eye, EyeOff, HardHat, Search, UserPlus } from "lucide-react";
import API from "../utils/api";
import PublicShell from "../components/PublicShell";
import { Btn, Field, Notice } from "../components/ui";
import { setSession } from "../utils/auth";
import { errText, focusFirstError } from "../utils/format";

export default function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(["worker", "contractor"].includes(params.get("role")) ? params.get("role") : "");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (!role) next.role = t("auth.pickRole");
    if (!/^[6-9]\d{9}$/.test(mobile)) next.mobile = t("auth.badMobile");
    if (password.length < 6) next.password = t("auth.shortPassword");
    setErrors(next);
    if (Object.keys(next).length) return focusFirstError();
    setBusy(true);
    try {
      const res = await API.post("/auth/register", { mobile, password, role });
      setSession(res.data.token, { ...res.data.user, profileComplete: false });
      navigate("/profile-setup", { replace: true });
    } catch (err) {
      setErrors({ form: errText(err, t("auth.registerFailed")) || t("errors.offlineBody") });
    } finally {
      setBusy(false);
    }
  };

  const RoleBtn = ({ value, Icon, title }) => (
    <button type="button" aria-pressed={role === value} onClick={() => setRole(value)} className={`press flex min-h-[4.25rem] items-center gap-3 rounded-2xl bg-card px-4 text-left ${role === value ? "shadow-[inset_0_0_0_2px_#0B6EF5]" : "shadow-[inset_0_0_0_1px_rgba(60,60,67,0.16)]"}`}>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-tint text-accent"><Icon size={24} aria-hidden /></span>
      <span className="flex-1 text-[19px] font-semibold">{title}</span>
      {role === value ? <Check size={24} strokeWidth={2.5} className="text-accent" aria-hidden /> : null}
    </button>
  );

  return (
    <PublicShell title={t("auth.register")}>
      <h1 className="text-[2rem] font-bold">{t("auth.register")}</h1>
      <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
        <fieldset tabIndex={-1} data-error={!!errors.role} className="outline-none">
          <legend className="mb-1.5 px-1 text-[15px] font-medium text-ink-2">{t("auth.iAm")}</legend>
          <div className="grid gap-3">
            <RoleBtn value="worker" Icon={HardHat} title={t("home.workerTitle")} />
            <RoleBtn value="contractor" Icon={Search} title={t("home.contractorTitle")} />
          </div>
          {errors.role ? <p role="alert" className="mt-1.5 px-1 text-[15px] font-medium text-bad">{errors.role}</p> : null}
        </fieldset>
        <Field label={t("auth.mobile")} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} placeholder="98XXXXXXXX" error={errors.mobile} />
        <div>
          <Field label={t("auth.password")} type={show ? "text" : "password"} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} hint={t("auth.passwordHint")} error={errors.password} />
          <button type="button" onClick={() => setShow((v) => !v)} className="mt-1 inline-flex min-h-[2.75rem] items-center gap-2 px-1 text-[16px] font-medium text-accent">
            {show ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
            {show ? t("auth.hidePassword") : t("auth.showPassword")}
          </button>
        </div>
        {errors.form ? <Notice>{errors.form}</Notice> : null}
        <Btn type="submit" size="lg" full icon={UserPlus} loading={busy}>{t("auth.register")}</Btn>
      </form>
      <p className="mt-6 text-center text-[17px] text-ink-2">{t("auth.haveAccount")} <Link to="/login" className="font-semibold text-accent">{t("auth.login")}</Link></p>
    </PublicShell>
  );
}
