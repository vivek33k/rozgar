import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API, { BASE_URL } from "../utils/api";
import LanguageToggle from "../components/LanguageToggle";
import rozgarLogo from "../assets/rozgar-logo.png";
import ImagePreviewModal from "../components/ImagePreviewModal";

export default function WorkerProfile() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [myRating, setMyRating] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/auth/me");
      setProfile(res.data.user);
      setForm({
        name: res.data.user.name || "",
        age: res.data.user.age || "",
        skill: res.data.user.skill || "",
        wages: res.data.user.wages || "",
        workingHours: res.data.user.workingHours || "",
        location: res.data.user.location || "",
      });
      // Fetch own rating
      if (res.data.user._id) {
        try {
          const rRes = await API.get("/ratings/user/" + res.data.user._id);
          setMyRating({ average: rRes.data.average, count: rRes.data.count });
        } catch (_) {}
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await API.put("/auth/profile/update", form);
      setProfile(res.data.user);
      setEditing(false);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("profileImage", file);
    setPhotoUploading(true);
    try {
      const res = await API.post("/auth/profile/photo", formData);
      setProfile((prev) => ({ ...prev, profileImage: res.data.profileImage }));
    } catch (err) {
      alert(err.response?.data?.message || "Photo upload failed");
    } finally {
      setPhotoUploading(false);
    }
  };

  const handlePhotoRemove = async () => {
    setPhotoUploading(true);
    try {
      await API.delete("/auth/profile/photo");
      setProfile((prev) => ({ ...prev, profileImage: null }));
    } catch (err) {
      alert("Failed to remove photo");
    } finally {
      setPhotoUploading(false);
    }
  };

  // ── Shared input class ──────────────────────────────────────────────────────
  const inputCls =
    "w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white text-gray-800 transition-shadow focus:shadow-sm";

  // ── Loading state ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  const initials = (profile?.name || "W")[0].toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/jobs", { replace: true })}
              className="flex items-center gap-1.5 text-gray-500 hover:text-orange-500 transition-colors text-sm font-medium min-h-[40px] px-3 rounded-xl hover:bg-orange-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              <span className="hidden sm:inline font-semibold">{t("applicants.back")}</span>
            </button>
            <div className="w-px h-5 bg-gray-200" />
            <img src={rozgarLogo} alt="Rozgar" className="h-8 w-auto object-contain" />
          </div>
          <LanguageToggle />
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-5">

        {/* ── HERO PROFILE CARD ────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
          {/* Orange gradient top band */}
          <div className="h-24 sm:h-28 bg-gradient-to-r from-orange-500 to-orange-400 relative">
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)", backgroundSize: "30px 30px" }}
            />
          </div>

          <div className="px-5 sm:px-8 pb-6">
            {/* Avatar row — overlaps the band */}
            <div className="flex items-end justify-between -mt-10 sm:-mt-12 mb-4">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div
                  className={
                    "w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shadow-lg bg-orange-500 flex items-center justify-center border-4 border-white" +
                    (profile?.profileImage ? " cursor-pointer" : "")
                  }
                  onClick={() => { if (profile?.profileImage) setPreviewOpen(true); }}
                >
                  {profile?.profileImage ? (
                    <img
                      src={BASE_URL + profile.profileImage}
                      alt="profile"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  ) : (
                    <span className="text-white text-3xl sm:text-4xl font-extrabold">{initials}</span>
                  )}
                </div>

                {/* Edit mode: pencil badge */}
                {editing && (
                  <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-orange-500 rounded-full border-2 border-white flex items-center justify-center shadow-md cursor-pointer hover:bg-orange-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5 text-white" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      className="hidden"
                      disabled={photoUploading}
                      onChange={handlePhotoUpload}
                    />
                  </label>
                )}

                {/* View mode: subtle pencil hint (only when no photo) */}
                {!editing && !profile?.profileImage && (
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full border-2 border-orange-400 flex items-center justify-center shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3 text-orange-400" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </div>
                )}
              </div>

              {/* Edit button — desktop */}
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="hidden sm:flex items-center gap-2 text-sm font-semibold text-orange-500 border border-orange-200 hover:bg-orange-50 px-5 py-2.5 rounded-xl transition-colors flex-shrink-0 min-h-[44px] shadow-sm"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                  {t("profile.edit")}
                </button>
              )}
            </div>

            {/* Name + mobile + role badge */}
            <div className="mb-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight tracking-tight">
                {profile?.name || t("profile.namePlaceholder")}
              </h2>
              <p className="text-gray-500 text-sm font-medium mt-1 tracking-wide">{profile?.mobile}</p>
              <span className="inline-flex items-center gap-1.5 mt-2.5 bg-orange-100 text-orange-600 text-xs font-bold px-3 py-1.5 rounded-full capitalize tracking-wide uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block" />
                {profile?.role
                  ? t(`roles.${String(profile.role).toLowerCase()}`)
                  : t("roles.worker")}
              </span>
              {/* ── My Rating Badge ──────────────────────────────────────── */}
              <div className="mt-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-yellow-600 bg-yellow-50 border border-yellow-200 px-3 py-1.5 rounded-full">
                  <span className="text-yellow-400 text-sm leading-none">★</span>
                  {myRating?.average ? parseFloat(myRating.average).toFixed(1) : "0.0"}
                  <span className="text-gray-400 font-normal">
  ({myRating?.count ?? 0} {t("reviews")})
</span>
                </span>
              </div>
            </div>

            {/* Edit button — mobile full width */}
            {!editing && (
              <button
                onClick={() => setEditing(true)}
                className="sm:hidden w-full py-3 text-sm font-semibold text-orange-500 border border-orange-200 hover:bg-orange-50 rounded-xl transition-colors min-h-[48px] mb-4"
              >
                <span className="flex items-center justify-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                  </svg>
                  {t("profile.edit")}
                </span>
              </button>
            )}

            {/* Skill + Wage + Hours + Location chips */}
            {!editing && (
              <div className="flex flex-wrap gap-2">
                {profile?.skill && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-orange-500 text-white px-3.5 py-1.5 rounded-full shadow-sm">
                  {t(`skills.${profile.skill.toLowerCase()}`, profile.skill)}
                  </span>
                )}
                {profile?.wages && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-green-50 text-green-700 border border-green-200 px-3.5 py-1.5 rounded-full">
                  {t("common.rs")}{profile.wages}{t("common.perDay")}
                  </span>
                )}
                {profile?.workingHours && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-blue-50 text-blue-600 border border-blue-200 px-3.5 py-1.5 rounded-full">
                  {t(`hours.${profile.workingHours}`, profile?.workingHours)}
                  </span>
                )}
                {profile?.location && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-gray-100 text-gray-600 px-3.5 py-1.5 rounded-full">
                  {profile.location}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Preview modal */}
        {previewOpen && profile?.profileImage && (
          <ImagePreviewModal
            src={BASE_URL + profile.profileImage}
            onClose={() => setPreviewOpen(false)}
          />
        )}

        {/* ── EDIT FORM ────────────────────────────────────────────────────── */}
        {editing && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            {/* Form header */}
            <div className="px-6 sm:px-8 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-orange-50 to-white">
              <div>
                <h3 className="font-extrabold text-gray-900 text-lg">{t("profile.workerTitle")}</h3>
                <p className="text-sm text-gray-500 mt-0.5">Update your professional details</p>
              </div>
              <button
                onClick={() => setEditing(false)}
                className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
                aria-label="Close"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="px-6 sm:px-8 py-6 space-y-5">
              {/* Name + Age */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">{t("profile.name")}</label>
                  <input name="name" value={form.name} onChange={handleChange}
                    placeholder={t("profile.namePlaceholder")} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">{t("profile.age")}</label>
                  <input name="age" type="number" value={form.age} onChange={handleChange}
                    placeholder={t("profile.agePlaceholder")} className={inputCls} />
                </div>
              </div>

              {/* Skill */}
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">{t("profile.skill")}</label>
                <select name="skill" value={form.skill} onChange={handleChange} className={inputCls}>
                  <option value="">{t("profile.skillPlaceholder")}</option>
                  <option value="Painter">{t("skills.painter")}</option>
                  <option value="Electrician">{t("skills.electrician")}</option>
                  <option value="Plumber">{t("skills.plumber")}</option>
                  <option value="Carpenter">{t("skills.carpenter")}</option>
                  <option value="Mason">{t("skills.mason")}</option>
                  <option value="Welder">{t("skills.welder")}</option>
                  <option value="Helper">{t("skills.helper")}</option>
                  <option value="Other">{t("skills.other")}</option>
                </select>
              </div>

              {/* Wage + Hours */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">{t("profile.wages")}</label>
                  <input name="wages" type="number" value={form.wages} onChange={handleChange}
                    placeholder={t("profile.wagesPlaceholder")} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">{t("profile.workingHours")}</label>
                  <select name="workingHours" value={form.workingHours} onChange={handleChange} className={inputCls}>
                    <option value="">{t("profile.hoursPlaceholder")}</option>
                    <option value="4 hours">{t("hours.four")}</option>
                    <option value="6 hours">{t("hours.six")}</option>
                    <option value="8 hours">{t("hours.eight")}</option>
                    <option value="10 hours">{t("hours.ten")}</option>
                    <option value="12 hours">{t("hours.twelve")}</option>
                  </select>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">{t("profile.location")}</label>
                <input name="location" value={form.location} onChange={handleChange}
                  placeholder={t("profile.locationPlaceholder")} className={inputCls} />
              </div>

              {/* Remove photo */}
              {profile?.profileImage && (
                <button
                  type="button"
                  onClick={handlePhotoRemove}
                  disabled={photoUploading}
                  className="w-full py-3 text-sm font-semibold text-red-500 border border-red-100 hover:bg-red-50 rounded-xl transition-colors disabled:opacity-60"
                >
                  {photoUploading ? t("profile.removing") : t("profile.removePhoto")}
                </button>
              )}

              {/* Save + Cancel */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-3.5 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold rounded-xl transition-colors disabled:opacity-60 min-h-[52px] shadow-sm hover:shadow-md text-sm tracking-wide"
                >
                  {saving ? t("profile.saving") : t("profile.save")}
                </button>
                <button
                  onClick={() => setEditing(false)}
                  className="flex-1 py-3.5 border border-gray-200 text-gray-600 hover:bg-gray-50 font-semibold rounded-xl transition-colors min-h-[52px] text-sm"
                >
                  {t("contractorDashboard.cancel")}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── PROFILE DETAILS (view mode) ───────────────────────────────────── */}
        {!editing && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <div className="px-6 sm:px-8 py-5 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-900 text-lg">{t("profile.workerTitle")}</h3>
              <p className="text-sm text-gray-500 mt-0.5">
  {t("profile.workerSubtitle", "Your registered details")}
</p>
            </div>

            <div className="px-6 sm:px-8 py-2 grid grid-cols-1 sm:grid-cols-2">
              {[
                { label: t("profile.name"),        value: profile?.name },
                { label: t("profile.mobile"),       value: profile?.mobile },
                { label: t("profile.age"),          value: profile?.age ? profile.age + " " + t("profile.years") : null },
                { label: t("profile.skill"),        value: profile?.skill ? t(`skills.${profile.skill.toLowerCase()}`, profile.skill) : null },
                { label: t("profile.wages"),        value: profile?.wages ? t("common.rs") + profile.wages + t("common.perDay") : null },
                { label: t("profile.workingHours"), value: profile?.workingHours ? t(`hours.${profile.workingHours}`, profile.workingHours) : null },
                { label: t("profile.location"),     value: profile?.location },
              ].map((item, idx, arr) => (
                <div
                  key={item.label}
                  className={
                    "flex items-center gap-4 py-4 border-b border-gray-50" +
                    // Remove bottom border on the last item in each column scenario
                    (idx === arr.length - 1 ? " border-0" : "") +
                    // On sm grid, also remove border from second-to-last if even count
                    (idx === arr.length - 2 && arr.length % 2 === 0 ? " sm:border-0" : "")
                  }
                >
                  
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{item.label}</p>
                    <p className="text-sm text-gray-800 font-semibold mt-0.5 truncate">
                      {item.value || (
                        <span className="text-gray-300 font-normal italic text-xs">{t("profile.notSet")}</span>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── QUICK ACTIONS ────────────────────────────────────────────────── */}
        {!editing && (
          <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
            <div className="px-6 sm:px-8 py-5 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-900 text-lg">{t("profile.quickActions")}</h3>
            </div>

            <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Browse Jobs */}
              <button
                onClick={() => navigate("/jobs", { replace: true })}
                className="group flex items-center gap-3.5 p-5 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white transition-all shadow-sm hover:shadow-orange-200 hover:shadow-md min-h-[68px]"
              >
                <span className="text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">💼</span>
                <div className="text-left">
                  <span className="font-bold text-sm block">{t("nav.browseJobs", "Browse Jobs")}</span>
                  <span className="text-orange-100 text-xs">
  {t("profile.findNextJob", "Find your next job")}
</span>
                </div>
              </button>

              {/* My Applications */}
              <button
                onClick={() => navigate("/my-applications", { replace: true })}
                className="group flex items-center gap-3.5 p-5 rounded-xl bg-gray-900 hover:bg-gray-800 active:bg-black text-white transition-all shadow-sm hover:shadow-gray-300 hover:shadow-md min-h-[68px]"
              >
                <span className="text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">📋</span>
                <div className="text-left">
                  <span className="font-bold text-sm block">{t("nav.myApplications", "My Applications")}</span>
                  <span className="text-gray-400 text-xs">
  {t("profile.trackStatus", "Track your status")}
</span>
                </div>
              </button>

              {/* Logout */}
              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.removeItem("user");
                  navigate("/", { replace: true });
                }}
                className="group flex items-center gap-3.5 p-5 rounded-xl bg-red-50 hover:bg-red-100 active:bg-red-200 text-red-600 border border-red-100 transition-all min-h-[68px]"
              >
                <span className="text-2xl flex-shrink-0 group-hover:scale-110 transition-transform">🚪</span>
                <div className="text-left">
                  <span className="font-bold text-sm block">{t("nav.logout", "Logout")}</span>
                  <span className="text-red-400 text-xs">
  {t("profile.signOutAccount", "Sign out of account")}
</span>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Bottom spacing */}
        <div className="h-4" />
      </div>
    </div>
  );
}