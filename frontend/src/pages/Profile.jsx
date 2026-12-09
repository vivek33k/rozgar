import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LogOut, Save } from "lucide-react";
import API from "../utils/api";
import AppShell from "../components/AppShell";
import { PhotoPicker, ProfileFields, RatingBadge, profileValues, validateProfile } from "../components/profile";
import { BoardSkeleton, Btn, Card, ErrorState, useToast } from "../components/ui";
import useFetch from "../utils/useFetch";
import { clearSession, patchUser } from "../utils/auth";
import { errText } from "../utils/format";

// One page for both roles: contractors simply see fewer fields.
function Editor({ me, role }) {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const [user, setUser] = useState(me);
  const [v, setV] = useState(profileValues(me));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);

  const save = async () => {
    const e = validateProfile(role, v, t);
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const body = { name: v.name.trim(), location: v.location.trim() };
      if (role === "worker") Object.assign(body, { age: v.age ? Number(v.age) : undefined, skill: v.skill, wages: String(v.wages), workingHours: v.workingHours });
      const res = await API.put("/auth/profile/update", body);
      patchUser(res.data.user);
      setUser(res.data.user);
      setDirty(false);
      toast(t("profile.saved"));
    } catch (err) {
      toast(errText(err, t("errors.body")) || t("errors.offlineBody"), "error");
    } finally {
      setBusy(false);
    }
  };

  const logout = () => {
    clearSession();
    navigate("/", { replace: true });
  };

  return (
    <div className="space-y-7">
      <Card as="section" className="p-5">
        <PhotoPicker user={user} onChange={(u) => setUser(u)} />
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          <p className="text-[17px] font-medium num">+91 {user.mobile}</p>
          <RatingBadge userId={user._id} />
        </div>
      </Card>
      <section>
        <ProfileFields role={role} v={v} set={(p) => { setV((o) => ({ ...o, ...p })); setDirty(true); }} errors={errors} />
        <Btn size="lg" full icon={Save} className="mt-6" loading={busy} disabled={!dirty} onClick={save}>{t("profile.save")}</Btn>
      </section>
      <Btn variant="ghost" full icon={LogOut} className="!text-bad" onClick={logout}>{t("nav.logout")}</Btn>
    </div>
  );
}

export default function Profile({ role }) {
  const { t } = useTranslation();
  const { data, loading, error, reload } = useFetch(async () => (await API.get("/auth/me")).data.user, []);
  return (
    <AppShell title={t("profile.title")}>
      {loading ? <BoardSkeleton rows={2} /> : null}
      {error ? <ErrorState error={error} onRetry={reload} /> : null}
      {data ? <Editor me={data} role={role} /> : null}
    </AppShell>
  );
}
