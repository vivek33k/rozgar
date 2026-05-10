import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API from "../utils/api";
import LanguageToggle from "../components/LanguageToggle";
import rozgarLogo from "../assets/rozgar-logo.png";
import { Search } from "lucide-react";
import { translateSkill, translateDescription, resolveNotificationParams } from "../utils/translations";

export default function Jobs() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [wageFilter, setWageFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [workerProfile, setWorkerProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [contractorRatings, setContractorRatings] = useState({});

  const menuRef = useRef(null);
  const notifRef = useRef(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  const fetchJobs = async () => {
    try {
      const res = await API.get("/jobs");
      setJobs(res.data.data);
      setFilteredJobs(res.data.data);
      // Fetch unique contractor ratings
      const uniqueContractorIds = [
        ...new Set(res.data.data.map((j) => j.contractorId).filter(Boolean)),
      ];
      uniqueContractorIds.forEach(fetchContractorRating);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchContractorRating = async (userId) => {
    try {
      const res = await API.get("/ratings/user/" + userId);
      setContractorRatings((prev) => ({
        ...prev,
        [userId]: { average: res.data.average, count: res.data.count },
      }));
    } catch (err) {
      console.log(err);
    }
  };

  const fetchAppliedJobs = async () => {
    try {
      const res = await API.get("/applications");
      const appliedIds = res.data.data.map((app) => app.jobId?._id);
      setAppliedJobs(appliedIds);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchWorkerProfile = async () => {
    try {
      const res = await API.get("/auth/me");
      setWorkerProfile(res.data.user);
    } catch (err) {
      console.log(err);
    }
  };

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

  useEffect(() => {
    fetchJobs();
    fetchAppliedJobs();
    fetchWorkerProfile();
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

  useEffect(() => {
    if (jobs.length > 0 && workerProfile) {
      const recommended = jobs.filter((job) => {
        if (job.status === "closed") return false;
        const skillMatch = workerProfile.skill &&
          job.title.toLowerCase().includes(workerProfile.skill.toLowerCase());
        const locationMatch = workerProfile.location &&
          job.location.toLowerCase().includes(workerProfile.location.toLowerCase());
        return skillMatch || locationMatch;
      });
      setRecommendedJobs(recommended);
    }
  }, [jobs, workerProfile]);

  useEffect(() => {
    applyFilters();
  }, [search, locationFilter, wageFilter, jobs]);

  const applyFilters = () => {
    let result = jobs.filter((job) => job.status !== "closed");
    if (search) {
      result = result.filter((job) =>
        job.title.toLowerCase().includes(search.toLowerCase()) ||
        job.description?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (locationFilter) {
      result = result.filter((job) =>
        job.location.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }
    if (wageFilter) {
      result = result.filter((job) => job.wage >= Number(wageFilter));
    }
    setFilteredJobs(result);
  };

  const clearFilters = () => {
    setSearch("");
    setLocationFilter("");
    setWageFilter("");
  };

  const handleApply = async (jobId) => {
    try {
      await API.post("/applications", { jobId });
      setAppliedJobs((prev) => [...prev, jobId]);
    } catch (err) {
      console.log("ERROR:", err.response?.data);
    }
  };

  const hasActiveFilters = search || locationFilter || wageFilter;

  const getNotificationIcon = (type) => {
    if (type === "accepted") return "✅";
    if (type === "rejected") return "❌";
    return "🔔";
  };

  // ── Shared styles ────────────────────────────────────────────────────────────
  const inputCls = "w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white transition-shadow";

  // ── Skeleton ─────────────────────────────────────────────────────────────────
  const JobCardSkeleton = () => (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm animate-pulse">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex-1 space-y-2.5">
          <div className="h-5 bg-gray-200 rounded-lg w-3/4" />
          <div className="h-3 bg-gray-100 rounded-lg w-full" />
          <div className="h-3 bg-gray-100 rounded-lg w-2/3" />
        </div>
        <div className="h-9 w-24 bg-orange-100 rounded-xl flex-shrink-0" />
      </div>
      <div className="h-4 bg-gray-100 rounded-lg w-1/3 mb-5" />
      <div className="h-12 bg-gray-100 rounded-xl w-full" />
    </div>
  );

  // ── Job Card ──────────────────────────────────────────────────────────────────
  const JobCard = ({ job, isRecommended = false }) => {
    const isApplied = appliedJobs.includes(job._id);

    return (
      <div className={
        "bg-white rounded-2xl overflow-hidden transition-all duration-200 " +
        (isRecommended
          ? "border-2 border-orange-400 shadow-md hover:shadow-xl hover:-translate-y-0.5"
          : "border border-gray-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5")
      }>

        {/* Recommended top strip */}
        {isRecommended && (
          <div className="bg-gradient-to-r from-orange-500 to-orange-400 px-5 py-2 flex items-center gap-2">
            <span className="text-white text-xs font-bold tracking-wide uppercase">
            {t("jobs.recommendedBadge")}
            </span>
          </div>
        )}

        <div className={isRecommended ? "p-5 sm:p-6 bg-orange-50/30" : "p-5 sm:p-6"}>

          {/* Title row + wage */}
          <div className="flex items-start justify-between gap-3 mb-2.5">
            <h3 className="font-extrabold text-gray-900 text-lg sm:text-xl leading-snug flex-1 min-w-0 tracking-tight">
              {translateSkill(job.title, i18n.language)}
            </h3>
            <span className="flex-shrink-0 bg-orange-500 text-white font-extrabold text-sm px-3.5 py-1.5 rounded-xl whitespace-nowrap shadow-sm shadow-orange-200">
              {t("common.rs")}{job.wage}{t("common.perDay")}
            </span>
          </div>

          {/* Description */}
          {job.description && (
            <p className="text-gray-500 text-sm leading-relaxed mb-3.5 line-clamp-2">
              {translateDescription(job.description, i18n.language)}
            </p>
          )}

          {/* Location chip + contractor rating */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-150 px-3 py-1.5 rounded-full">
              <span className="text-gray-400 text-xs"></span>
              {job.location}
            </span>
            {/* Contractor rating */}
            {job.contractorId && (() => {
              const r = contractorRatings[job.contractorId];
              const avg = r?.average ? parseFloat(r.average).toFixed(1) : "0.0";
              const count = r?.count ?? 0;
              return (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-yellow-600 bg-yellow-50 border border-yellow-200 px-2.5 py-1.5 rounded-full">
                  <span className="text-yellow-400 text-sm leading-none">★</span>
                  {avg}
                  <span className="text-gray-400 font-normal">({count} {t("reviews")})</span>
                </span>
              );
            })()}
          </div>

          {/* CTA */}
          {isApplied ? (
            <button
              disabled
              className="w-full py-3.5 rounded-xl bg-green-50 text-green-600 font-bold text-sm border border-green-200 flex items-center justify-center gap-2 min-h-[52px] cursor-default"
            >
              ✓ {t("jobs.applied")}
            </button>
          ) : (
            <button
              onClick={() => handleApply(job._id)}
              className="w-full py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm transition-all hover:shadow-md hover:shadow-orange-200 min-h-[52px]"
            >
              {t("jobs.applyNow")}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* ── NAVBAR ───────────────────────────────────────────────────────────── */}
      <header className="bg-white/95 backdrop-blur border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-3 sm:px-8 py-3 sm:py-3.5 flex items-center justify-between">

          <img src={rozgarLogo} alt="Rozgar" className="h-8 sm:h-9 w-auto object-contain flex-shrink-0" />

          <div className="flex items-center gap-1 sm:gap-2">
            <LanguageToggle />

            {/* Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={handleBellClick}
                className="relative p-2 rounded-xl text-gray-500 hover:text-orange-500 hover:bg-orange-50 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
              >
                <span className="text-lg">🔔</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold leading-none">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-12 w-[310px] sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <h4 className="font-bold text-gray-900 text-sm">{t("notifications.title")}</h4>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-gray-400 hover:text-gray-600 text-lg leading-none min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      {t("notifications.close")}
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-2xl mb-2">🔔</p>
                        <p className="text-gray-400 text-sm">{t("notifications.empty")}</p>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          className={"flex items-start gap-3 px-4 py-3 border-b border-gray-50 " +
                            (n.read ? "opacity-60" : "bg-orange-50/40")}
                        >
                          <span className="text-base mt-0.5 flex-shrink-0">{getNotificationIcon(n.type)}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-gray-700 leading-snug">
                              {(() => {
                                if (!n.messageKey) return n.message;
                                const params = resolveNotificationParams(n, i18n.language);
                                return t(n.messageKey, params);
                              })()}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(n.createdAt).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          {!n.read && (
                            <span className="w-2 h-2 bg-orange-500 rounded-full mt-1.5 flex-shrink-0" />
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
                className="flex flex-col gap-[5px] p-2 rounded-xl hover:bg-gray-100 transition-colors min-h-[40px] min-w-[40px] items-center justify-center"
              >
                <span className="block w-5 h-0.5 bg-gray-600 rounded-full" />
                <span className="block w-5 h-0.5 bg-gray-600 rounded-full" />
                <span className="block w-5 h-0.5 bg-gray-600 rounded-full" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-12 w-52 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                  <button
                    onClick={() => {
  setShowMenu(false);
  navigate("/profile", { replace: true });
}}
                    className="w-full text-left px-5 py-4 text-sm font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-500 transition-colors border-b border-gray-50 flex items-center gap-2.5"
                  >
                    <span>👤</span> {t("nav.myProfile")}
                  </button>
                  <button
                    onClick={() => {
  setShowMenu(false);
  navigate("/my-applications", { replace: true });
}}
                    className="w-full text-left px-5 py-4 text-sm font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-500 transition-colors border-b border-gray-50 flex items-center gap-2.5"
                  >
                    <span>📋</span> {t("nav.myApplications")}
                  </button>
                  <button
                    onClick={() => { setShowMenu(false); handleLogout(); }}
                    className="w-full text-left px-5 py-4 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors flex items-center gap-2.5"
                  >
                    <span>🚪</span> {t("nav.logout")}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── WELCOME BANNER ───────────────────────────────────────────────────── */}
<div className="bg-white border-b border-gray-100">
  <div className="max-w-5xl mx-auto px-4 sm:px-8 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

    <div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
        {t("jobs.welcome", "Welcome,")}{" "}
        <span className="text-orange-500">
          {workerProfile?.name || t("jobs.worker", "Worker")}
        </span>
      </h1>

      <p className="text-gray-400 text-sm font-medium mt-1.5">
        {t("jobs.subtitle", "Find jobs near you")}
      </p>
    </div>

    {filteredJobs.length > 0 && (
      <div className="flex-shrink-0 bg-orange-50 border border-orange-100 rounded-xl px-4 py-2 text-center sm:text-right">
        <p className="text-2xl font-black text-orange-500 leading-none">
          {filteredJobs.length}
        </p>

        <p className="text-xs font-semibold text-orange-400 mt-0.5">
          {t("jobs.found", "Jobs Found")}
        </p>
      </div>
    )}

  </div>
</div>

      {/* ── PAGE BODY ────────────────────────────────────────────────────────── */}
      <div className="max-w-5xl mx-auto px-3 sm:px-8 py-7 space-y-8">

        {/* ── RECOMMENDED JOBS ─────────────────────────────────────────────── */}
        {recommendedJobs.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center text-base flex-shrink-0">
                  ⭐
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight">
                  {t("jobs.recommended")}
                </h2>
              </div>
              <span className="text-xs font-bold bg-orange-100 text-orange-600 px-2.5 py-1 rounded-full">
                {recommendedJobs.length}
              </span>
            </div>
            <p className="text-gray-500 text-sm mb-5 ml-0.5">{t("jobs.recommendedSub")}</p>

            <div className="space-y-4">
              {recommendedJobs.map((job) => (
                <JobCard key={job._id} job={job} isRecommended={true} />
              ))}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 mt-10 mb-1">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs font-bold text-gray-400 tracking-widest uppercase whitespace-nowrap px-1">
                {t("jobs.allJobs")}
              </span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
          </section>
        )}

        {/* ── ALL JOBS SECTION ─────────────────────────────────────────────── */}
        <section>

          {/* Section header row */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
                {t("jobs.title")}
              </h2>
              <p className="text-gray-500 text-sm mt-0.5 font-medium">
                {filteredJobs.length} {t("jobs.found")}
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="ml-2 text-orange-500 hover:underline font-semibold">
                    · {t("jobs.clearFilters")}
                  </button>
                )}
              </p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={
                "text-sm font-semibold px-4 py-2.5 rounded-xl border transition-all min-h-[44px] " +
                (showFilters || hasActiveFilters
                  ? "bg-orange-500 text-white border-orange-500 shadow-sm shadow-orange-200"
                  : "bg-white text-gray-600 border-gray-200 hover:border-orange-300 hover:text-orange-500")
              }
            >
              {hasActiveFilters ? "🔍 " + t("jobs.filterActive") : "⏷ " + t("jobs.filter")}
            </button>
          </div>

          {/* Search bar */}
          <div className="mb-3 relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("jobs.search")}
              className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-shadow shadow-sm"
            />
          </div>

          {/* Filter panel */}
          {showFilters && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 mb-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 text-sm sm:text-base">{t("jobs.filterTitle")}</h3>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-red-500 hover:underline font-semibold min-h-[36px] px-2"
                  >
                    {t("jobs.clearAll")}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    {t("jobs.location")}
                  </label>
                  <input
                    type="text"
                    placeholder={t("jobs.locationPlaceholder")}
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-1.5">
                    {t("jobs.minWage")}
                  </label>
                  <select
                    value={wageFilter}
                    onChange={(e) => setWageFilter(e.target.value)}
                    className={inputCls}
                  >
                    <option value="">{t("jobs.anyWage")}</option>
                    <option value="300">Rs. 300+</option>
                    <option value="500">Rs. 500+</option>
                    <option value="700">Rs. 700+</option>
                    <option value="1000">Rs. 1000+</option>
                    <option value="1500">Rs. 1500+</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Jobs list */}
          {jobs.length === 0 && !hasActiveFilters ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => <JobCardSkeleton key={i} />)}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
              <p className="text-4xl mb-4">🔍</p>
              <p className="text-gray-800 font-extrabold text-lg mb-1">{t("jobs.noJobs")}</p>
              <p className="text-gray-400 text-sm mb-5">{t("jobs.noJobsSubtitle", "Try different keywords or clear filters")}</p>
              <button
                onClick={clearFilters}
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors"
              >
                {t("jobs.clearFilters")}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}