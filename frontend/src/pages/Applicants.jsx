import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API, { BASE_URL } from "../utils/api";
import LanguageToggle from "../components/LanguageToggle";
import { translateSkill, translateRole } from "../utils/translations";
import rozgarLogo from "../assets/rozgar-logo.png";
import ImagePreviewModal from "../components/ImagePreviewModal";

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

export default function Applicants() {
  const { t, i18n } = useTranslation();
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState({});
  const [reviews, setReviews] = useState({});
  const [rated, setRated] = useState({});
  const [submitting, setSubmitting] = useState({});
  const [previewSrc, setPreviewSrc] = useState(null);
  const [workerRatings, setWorkerRatings] = useState({});

  useEffect(() => {
    fetchApplicants();
  }, []);

  const fetchApplicants = async () => {
    try {
      const res = await API.get("/applications/job/" + jobId);
      const apps = res.data.data;
      setApplicants(apps);
      for (const app of apps) {
        if (app.status === "accepted") checkRated(app._id);
        if (app.workerId?._id) fetchWorkerRating(app.workerId._id);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkerRating = async (userId) => {
    try {
      const res = await API.get("/ratings/user/" + userId);
      setWorkerRatings((prev) => ({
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

  const markPayment = async (appId) => {
    try {
      await API.patch("/applications/" + appId + "/payment", { paymentStatus: "paid" });
      setApplicants((prev) =>
        prev.map((app) => app._id === appId ? { ...app, paymentStatus: "paid" } : app)
      );
    } catch (err) {
      alert("Failed to update payment");
    }
  };

  const handleStatus = async (appId, status) => {
    try {
      await API.patch("/applications/" + appId + "/status", { status });
      setApplicants((prev) =>
        prev.map((app) => (app._id === appId ? { ...app, status } : app))
      );
      if (status === "accepted") {
        checkRated(appId);
      }
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const submitRating = async (app) => {
    const rating = ratings[app._id];
    if (!rating) return alert("Please select a star rating");
    setSubmitting((prev) => ({ ...prev, [app._id]: true }));
    try {
      await API.post("/ratings", {
        applicationId: app._id,
        ratedTo: app.workerId?._id,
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

  // ── Status badge helpers (logic unchanged) ────────────────────────────────
  const getStatusBadge = (status) => {
    if (status === "accepted") return "bg-green-100 text-green-700 border border-green-200";
    if (status === "rejected") return "bg-red-100 text-red-600 border border-red-200";
    return "bg-orange-100 text-orange-600 border border-orange-200";
  };

  const getStatusDot = (status) => {
    if (status === "accepted") return "bg-green-500";
    if (status === "rejected") return "bg-red-500";
    return "bg-orange-400";
  };

  const getStatusLabel = (status) => {
    if (status === "accepted") return t("applicants.accepted");
    if (status === "rejected") return t("applicants.rejected");
    return t("applications.pending");
  };

  // ── Derived counts ────────────────────────────────────────────────────────
  const pendingCount  = applicants.filter((a) => a.status === "applied").length;
  const acceptedCount = applicants.filter((a) => a.status === "accepted").length;
  const rejectedCount = applicants.filter((a) => a.status === "rejected").length;

  // ── Shared input class ────────────────────────────────────────────────────
  const inputCls =
    "w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm bg-white text-gray-800 transition-shadow focus:shadow-sm";

  const translateHours = (value) => {
    if (!value) return "";
    const text = String(value).toLowerCase().trim();
    if (i18n.language !== "hi") return value;
    const match = text.match(/^(\d+)/);
    if (match) return `${match[1]} घंटे`;
    if (text === "full time") return "फुल टाइम";
    if (text === "part time") return "पार्ट टाइम";
    return value;
  };

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/contractor-dashboard", { replace: true })}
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
          <LanguageToggle />
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">

        {/* ── PAGE HEADER ──────────────────────────────────────────────────── */}
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            {t("applicants.title")}
          </h2>
          {!loading && (
            <p className="text-gray-400 text-sm font-medium mt-1">
              {applicants.length + " " +
                (applicants.length !== 1 ? t("applicants.workers") : t("applicants.worker")) +
                " " + t("applicants.applied")}
            </p>
          )}
        </div>

        {/* ── SUMMARY CHIPS ────────────────────────────────────────────────── */}
        {!loading && applicants.length > 0 && (
          <div className="flex flex-wrap gap-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-orange-100 text-orange-700 border border-orange-200 tracking-wide">
              <span className="w-2 h-2 rounded-full bg-orange-500" />
              {pendingCount} {t("applications.pending", "Pending")}
            </span>
            <span className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-green-100 text-green-700 border border-green-200 tracking-wide">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              {acceptedCount} {t("applicants.accepted", "Accepted")}
            </span>
            <span className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full bg-red-100 text-red-600 border border-red-200 tracking-wide">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              {rejectedCount} {t("applicants.rejected", "Rejected")}
            </span>
          </div>
        )}

        {/* ── LOADING SKELETONS ────────────────────────────────────────────── */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 sm:p-6 shadow-sm animate-pulse">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex gap-3 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-gray-200 flex-shrink-0" />
                    <div className="flex-1 space-y-2.5">
                      <div className="h-5 bg-gray-200 rounded-lg w-1/2" />
                      <div className="h-3 bg-gray-100 rounded w-1/3" />
                    </div>
                  </div>
                  <div className="h-6 w-20 bg-gray-100 rounded-full flex-shrink-0" />
                </div>
                <div className="flex gap-2 flex-wrap mb-4">
                  {[1, 2, 3].map((j) => <div key={j} className="h-6 w-20 bg-gray-100 rounded-full" />)}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="h-12 bg-gray-100 rounded-xl" />
                  <div className="h-12 bg-gray-100 rounded-xl" />
                </div>
              </div>
            ))}
          </div>

        ) : applicants.length === 0 ? (

          /* ── EMPTY STATE ─────────────────────────────────────────────────── */
          <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center shadow-sm">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">
              👥
            </div>
            <p className="text-gray-900 font-bold text-lg mb-1">{t("applicants.noApplicants")}</p>
            <p className="text-gray-400 text-sm">No one has applied to this job yet.</p>
          </div>

        ) : (

          /* ── APPLICANT CARDS ─────────────────────────────────────────────── */
          <div className="space-y-4">
            {applicants.map((app) => (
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

                  {/* ── Worker header row ─────────────────────────────────── */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-start gap-3.5 flex-1 min-w-0">

                      {/* Avatar */}
                      <div
                        className={
                          "w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0 overflow-hidden border border-orange-100 shadow-sm " +
                          (app.workerId?.profileImage ? "cursor-pointer hover:opacity-90 transition-opacity" : "")
                        }
                        onClick={() => {
                          if (app.workerId?.profileImage)
                            setPreviewSrc(BASE_URL + app.workerId.profileImage);
                        }}
                      >
                        {app.workerId?.profileImage ? (
                          <img
                            src={BASE_URL + app.workerId.profileImage}
                            alt="worker"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = "none";
                              e.target.nextSibling.style.display = "flex";
                            }}
                          />
                        ) : null}
                        <span
                          className="text-orange-600 font-extrabold text-xl"
                          style={{ display: app.workerId?.profileImage ? "none" : "flex" }}
                        >
                          {(app.workerId?.name || "?")[0].toUpperCase()}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-extrabold text-gray-900 text-base sm:text-lg leading-snug truncate tracking-tight">
                          {app.workerId?.name || "Unknown Worker"}
                        </h3>
                        {app.workerId?.skill && (
                          <p className="text-orange-500 text-sm font-bold mt-0.5">
                          {translateSkill(app.workerId.skill, i18n.language)}
                          </p>
                        )}
                        {/* ── Worker Rating Badge ─────────────────────────── */}
                        {app.workerId?._id && (() => {
                          const r = workerRatings[app.workerId._id];
                          const avg = r?.average ? parseFloat(r.average).toFixed(1) : "0.0";
                          const count = r?.count ?? 0;
                          return (
                            <span className="inline-flex items-center gap-1 mt-1 text-xs font-semibold text-yellow-600 bg-yellow-50 border border-yellow-200 px-2.5 py-1 rounded-full">
                              <span className="text-yellow-400 text-sm leading-none">★</span>
                              {avg}
                              <span className="text-gray-400 font-normal">({count} {t("reviews")})</span>
                            </span>
                          );
                        })()}
                      </div>
                    </div>

                    {/* Status badge */}
                    <span className={
                      "flex-shrink-0 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full capitalize tracking-wide " +
                      getStatusBadge(app.status)
                    }>
                      <span className={"w-1.5 h-1.5 rounded-full " + getStatusDot(app.status)} />
                      {getStatusLabel(app.status)}
                    </span>
                  </div>

                  {/* ── Info chips ────────────────────────────────────────── */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {app.workerId?.location && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                      {app.workerId.location}
                      </span>
                    )}
                    {app.workerId?.age && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                      {t("applicants.age")}: {app.workerId.age}
                      </span>
                    )}
                    {app.workerId?.wages && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 border border-orange-100 px-3 py-1.5 rounded-full">
                      {t("common.rs")}{app.workerId.wages}{t("common.perDay")}
                      </span>
                    )}
                    {app.workerId?.workingHours && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                      {translateHours(app.workerId.workingHours)}
                      </span>
                    )}
                  </div>

                  {/* ── PENDING: Accept / Reject ──────────────────────────── */}
                  {app.status === "applied" && (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => handleStatus(app._id, "accepted")}
                        className="py-3.5 rounded-xl bg-green-500 hover:bg-green-600 active:bg-green-700 text-white font-bold text-sm transition-all shadow-sm hover:shadow-green-200 hover:shadow-md min-h-[52px] flex items-center justify-center gap-2"
                      >
                        ✓ {t("applicants.accept")}
                      </button>
                      <button
                        onClick={() => handleStatus(app._id, "rejected")}
                        className="py-3.5 rounded-xl bg-red-50 hover:bg-red-100 active:bg-red-200 text-red-600 border border-red-200 font-bold text-sm transition-colors min-h-[52px] flex items-center justify-center gap-2"
                      >
                        ✕ {t("applicants.reject")}
                      </button>
                    </div>
                  )}

                  {/* ── ACCEPTED: contact + payment + rating ─────────────── */}
                  {app.status === "accepted" && (
                    <div className="space-y-3 pt-1">

                      {/* Accepted banner */}
                      <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
                        
                        <div>
                          <p className="text-green-800 text-sm font-bold leading-tight">
                            {t("applicants.accepted")}
                          </p>
                          
                        </div>
                      </div>

                      {/* Contact button */}
                      {app.workerId?.mobile && (
                        <button
                          onClick={() => { window.location.href = "tel:" + app.workerId.mobile; }}
                          className="w-full py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm transition-all shadow-sm hover:shadow-orange-200 hover:shadow-md min-h-[52px] flex items-center justify-center gap-2.5"
                        >
                          <span className="text-lg">📞</span>
                          <span>{t("applicants.mobile")}: {app.workerId.mobile}</span>
                        </button>
                      )}

                      {/* Payment row */}
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                        <div className="flex items-center gap-2.5">
                          
                          <span className="text-sm font-semibold text-gray-700">
                            {t("applicants.paymentPending")}
                          </span>
                        </div>
                        <span className={
                          "text-xs font-bold px-3 py-1.5 rounded-full border " +
                          (app.paymentStatus === "paid"
                            ? "bg-green-100 text-green-700 border-green-200"
                            : "bg-yellow-50 text-yellow-700 border-yellow-200")
                        }>
                          {app.paymentStatus === "paid"
                            ? t("applicants.paid")
                            : t("applications.pendingPayment")}
                        </span>
                      </div>

                      {/* Mark Paid button */}
                      {app.paymentStatus !== "paid" && (
                        <button
                          onClick={() => markPayment(app._id)}
                          className="w-full py-3.5 rounded-xl bg-green-500 hover:bg-green-600 active:bg-green-700 text-white font-bold text-sm transition-all shadow-sm hover:shadow-green-200 hover:shadow-md min-h-[52px] flex items-center justify-center gap-2"
                        >
                        {t("applicants.markPaid")}
                        </button>
                      )}

                      {/* Rating section */}
                      <div className="p-5 bg-gray-50 rounded-xl border border-gray-200">
                        <p className="text-sm font-bold text-gray-800 mb-3">
                        {t("applicants.rateWorker")}
                        </p>
                        {rated[app._id] ? (
                          <div className="flex items-center gap-2.5 py-1">
                            <div className="w-7 h-7 bg-green-100 rounded-full flex items-center justify-center text-sm">
                              ✅
                            </div>
                            <p className="text-green-700 text-sm font-semibold">
                              {t("applicants.alreadyRated")}
                            </p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <StarRating
                              value={ratings[app._id] || 0}
                              onChange={(val) => setRatings((prev) => ({ ...prev, [app._id]: val }))}
                            />
                            <input
                              type="text"
                              placeholder={t("applicants.writeReview")}
                              value={reviews[app._id] || ""}
                              onChange={(e) => setReviews((prev) => ({ ...prev, [app._id]: e.target.value }))}
                              className={inputCls}
                            />
                            <button
                              onClick={() => submitRating(app)}
                              disabled={submitting[app._id]}
                              className="w-full py-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-500 active:bg-yellow-600 text-white font-bold text-sm transition-all disabled:opacity-60 min-h-[52px] shadow-sm hover:shadow-yellow-200 hover:shadow-md"
                            >
                              {submitting[app._id]
                                ? t("applicants.submitting")
                                : t("applicants.submitRating")}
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
                          {t("applicants.rejected")}
                        </p>
                        <p className="text-red-400 text-xs mt-0.5">This worker was not selected</p>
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