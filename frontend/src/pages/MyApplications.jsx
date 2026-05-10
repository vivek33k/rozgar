import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API, { BASE_URL } from "../utils/api";
import LanguageToggle from "../components/LanguageToggle";
import { translateSkill, translateDescription, translateAppliedAgo } from "../utils/translations";
import rozgarLogo from "../assets/rozgar-logo.png";
import ImagePreviewModal from "../components/ImagePreviewModal";
import { Phone } from "lucide-react";
// ── Star Rating (logic unchanged) ─────────────────────────────────────────────
function StarRating({ value, onChange, disabled }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          disabled={disabled}
          onClick={() => onChange(star)}
          className={
            "text-2xl sm:text-3xl transition-all min-w-[36px] min-h-[36px] flex items-center justify-center hover:scale-110 " +
            (star <= value ? "text-yellow-400" : "text-gray-200 hover:text-yellow-300")
          }
        >
          {star <= value ? "★" : "☆"}
        </button>
      ))}
    </div>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
const ApplicationSkeleton = () => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm animate-pulse">
    <div className="flex items-start justify-between gap-3 mb-4">
      <div className="flex items-start gap-3 flex-1">
        <div className="w-11 h-11 bg-gray-100 rounded-xl flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-5 bg-gray-200 rounded-lg w-3/4" />
          <div className="h-3 bg-gray-100 rounded-lg w-1/4" />
        </div>
      </div>
      <div className="h-6 w-20 bg-gray-100 rounded-full flex-shrink-0" />
    </div>
    <div className="h-4 bg-gray-100 rounded-lg w-full mb-2" />
    <div className="h-4 bg-gray-100 rounded-lg w-2/3 mb-4" />
    <div className="flex gap-2 mb-4">
      <div className="h-6 w-24 bg-gray-100 rounded-full" />
      <div className="h-6 w-20 bg-gray-100 rounded-full" />
    </div>
    <div className="h-12 bg-gray-100 rounded-xl" />
  </div>
);

export default function MyApplications() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState({});
  const [reviews, setReviews] = useState({});
  const [rated, setRated] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [previewSrc, setPreviewSrc] = useState(null);
  const [contractorRatings, setContractorRatings] = useState({});

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await API.get("/applications");
      const apps = res.data.data;
      setApplications(apps);
      for (const app of apps) {
        if (app.status === "accepted") checkRated(app._id);
        const contractorId = app.jobId?.contractorId?._id;
        if (contractorId) fetchContractorRating(contractorId);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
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

  const checkRated = async (appId) => {
    try {
      const res = await API.get("/ratings/check/" + appId);
      setRated((prev) => ({ ...prev, [appId]: res.data.rated }));
    } catch (err) {
      console.log(err);
    }
  };

  const handleRatingChange = (appId, value) => {
    setRatings((prev) => ({ ...prev, [appId]: value }));
  };

  const handleReviewChange = (appId, value) => {
    setReviews((prev) => ({ ...prev, [appId]: value }));
  };

  const submitRating = async (app) => {
    const rating = ratings[app._id];
    if (!rating) return alert("Please select a star rating");
    setSubmitting((prev) => ({ ...prev, [app._id]: true }));
    try {
      await API.post("/ratings", {
        applicationId: app._id,
        ratedTo: app.jobId?.contractorId,
        rating,
        review: reviews[app._id] || "",
      });
      setRated((prev) => ({ ...prev, [app._id]: true }));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to submit rating");
    } finally {
      setSubmitting((prev) => ({ ...prev, [app._id]: false }));
    }
  };

  const getStatusLabel = (status) => {
    if (status === "accepted") return t("applications.accepted");
    if (status === "rejected") return t("applications.rejected");
    return t("applications.pending");
  };

  const getStatusStyle = (status) => {
    if (status === "accepted") return "bg-green-100 text-green-700 border border-green-200";
    if (status === "rejected") return "bg-red-100 text-red-600 border border-red-200";
    return "bg-orange-100 text-orange-600 border border-orange-200";
  };

  const getStatusDot = (status) => {
    if (status === "accepted") return "bg-green-500";
    if (status === "rejected") return "bg-red-500";
    return "bg-orange-400";
  };

  // ── Derived counts ────────────────────────────────────────────────────────
  const pendingCount  = applications.filter((a) => a.status === "applied").length;
  const acceptedCount = applications.filter((a) => a.status === "accepted").length;
  const rejectedCount = applications.filter((a) => a.status === "rejected").length;

  const inputCls =
    "w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white text-gray-800 transition-shadow focus:shadow-sm";

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">
          {/* Left */}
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
            <img src={rozgarLogo} alt="Rozgar" className="h-8 w-auto object-contain flex-shrink-0" />
          </div>

          {/* Right */}
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <button
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/", { replace: true });
              }}
              className="text-xs sm:text-sm text-gray-500 hover:text-red-500 font-semibold transition-colors min-h-[40px] px-3 rounded-xl hover:bg-red-50"
            >
              {t("nav.logout")}
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">

        {/* ── PAGE HEADER ──────────────────────────────────────────────────── */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              {t("applications.title")}
            </h2>
            {!loading && (
              <p className="text-gray-400 text-sm font-medium mt-1">
                {applications.length} {t("applications.count")}
              </p>
            )}
          </div>
        </div>

        {/* ── SUMMARY CHIPS ────────────────────────────────────────────────── */}
        {!loading && applications.length > 0 && (
          <div className="flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-orange-100 text-orange-700 border border-orange-200 tracking-wide">
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              {pendingCount} {t("applications.pending", "Pending")}
            </span>
            <span className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-green-100 text-green-700 border border-green-200 tracking-wide">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              {acceptedCount} {t("applications.accepted", "Accepted")}
            </span>
            <span className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-red-100 text-red-600 border border-red-200 tracking-wide">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              {rejectedCount} {t("applications.rejected", "Rejected")}
            </span>
          </div>
        )}

        {/* ── CONTENT ──────────────────────────────────────────────────────── */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <ApplicationSkeleton key={i} />)}
          </div>
        ) : applications.length === 0 ? (

          /* ── EMPTY STATE ─────────────────────────────────────────────────── */
          <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center shadow-sm">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">
              📋
            </div>
            <p className="text-gray-900 font-bold text-lg mb-1">{t("applications.noApplications")}</p>
            <p className="text-gray-400 text-sm mb-6">You haven't applied to any jobs yet.</p>
            <button
              onClick={() => navigate("/jobs", { replace: true })}
              className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm px-8 py-3.5 rounded-xl transition-colors shadow-sm hover:shadow-md min-h-[48px]"
            >
              💼 {t("applications.browseJobs")}
            </button>
          </div>

        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div
                key={app._id}
                className={
                  "bg-white rounded-2xl border shadow-sm overflow-hidden transition-all hover:shadow-md " +
                  (app.status === "rejected"
                    ? "border-gray-100 opacity-75"
                    : "border-gray-100")
                }
              >
                <div className="p-5 sm:p-6">

                  {/* ── Job info + status badge ─────────────────────────────── */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">

                      {/* Contractor avatar */}
                      {app.jobId?.contractorId && (
                        <div
                          className={
                            "w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-200 shadow-sm " +
                            (app.jobId.contractorId.profileImage ? "cursor-pointer hover:opacity-90 transition-opacity" : "")
                          }
                          onClick={() => {
                            if (app.jobId.contractorId.profileImage)
                              setPreviewSrc(BASE_URL + app.jobId.contractorId.profileImage);
                          }}
                        >
                          {app.jobId.contractorId.profileImage ? (
                            <img
                              src={BASE_URL + app.jobId.contractorId.profileImage}
                              alt="contractor"
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.style.display = "none"; }}
                            />
                          ) : (
                            <span className="text-gray-600 font-extrabold text-sm">
                              {(app.jobId.contractorId.name || "C")[0].toUpperCase()}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <h3 className="font-extrabold text-gray-900 text-base sm:text-lg leading-snug truncate tracking-tight">
                          {translateSkill(app.jobId?.title, i18n.language) || t("applications.unknownJob")}
                        </h3>
                        {(app.appliedAt || app.createdAt) && (
                          <p className="text-xs text-gray-400 font-medium mt-0.5">
                            {translateAppliedAgo(app.appliedAt || app.createdAt, i18n.language)}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Status badge */}
                    <span className={
                      "flex-shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full capitalize tracking-wide " +
                      getStatusStyle(app.status)
                    }>
                      <span className={"w-1.5 h-1.5 rounded-full " + getStatusDot(app.status)} />
                      {getStatusLabel(app.status)}
                    </span>
                  </div>

                  {/* Job description */}
                  {app.jobId?.description && (
                    <p className="text-gray-500 text-sm leading-relaxed mb-3.5 line-clamp-2">
                      {translateDescription(app.jobId.description, i18n.language)}
                    </p>
                  )}

                  {/* Location + Wage + Contractor chips */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {app.jobId?.location && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                      {app.jobId.location}
                      </span>
                    )}
                    {app.jobId?.wage && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-full">
                      {t("common.rs")}{app.jobId.wage}{t("common.perDay")}
                      </span>
                    )}
                    {app.jobId?.contractorId?.name && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                      {app.jobId.contractorId.name}
                      </span>
                    )}
                    {/* ── Contractor Rating Badge ──────────────────────────── */}
                    {app.jobId?.contractorId?._id && (() => {
                      const r = contractorRatings[app.jobId.contractorId._id];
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

                  {/* ── ACCEPTED state ──────────────────────────────────────── */}
                  {app.status === "accepted" && (
                    <div className="space-y-3 pt-1">

                      {/* Accepted banner */}
                      <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
                        
                        <div>
                          <p className="text-green-800 text-sm font-bold leading-tight">
                            {t("applications.accepted")}!
                          </p>
                          
                        </div>
                      </div>

                      {/* Call contractor */}
                      <button
                        onClick={() => { window.location.href = "tel:" + (app.jobId?.contractorId?.mobile || ""); }}
                        className="w-full py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm transition-all shadow-sm hover:shadow-orange-200 hover:shadow-md min-h-[52px] flex items-center justify-center gap-2.5"
                      >
                        <span className="text-lg">📞</span>
                        <span>
                          {t("applications.callContractor")}
                          {app.jobId?.contractorId?.mobile
                            ? " · " + app.jobId.contractorId.mobile
                            : ""}
                        </span>
                      </button>

                      {/* Payment status */}
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div className="flex items-center gap-2.5">
                          
                          <span className="text-sm font-semibold text-gray-700">{t("applications.payment")}</span>
                        </div>
                        <span className={
                          "text-xs font-bold px-3 py-1.5 rounded-full border " +
                          (app.paymentStatus === "paid"
                            ? "bg-green-100 text-green-700 border-green-200"
                            : "bg-yellow-50 text-yellow-700 border-yellow-200")
                        }>
                          {app.paymentStatus === "paid"
                            ? t("applications.paid")
                            : t("applications.pendingPayment")}
                        </span>
                      </div>

                      {/* Rating section */}
                      <div className="p-5 bg-gray-50 rounded-xl border border-gray-200">
                        <p className="text-sm font-bold text-gray-800 mb-3">
                        {t("applications.rateContractor")}
                        </p>
                        {rated[app._id] ? (
                          <div className="flex items-center gap-2.5 py-1">
                            
                            <p className="text-green-700 text-sm font-semibold">
                              {t("applications.alreadyRated")}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <StarRating
                              value={ratings[app._id] || 0}
                              onChange={(val) => handleRatingChange(app._id, val)}
                            />
                            <input
                              type="text"
                              placeholder={t("applications.writeReview")}
                              value={reviews[app._id] || ""}
                              onChange={(e) => handleReviewChange(app._id, e.target.value)}
                              className={inputCls}
                            />
                            <button
                              onClick={() => submitRating(app)}
                              disabled={submitting[app._id]}
                              className="w-full py-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-500 active:bg-yellow-600 text-white font-bold text-sm transition-all disabled:opacity-60 min-h-[52px] shadow-sm hover:shadow-yellow-200 hover:shadow-md"
                            >
                              {submitting[app._id]
                                ? t("applications.submitting")
                                : t("applications.submitRating")}
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                  {/* ── REJECTED state ──────────────────────────────────────── */}
                  {app.status === "rejected" && (
                    <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-200">
                      <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-base flex-shrink-0">
                        ❌
                      </div>
                      <div>
                        <p className="text-red-700 text-sm font-bold leading-tight">
                          {t("applications.rejected")}
                        </p>
                        <p className="text-red-400 text-xs mt-0.5">This application was not selected</p>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom spacing */}
        <div className="h-4" />
      </div>

      {/* ── IMAGE PREVIEW MODAL ──────────────────────────────────────────────── */}
      {previewSrc && (
        <ImagePreviewModal src={previewSrc} onClose={() => setPreviewSrc(null)} />
      )}
    </div>
  );
}