import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API from "../utils/api";
import PublicShell from "../components/PublicShell";
import { Btn, Field, Notice, useToast } from "../components/ui";
import { errText } from "../utils/format";

export default function ForgotPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [demoOtp, setDemoOtp] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (fn) => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(errText(err, t("errors.body")) || t("errors.offlineBody"));
    } finally {
      setBusy(false);
    }
  };

  const send = (e) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(mobile)) return setError(t("auth.badMobile"));
    run(async () => {
      const res = await API.post("/auth/forgot-password/send-otp", { mobile });
      setDemoOtp(res.data.otp || "");
      setStep(2);
    });
  };
  const verify = (e) => {
    e.preventDefault();
    run(async () => {
      await API.post("/auth/forgot-password/verify-otp", { mobile, otp });
      setStep(3);
    });
  };
  const reset = (e) => {
    e.preventDefault();
    if (pw.length < 6) return setError(t("auth.shortPassword"));
    run(async () => {
      await API.post("/auth/forgot-password/reset", { mobile, otp, newPassword: pw });
      toast(t("auth.resetDone"));
      navigate("/login", { replace: true });
    });
  };

  return (
    <PublicShell title={t("auth.forgot")}>
      <h1 className="text-[2rem] font-bold">{t("auth.forgot")}</h1>
      <p className="mt-1 text-[17px] text-ink-2">{t("auth.step", { n: step, total: 3 })}</p>

      {step === 1 && (
        <form onSubmit={send} className="mt-6 space-y-5" noValidate>
          <Field label={t("auth.mobile")} type="tel" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} placeholder="98XXXXXXXX" />
          {error ? <Notice>{error}</Notice> : null}
          <Btn type="submit" size="lg" full loading={busy}>{t("auth.sendOtp")}</Btn>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={verify} className="mt-6 space-y-5" noValidate>
          {demoOtp ? <Notice kind="info">{t("auth.demoOtp")} <span className="text-xl font-bold num">{demoOtp}</span></Notice> : null}
          <Field label={t("auth.otp")} inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} autoComplete="one-time-code" />
          {error ? <Notice>{error}</Notice> : null}
          <Btn type="submit" size="lg" full loading={busy}>{t("auth.verify")}</Btn>
        </form>
      )}
      {step === 3 && (
        <form onSubmit={reset} className="mt-6 space-y-5" noValidate>
          <Field label={t("auth.newPassword")} type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} hint={t("auth.passwordHint")} />
          {error ? <Notice>{error}</Notice> : null}
          <Btn type="submit" size="lg" full loading={busy}>{t("auth.reset")}</Btn>
        </form>
      )}
      <p className="mt-6 text-center text-[17px]"><Link to="/login" className="font-semibold text-accent">{t("auth.backToLogin")}</Link></p>
    </PublicShell>
  );
}
