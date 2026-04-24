import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API from "../utils/api";
import LanguageToggle from "../components/LanguageToggle";
import logo from "../assets/rozgar-logo.png";
import { translateSkill, translateDescription, translatePostedAgo, resolveNotificationParams } from "../utils/translations";

export default function ContractorDashboard() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", location: "", wage: "" });
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", description: "", location: "", wage: "" });
  const [editLoading, setEditLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const menuRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // ── Derived stats ─────────────────────────────────────────────────────────
  const totalJobs  = jobs.length;
  const openJobs   = jobs.filter((j) => j.status === "open").length;
  const closedJobs = jobs.filter((j) => j.status !== "open").length;

  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (raw && raw !== "undefined") setUser(JSON.parse(raw));
    fetchMyJobs();
    fetchNotifications();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifications(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await API.get("/notifications");
      setNotifications(res.data.data);
    } catch (err) {
      console.log(err);
    }
  };

  const markAllRead = async () => {
    try {
      await API.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.log(err);
    }
  };

  const handleBellClick = () => {
    setShowNotifications(!showNotifications);
    setShowMenu(false);
    if (!showNotifications && unreadCount > 0) markAllRead();
  };

  const getNotificationIcon = (type) => {
    if (type === "applied")  return "📋";
    if (type === "accepted") return "✅";
    if (type === "rejected") return "❌";
    return "🔔";
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  const fetchMyJobs = async () => {
    try {
      const res = await API.get("/jobs/my-jobs");
      setJobs(res.data.data);
    } catch (err) {
      console.log(err);
    } finally {
      setFetching(false);
    }
  };

  const handleChange     = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  const handleCreateJob = async () => {
    if (!form.title || !form.location || !form.wage) return alert("Please fill all required fields");
    setLoading(true);
    try {
      await API.post("/jobs", form);
      setForm({ title: "", description: "", location: "", wage: "" });
      setShowCreateForm(false);
      fetchMyJobs();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create job");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm(t("common.confirm_delete"))) return;
    try {
      await API.delete("/jobs/" + jobId);
      fetchMyJobs();
    } catch (err) {
      alert("Failed to delete job");
    }
  };

  const startEditing = (job) => {
    setEditingJob(job._id);
    setEditForm({ title: job.title, description: job.description || "", location: job.location, wage: job.wage });
  };

  const cancelEditing = () => {
    setEditingJob(null);
    setEditForm({ title: "", description: "", location: "", wage: "" });
  };

  const handleEditJob = async (jobId) => {
    if (!editForm.title || !editForm.location || !editForm.wage) return alert("Please fill all required fields");
    setEditLoading(true);
    try {
      await API.put("/jobs/" + jobId, editForm);
      setEditingJob(null);
      fetchMyJobs();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update job");
    } finally {
      setEditLoading(false);
    }
  };

  const handleToggleStatus = async (jobId) => {
    try {
      const res = await API.patch("/jobs/" + jobId + "/status");
      setJobs((prev) =>
        prev.map((j) => j._id === jobId ? { ...j, status: res.data.data.status } : j)
      );
    } catch (err) {
      alert("Failed to update job status");
    }
  };

  // ── Skeleton ──────────────────────────────────────────────────────────────
  const JobSkeleton = () => (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm animate-pulse">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 space-y-2.5">
          <div className="h-5 bg-gray-200 rounded-lg w-2/3" />
          <div className="h-3 bg-gray-100 rounded w-1/4" />
          <div className="h-4 bg-gray-100 rounded w-full" />
          <div className="h-4 bg-gray-100 rounded w-3/4" />
        </div>
        <div className="h-6 w-16 bg-gray-100 rounded-full flex-shrink-0" />
      </div>
      <div className="flex gap-2 mb-4">
        <div className="h-6 w-24 bg-gray-100 rounded-full" />
        <div className="h-6 w-20 bg-gray-100 rounded-full" />
      </div>
      <div className="grid grid-cols-3 gap-2 mb-2">
        <div className="h-10 bg-gray-100 rounded-xl" />
        <div className="h-10 bg-gray-100 rounded-xl" />
        <div className="h-10 bg-gray-100 rounded-xl" />
      </div>
      <div className="h-11 bg-gray-100 rounded-xl mt-2" />
    </div>
  );

  // ── Shared input class ────────────────────────────────────────────────────
  const inputCls =
    "w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white text-gray-800 transition-shadow focus:shadow-sm";

  // ── Shared form label class ───────────────────────────────────────────────
  const labelCls = "block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5";

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">

          {/* Brand */}
          <div className="flex items-center flex-shrink-0">
            <img src={logo} alt="Rozgar" className="h-8 sm:h-9 w-auto object-contain" />
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageToggle />

            {/* Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={handleBellClick}
                className="relative p-2.5 rounded-xl text-gray-500 hover:text-orange-500 hover:bg-orange-50 transition-colors min-h-[42px] min-w-[42px] flex items-center justify-center"
              >
                <span className="text-xl">🔔</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 bg-red-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center font-extrabold leading-none">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-14 w-[340px] sm:w-[360px] bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <div>
                      <h4 className="font-extrabold text-gray-900 text-sm">{t("notifications.title")}</h4>
                      {unreadCount > 0 && (
                        <p className="text-xs text-orange-500 font-semibold mt-0.5">{unreadCount} unread</p>
                      )}
                    </div>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 w-8 h-8 flex items-center justify-center rounded-xl transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="py-12 px-6 text-center">
                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3 text-2xl">🔔</div>
                        <p className="text-gray-400 text-sm font-medium">{t("notifications.empty")}</p>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          className={
                            "flex items-start gap-3 px-5 py-3.5 border-b border-gray-50 transition-colors last:border-0 " +
                            (n.read ? "opacity-60" : "bg-orange-50/50")
                          }
                        >
                          <span className="text-base mt-0.5 flex-shrink-0">{getNotificationIcon(n.type)}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-700 leading-snug font-medium">
                              {(() => {
                                try {
                                  if (!n.messageKey) return n.message;
                                  let params = {};
                                  if (typeof n.messageParams === "string") {
                                    params = JSON.parse(n.messageParams || "{}");
                                  } else if (typeof n.messageParams === "object" && n.messageParams !== null) {
                                    params = n.messageParams;
                                  }
                                  if (params.skill) params.skill = translateSkill(params.skill, i18n.language);
                                  if (params.title) params.title = translateSkill(params.title, i18n.language);
                                  return t(n.messageKey, params);
                                } catch (err) {
                                  console.log("Notification parse error:", err, n);
                                  return n.message || "Notification";
                                }
                              })()}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(n.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
                              })}
                            </p>
                          </div>
                          {!n.read && (
                            <span className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Hamburger */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => { setShowMenu(!showMenu); setShowNotifications(false); }}
                className="flex flex-col gap-[5px] p-2.5 rounded-xl hover:bg-gray-100 transition-colors min-h-[42px] min-w-[42px] items-center justify-center"
              >
                <span className="block w-5 h-0.5 bg-gray-600 rounded-full" />
                <span className="block w-5 h-0.5 bg-gray-600 rounded-full" />
                <span className="block w-5 h-0.5 bg-gray-600 rounded-full" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-14 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                  <button
                    onClick={() => {
  setShowMenu(false);
  navigate("/contractor-profile", { replace: true });
}}
                    className="w-full text-left px-5 py-4 text-sm font-semibold text-gray-700 hover:bg-orange-50 hover:text-orange-500 transition-colors border-b border-gray-50 flex items-center gap-3"
                  >
                    <span>👤</span> {t("nav.myProfile")}
                  </button>
                  <button
                    onClick={() => { setShowMenu(false); handleLogout(); }}
                    className="w-full text-left px-5 py-4 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors flex items-center gap-3"
                  >
                    <span>🚪</span> {t("nav.logout")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">

        {/* ── WELCOME ──────────────────────────────────────────────────────── */}
<div>
  <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
    {t("contractorDashboard.welcome")}{" "}
    <span className="text-orange-500">
      {user?.name || t("contractorDashboard.contractor")}
    </span>
  </h2>

  <p className="text-gray-400 text-sm font-medium mt-1.5">
    {t("contractorDashboard.subtitle")}
  </p>
</div>

        {/* ── SUMMARY STATS ────────────────────────────────────────────────── */}
        {!fetching && (
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {/* Total */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 text-center">
              <p className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-none">{totalJobs}</p>
              <p className="text-xs sm:text-sm text-gray-400 mt-2 font-bold uppercase tracking-wider">
                {t("contractorDashboard.totalJobs", "Total")}
              </p>
            </div>
            {/* Open */}
            <div className="bg-green-50 rounded-2xl border border-green-100 shadow-sm p-4 sm:p-5 text-center">
              <p className="text-3xl sm:text-4xl font-extrabold text-green-600 leading-none">{openJobs}</p>
              <p className="text-xs sm:text-sm text-green-600 mt-2 font-bold uppercase tracking-wider">
                {t("contractorDashboard.open", "Open")}
              </p>
            </div>
            {/* Closed */}
            <div className="bg-gray-100 rounded-2xl border border-gray-200 shadow-sm p-4 sm:p-5 text-center">
              <p className="text-3xl sm:text-4xl font-extrabold text-gray-500 leading-none">{closedJobs}</p>
              <p className="text-xs sm:text-sm text-gray-500 mt-2 font-bold uppercase tracking-wider">
                {t("contractorDashboard.closed", "Closed")}
              </p>
            </div>
          </div>
        )}

        {/* ── POST JOB BUTTON ──────────────────────────────────────────────── */}
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className={
            "w-full py-4 font-bold rounded-xl transition-all text-sm sm:text-base min-h-[56px] flex items-center justify-center gap-2 " +
            (showCreateForm
              ? "bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200"
              : "bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white shadow-md hover:shadow-lg hover:shadow-orange-200")
          }
        >
          {showCreateForm ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              {t("contractorDashboard.cancel")}
            </>
          ) : (
            <>
              
              {t("contractorDashboard.postJob")}
            </>
          )}
        </button>

        {/* ── CREATE FORM ──────────────────────────────────────────────────── */}
        {showCreateForm && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-md overflow-hidden">
            <div className="px-6 sm:px-8 py-5 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-white">
              <h3 className="font-extrabold text-gray-900 text-lg">{t("contractorDashboard.jobDetails")}</h3>
              <p className="text-sm text-gray-400 mt-0.5">Fill in the details to post a new job</p>
            </div>
            <div className="px-6 sm:px-8 py-6 space-y-5">
              <div>
                <label className={labelCls}>{t("contractorDashboard.jobTitle")} <span className="text-red-400 normal-case">*</span></label>
                <input name="title" value={form.title} placeholder={t("contractorDashboard.jobTitlePlaceholder")} onChange={handleChange} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>{t("contractorDashboard.description")}</label>
                <textarea name="description" value={form.description} placeholder={t("contractorDashboard.descriptionPlaceholder")} onChange={handleChange} rows={3}
                  className={inputCls + " resize-none"} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>{t("contractorDashboard.locationLabel")} <span className="text-red-400 normal-case">*</span></label>
                  <input name="location" value={form.location} placeholder={t("contractorDashboard.locationPlaceholder")} onChange={handleChange} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>{t("contractorDashboard.wage")} <span className="text-red-400 normal-case">*</span></label>
                  <input name="wage" type="number" value={form.wage} placeholder={t("contractorDashboard.wagePlaceholder")} onChange={handleChange} className={inputCls} />
                </div>
              </div>
              <button
                onClick={handleCreateJob}
                disabled={loading}
                className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold rounded-xl transition-colors disabled:opacity-60 min-h-[52px] shadow-sm hover:shadow-md text-sm tracking-wide"
              >
                {loading ? t("contractorDashboard.posting") : t("contractorDashboard.postJobBtn")}
              </button>
            </div>
          </div>
        )}

        {/* ── MY JOBS SECTION ──────────────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <h3 className="font-extrabold text-gray-900 text-lg sm:text-xl tracking-tight">
                {t("contractorDashboard.myJobs")}
              </h3>
              {!fetching && (
                <span className="text-xs font-bold text-gray-500 bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-full">
                  {jobs.length}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {fetching ? (
              [1, 2, 3].map((i) => <JobSkeleton key={i} />)
            ) : jobs.length === 0 ? (

              /* ── EMPTY STATE ──────────────────────────────────────────────── */
              <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center shadow-sm">
                <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">
                  📋
                </div>
                <p className="text-gray-900 font-bold text-lg mb-1">{t("contractorDashboard.noJobs")}</p>
                <p className="text-gray-400 text-sm mb-6">Post your first job to start receiving applications.</p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm px-8 py-3.5 rounded-xl transition-colors shadow-sm hover:shadow-md min-h-[48px]"
                >
                  + {t("contractorDashboard.postJob")}
                </button>
              </div>

            ) : (
              jobs.map((job) => (
                <div
                  key={job._id}
                  className={
                    "bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md " +
                    (job.status === "open" ? "border-gray-100" : "border-gray-200 opacity-80")
                  }
                >
                  {editingJob === job._id ? (

                    /* ── EDIT FORM ──────────────────────────────────────────── */
                    <div>
                      <div className="px-6 sm:px-7 py-5 border-b border-gray-100 bg-gradient-to-r from-orange-50 to-white flex items-center justify-between">
                        <div>
                          <h4 className="font-extrabold text-gray-900 text-base">{t("contractorDashboard.editJob")}</h4>
                          <p className="text-xs text-gray-400 mt-0.5">Update job details below</p>
                        </div>
                        <button
                          onClick={cancelEditing}
                          className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
                          aria-label="Close"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                      <div className="px-6 sm:px-7 py-5 space-y-4">
                        <div>
                          <label className={labelCls}>{t("contractorDashboard.jobTitle")}</label>
                          <input name="title" value={editForm.title} onChange={handleEditChange} className={inputCls} />
                        </div>
                        <div>
                          <label className={labelCls}>{t("contractorDashboard.description")}</label>
                          <textarea name="description" value={editForm.description} onChange={handleEditChange} rows={3}
                            className={inputCls + " resize-none"} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={labelCls}>{t("contractorDashboard.locationLabel")}</label>
                            <input name="location" value={editForm.location} onChange={handleEditChange} className={inputCls} />
                          </div>
                          <div>
                            <label className={labelCls}>{t("contractorDashboard.wage")}</label>
                            <input name="wage" type="number" value={editForm.wage} onChange={handleEditChange} className={inputCls} />
                          </div>
                        </div>
                        <div className="flex gap-3 pt-1">
                          <button
                            onClick={() => handleEditJob(job._id)}
                            disabled={editLoading}
                            className="flex-1 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm transition-colors disabled:opacity-60 min-h-[48px] shadow-sm"
                          >
                            {editLoading ? t("contractorDashboard.saving") : t("contractorDashboard.saveChanges")}
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="flex-1 py-3.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-semibold text-sm transition-colors min-h-[48px]"
                          >
                            {t("contractorDashboard.cancel")}
                          </button>
                        </div>
                      </div>
                    </div>

                  ) : (

                    /* ── JOB CARD VIEW ──────────────────────────────────────── */
                    <div className="p-5 sm:p-6">

                      {/* Top row: title + status badge */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-extrabold text-gray-900 text-base sm:text-lg leading-snug truncate tracking-tight">
                            {translateSkill(job.title, i18n.language)}
                          </h3>
                          {job.createdAt && (
                            <p className="text-xs text-gray-400 font-medium mt-0.5">
                              {translatePostedAgo(job.createdAt, i18n.language)}
                            </p>
                          )}
                        </div>
                        <span className={
                          "flex-shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full tracking-wide " +
                          (job.status === "open"
                            ? "bg-green-100 text-green-700 border border-green-200"
                            : "bg-gray-100 text-gray-500 border border-gray-200")
                        }>
                          <span className={"w-1.5 h-1.5 rounded-full " + (job.status === "open" ? "bg-green-500" : "bg-gray-400")} />
                          {job.status === "open" ? t("contractorDashboard.open") : t("contractorDashboard.closed")}
                        </span>
                      </div>

                      {/* Description */}
                      {job.description && (
                        <p className="text-gray-500 text-sm leading-relaxed mb-3.5 line-clamp-2">
                          {translateDescription(job.description, i18n.language)}
                        </p>
                      )}

                      {/* Location + Wage chips */}
                      <div className="flex flex-wrap gap-2 mb-5">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                        {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-full">
                        {t("common.rs")}{job.wage}{t("common.perDay")}
                        </span>
                      </div>

                      {/* Action buttons: Edit / Close-Reopen / Delete */}
                      <div className="grid grid-cols-3 gap-2 mb-2.5">
                        <button
                          onClick={() => startEditing(job)}
                          className="py-2.5 rounded-xl border border-orange-200 text-orange-600 hover:bg-orange-50 font-semibold text-sm transition-colors min-h-[44px] flex items-center justify-center gap-1"
                        >
                        {t("contractorDashboard.edit")}
                        </button>
                        <button
                          onClick={() => handleToggleStatus(job._id)}
                          className={
                            "py-2.5 rounded-xl border font-semibold text-sm transition-colors min-h-[44px] flex items-center justify-center gap-1 " +
                            (job.status === "open"
                              ? "border-gray-200 text-gray-500 hover:bg-gray-50"
                              : "border-green-200 text-green-600 hover:bg-green-50")
                          }
                        >
                          {job.status === "open"
                            ?t("contractorDashboard.closeJob")
                            :t("contractorDashboard.reopenJob")}
                        </button>
                        <button
                          onClick={() => handleDeleteJob(job._id)}
                          className="py-2.5 rounded-xl border border-red-100 text-red-500 hover:bg-red-50 font-semibold text-sm transition-colors min-h-[44px] flex items-center justify-center gap-1"
                        >
                        {t("contractorDashboard.delete")}
                        </button>
                      </div>

                      {/* View Applicants */}
                      <button
                       onClick={() =>
  navigate("/applicants/" + job._id, { replace: true })
}
                        className="w-full py-3.5 rounded-xl bg-gray-900 hover:bg-gray-800 active:bg-black text-white font-bold text-sm transition-colors min-h-[48px] flex items-center justify-center gap-2 shadow-sm hover:shadow-gray-300 hover:shadow-md"
                      >
                      {t("contractorDashboard.viewApplicants")}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Bottom spacing */}
        <div className="h-4" />
      </div>
    </div>
  );
}