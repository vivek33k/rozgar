import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, LogIn } from "lucide-react";
import API from "../utils/api";
import PublicShell from "../components/PublicShell";
import { Btn, Field, Notice } from "../components/ui";
import { setSession, homeFor } from "../utils/auth";
import { errText } from "../utils/format";

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const expired = sessionStorage.getItem("rozgar_expired");

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!/^[6-9]\d{9}$/.test(mobile)) return setError(t("auth.badMobile"));
    if (!password) return setError(t("auth.needPassword"));
    setBusy(true);
    setError("");
    sessionStorage.removeItem("rozgar_expired");
    try {
      const res = await API.post("/auth/login", { mobile, password });
      setSession(res.data.token, res.data.user);
      navigate(homeFor(res.data.user), { replace: true });
    } catch (err) {
      setError(err.response?.status === 400 ? t("auth.loginFailed") : errText(err, t("errors.body")) || t("errors.offlineBody"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <PublicShell title={t("auth.login")}>
      <h1 className="text-[2rem] font-bold">{t("auth.login")}</h1>
      {expired ? <Notice kind="info" className="mt-4">{t("auth.expired")}</Notice> : null}
      <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
        <Field label={t("auth.mobile")} type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} placeholder="98XXXXXXXX" />
        <div>
          <Field label={t("auth.password")} type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="button" onClick={() => setShow((v) => !v)} className="mt-1 inline-flex min-h-[2.75rem] items-center gap-2 px-1 text-[16px] font-medium text-accent">
            {show ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
            {show ? t("auth.hidePassword") : t("auth.showPassword")}
          </button>
        </div>
        {error ? <Notice>{error}</Notice> : null}
        <Btn type="submit" size="lg" full icon={LogIn} loading={busy}>{t("auth.login")}</Btn>
      </form>
      <p className="mt-6 text-center text-[17px]"><Link to="/forgot" className="font-semibold text-accent">{t("auth.forgot")}</Link></p>
      <p className="mt-3 text-center text-[17px] text-ink-2">{t("auth.noAccount")} <Link to="/register" className="font-semibold text-accent">{t("auth.register")}</Link></p>
    </PublicShell>
  );
}
