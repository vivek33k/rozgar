import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API from "../utils/api";
import LanguageToggle from "../components/LanguageToggle";

import rozgarLogo from "../assets/rozgar-logo.png";
import heroBg from "../assets/hero.webp";

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [modal, setModal] = useState(null);
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Show/hide password for login modal
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password states (isolated, won't conflict with login/register)
  const [fpView, setFpView] = useState(false); // true = show forgot password flow
  const [fpStep, setFpStep] = useState(1);
  const [fpMobile, setFpMobile] = useState("");
  const [fpOtp, setFpOtp] = useState("");
  const [fpDemoOtp, setFpDemoOtp] = useState("");
  const [fpNewPassword, setFpNewPassword] = useState("");
  const [fpConfirmPassword, setFpConfirmPassword] = useState("");
  const [fpLoading, setFpLoading] = useState(false);
  const [fpError, setFpError] = useState("");
  const [fpShowNew, setFpShowNew] = useState(false);
  const [fpShowConfirm, setFpShowConfirm] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const rawUser = localStorage.getItem("user");

    if (!token || !rawUser) return;

    try {
      const user = JSON.parse(rawUser);

      if (user.role === "contractor") {
        navigate("/contractor-dashboard", { replace: true });
      } else {
        navigate("/jobs", { replace: true });
      }
    } catch {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
  }, [navigate]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 640) setMenuOpen(false);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await API.post("/auth/login", { mobile, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      if (res.data.user.role === "contractor") {
        navigate("/contractor-dashboard", { replace: true });
      } else {
        navigate("/jobs", { replace: true });
      }
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!role) return alert("Please select Worker or Contractor");
    setLoading(true);
    try {
      const res = await API.post("/auth/register", { mobile, password, role });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/profile-setup", { replace: true });
    } catch (err) {
      alert(err.response?.data?.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setModal(null);
    setMobile("");
    setPassword("");
    setRole("");
    setShowPassword(false);
    resetFpState();
  };

  const resetFpState = () => {
    setFpView(false);
    setFpStep(1);
    setFpMobile("");
    setFpOtp("");
    setFpDemoOtp("");
    setFpNewPassword("");
    setFpConfirmPassword("");
    setFpLoading(false);
    setFpError("");
    setFpShowNew(false);
    setFpShowConfirm(false);
  };

  const openForgot = () => {
    setFpView(true);
    setFpStep(1);
    setFpMobile("");
    setFpOtp("");
    setFpDemoOtp("");
    setFpNewPassword("");
    setFpConfirmPassword("");
    setFpError("");
  };

  const handleSendOtp = async () => {
    setFpError("");
    if (!fpMobile) return setFpError("Mobile number is required.");
    setFpLoading(true);
    try {
      const res = await API.post("/auth/forgot-password/send-otp", { mobile: fpMobile });
      setFpDemoOtp(res.data.otp || "");
      setFpStep(2);
    } catch (err) {
      setFpError(err.response?.data?.message || "Failed to send OTP.");
    } finally {
      setFpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setFpError("");
    if (!fpOtp) return setFpError("OTP is required.");
    setFpLoading(true);
    try {
      await API.post("/auth/forgot-password/verify-otp", { mobile: fpMobile, otp: fpOtp });
      setFpStep(3);
    } catch (err) {
      setFpError(err.response?.data?.message || "Invalid or expired OTP.");
    } finally {
      setFpLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setFpError("");
    if (!fpNewPassword || fpNewPassword.length < 6)
      return setFpError("Password must be at least 6 characters.");
    if (fpNewPassword !== fpConfirmPassword)
      return setFpError("Passwords do not match.");
    setFpLoading(true);
    try {
      await API.post("/auth/forgot-password/reset", {
        mobile: fpMobile,
        otp: fpOtp,
        newPassword: fpNewPassword,
      });
      resetFpState();
      alert("Password reset successful");
    } catch (err) {
      setFpError(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setFpLoading(false);
    }
  };

  const cards = [
    {
      icon: "📍",
      title: t("home.card1Title", "Nearby Jobs"),
      desc: t("home.card1Desc", "Find work close to where you live."),
    },
    {
      icon: "⚡",
      title: t("home.card2Title", "Fast Hiring"),
      desc: t("home.card2Desc", "Contractors connect with workers quickly."),
    },
    {
      icon: "🛡️",
      title: t("home.card3Title", "Trusted Platform"),
      desc: t("home.card3Desc", "Simple and reliable hiring."),
    },
  ];

  const trustCards = [
    {
      icon: "🤝",
      title: "No Middleman",
      desc: "Connect directly with contractors. No agents, no extra fees.",
    },
    {
      icon: "📍",
      title: "Nearby Jobs",
      desc: "Jobs matched to your location so you travel less.",
    },
    {
      icon: "⚡",
      title: "Fast Hiring",
      desc: "Get hired in hours, not days. Contractors respond quickly.",
    },
    {
      icon: "🛡️",
      title: "Safe & Simple",
      desc: "Easy to use even on basic phones. Your data stays safe.",
    },
  ];

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">

      {/* ── NAVBAR ─────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white/97 backdrop-blur border-b border-gray-200 shadow-[0_2px_12px_0_rgba(0,0,0,0.08)]">
        <div className="max-w-6xl mx-auto px-3 sm:px-8 py-3 sm:py-4 flex items-center justify-between">
          <img
            src={rozgarLogo}
            alt="Rozgar"
            className="h-8 sm:h-10 w-auto object-contain flex-shrink-0"
          />

          <div className="flex items-center gap-2">

            <LanguageToggle />

            {/* Desktop Links */}
            <div className="hidden sm:flex items-center gap-1">
              <Link
                to="/about"
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors px-3 py-2 rounded-xl hover:bg-orange-50 whitespace-nowrap"
              >
                {t("home.about", "About")}
              </Link>

              <button
                onClick={() => setModal("login")}
                className="text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors px-4 py-2 rounded-xl hover:bg-gray-50 whitespace-nowrap min-h-[44px]"
              >
                {t("home.login")}
              </button>

              <button
                onClick={() => setModal("register")}
                className="text-sm font-semibold bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white px-5 py-2.5 rounded-xl whitespace-nowrap min-h-[44px] shadow-sm shadow-orange-200 transition-all hover:shadow-md hover:shadow-orange-200 hover:-translate-y-px"
              >
                {t("home.register")}
              </button>
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="sm:hidden w-11 h-11 rounded-xl border border-gray-200 flex items-center justify-center text-xl text-gray-700 hover:bg-gray-50 transition-colors"
            >
              {menuOpen ? "✕" : "☰"}
            </button>

          </div>
        </div>
      </nav>
      {menuOpen && (
        <div className="sm:hidden bg-white border-b border-gray-100 shadow-md px-4 py-4 space-y-2 transition-all duration-200 ease-out animate-in">
          <Link
            to="/about"
            onClick={() => setMenuOpen(false)}
            className="block px-4 py-3 rounded-xl text-gray-700 font-medium hover:bg-orange-50"
          >
            {t("home.about", "About")}
          </Link>

          <button
            onClick={() => {
              setMenuOpen(false);
              setModal("login");
            }}
            className="block w-full text-left px-4 py-3 rounded-xl text-gray-700 font-medium hover:bg-gray-50"
          >
            {t("home.login")}
          </button>

          <button
            onClick={() => {
              setMenuOpen(false);
              setModal("register");
            }}
            className="block w-full text-left px-4 py-3 rounded-xl bg-orange-500 text-white font-semibold"
          >
            {t("home.register")}
          </button>
        </div>
      )}

      {/* ── HERO ───────────────────────────────────────────────────────────── */}
      <section
        className="relative min-h-[430px] sm:min-h-[620px] lg:min-h-[640px] flex items-start justify-center px-4"
        style={{
          backgroundImage: "url(" + heroBg + ")",
          backgroundSize: "cover",
          backgroundPosition:
            window.innerWidth < 640
              ? "center 14%"
              : window.innerWidth < 1024
              ? "center 22%"
              : "center 28%",
        }}
      >
        {/* Layered overlays for more cinematic depth */}
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-black/25" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/50 to-transparent" />

        <div className="relative z-10 text-center w-full max-w-4xl mx-auto pt-12 sm:pt-28 md:pt-32 lg:pt-64 xl:pt-72 pb-12 rozgar-fade-up">

          <h1 className="text-white text-3xl sm:text-5xl lg:text-7xl font-black leading-tight tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
            {t("home.heroTitle", "काम ढूंढना अब आसान")}
          </h1>

          <p className="mt-4 sm:mt-5 text-white/85 text-sm sm:text-xl lg:text-2xl font-medium leading-relaxed max-w-[280px] sm:max-w-xl lg:max-w-2xl mx-auto px-2 sm:px-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
            {t("home.heroSubtitle", "Connect workers with contractors for nearby jobs.")}
          </p>

          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-stretch sm:items-center">
            <button
              onClick={() => setModal("register")}
              className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold px-10 sm:px-12 py-4 rounded-xl shadow-lg shadow-orange-900/40 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-900/40 min-h-[58px] text-base sm:text-lg"
            >
              {t("home.register")}
            </button>
            <button
              onClick={() => setModal("login")}
              className="w-full sm:w-auto bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-bold px-10 sm:px-12 py-4 rounded-xl border border-white/30 hover:border-white/50 transition-all hover:-translate-y-0.5 min-h-[58px] text-base sm:text-lg"
            >
              {t("home.login")}
            </button>
          </div>

          {/* ── TRUST STATS ── */}
<div className="mt-10 sm:mt-12 flex flex-row justify-center items-center gap-6 sm:gap-10 flex-wrap">
  <div className="flex flex-col items-center">
    <span className="text-white font-black text-2xl sm:text-3xl leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
      10K+
    </span>
    <span className="text-white/70 text-xs sm:text-sm font-medium mt-0.5">
      {t("home.statsWorkers")}
    </span>
  </div>

  <div className="w-px h-8 bg-white/20 hidden sm:block" />

  <div className="flex flex-col items-center">
    <span className="text-white font-black text-2xl sm:text-3xl leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
      500+
    </span>
    <span className="text-white/70 text-xs sm:text-sm font-medium mt-0.5">
      {t("home.statsContractors")}
    </span>
  </div>

  <div className="w-px h-8 bg-white/20 hidden sm:block" />

  <div className="flex flex-col items-center">
    <span className="text-white font-black text-2xl sm:text-3xl leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
      20+
    </span>
    <span className="text-white/70 text-xs sm:text-sm font-medium mt-0.5">
      {t("home.statsCities")}
    </span>
  </div>
</div>

        </div>
      </section>

      {/* ── 3 FEATURE CARDS ────────────────────────────────────────────────── */}
      <section className="bg-white py-14 sm:py-20 px-4 sm:px-6 border-b border-gray-100">
        <div className="max-w-5xl mx-auto">

          {/* Section label */}
          <div className="text-center mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              {t("home.featuresTitle", "Built for Daily Wage Workers")}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {cards.map((card) => (
              <div
                key={card.title}
                className="group bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 p-6 sm:p-8 text-center border border-gray-100 hover:border-orange-200 hover:-translate-y-1.5"
                style={{ borderTopWidth: "3px", borderTopColor: "#F97316" }}
              >
                <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-orange-50 group-hover:bg-orange-100 transition-colors mb-4 sm:mb-5 text-3xl sm:text-4xl">
                  {card.icon}
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-gray-900 mb-2">{card.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ───────────────────────────────────────────────────── */}
      <section className="bg-gray-50 py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10 sm:mb-14">
           
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-3">
              {t("about.howTitle", "How It Works")}
            </h2>
            <p className="text-gray-500 text-base sm:text-lg max-w-md mx-auto">
              {t("home.howSubtitle", "Simple steps to get started.")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">

            {/* Workers card */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow duration-300 border border-orange-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center text-xl sm:text-2xl flex-shrink-0 shadow-md shadow-orange-200">
                  👷
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-tight">
                    {t("about.forWorkers", "For Workers")}
                  </h3>
                </div>
              </div>
              <ul className="space-y-3">
                {[
                  t("about.workerStep1", "Register profile"),
                  t("about.workerStep2", "Add skill and location"),
                  t("about.workerStep3", "Find nearby jobs"),
                  t("about.workerStep4", "Apply instantly"),
                  t("about.workerStep5", "Get hired directly"),
                ].map((step, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 shadow-sm shadow-orange-200">
                      {i + 1}
                    </span>
                    <span className="text-sm sm:text-base text-gray-700 font-medium">{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contractors card */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gray-900 rounded-xl flex items-center justify-center text-xl sm:text-2xl flex-shrink-0 shadow-md shadow-gray-300">
                  🧑‍💼
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-gray-900 leading-tight">
                    {t("about.forContractors", "For Contractors")}
                  </h3>
                </div>
              </div>
              <ul className="space-y-3">
                {[
                  t("about.contractorStep1", "Register account"),
                  t("about.contractorStep2", "Post jobs"),
                  t("about.contractorStep3", "Review applicants"),
                  t("about.contractorStep4", "Contact workers"),
                  t("about.contractorStep5", "Hire quickly"),
                ].map((step, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-gray-800 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm sm:text-base text-gray-700 font-medium">{step}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      </section>

      

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <footer className="bg-gray-900 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-12">

            {/* Brand */}
            <div className="flex flex-col items-center sm:items-start">
              <img
                src={rozgarLogo}
                alt="Rozgar"
                className="h-10 w-auto object-contain mb-4"
              />
              <p className="text-gray-400 text-sm text-center sm:text-left leading-relaxed max-w-[200px]">
                {t("home.heroTitle", "काम ढूंढना अब आसान")}
              </p>
              <div className="mt-4 flex items-center gap-1.5">
              </div>
            </div>

            {/* Links */}
            <div className="space-y-4 text-center sm:text-left">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                {t("footer.links", "Links")}
              </h4>
              <div className="flex flex-col gap-1 text-sm items-center sm:items-start">
                <a href="/" className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center font-medium">
                  {t("nav.home", "Home")}
                </a>
                <a href="/about" className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center font-medium">
                  {t("home.about", "About")}
                </a>
                <button
                  onClick={() => setModal("login")}
                  className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center font-medium"
                >
                  {t("home.login")}
                </button>
                <button
                  onClick={() => setModal("register")}
                  className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center font-medium"
                >
                  {t("home.register")}
                </button>
              </div>
            </div>

            {/* Contact */}
            <div className="space-y-4 text-center sm:text-left">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                {t("footer.contact", "Contact")}
              </h4>
              <div className="flex flex-col gap-1 text-sm items-center sm:items-start">
                <a
                  href="mailto:support@rozgar.in"
                  className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center gap-2 font-medium"
                >
                  <span className="text-base">✉️</span> support@rozgar.in
                </a>
                <a
                  href="tel:+918423298368"
                  className="text-gray-400 hover:text-orange-400 transition-colors py-1.5 min-h-[36px] flex items-center gap-2 font-medium"
                >
                  <span className="text-base">📞</span> +91 98765 43210
                </a>
                <span className="text-gray-500 py-1.5 flex items-center gap-2">
                  <span className="text-base">📍</span> Mumbai, India
                </span>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-gray-800 mt-10 sm:mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500">
            <span>© 2026 Rozgar. All rights reserved.</span>
            <p className="text-gray-400 font-medium">
              Built by Vivek Gupta &amp; Shekhar Jha
            </p>
          </div>
        </div>
      </footer>

      {/* ── MODAL ──────────────────────────────────────────────────────────── */}
      {modal && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl p-5 sm:p-8 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">
                  {modal === "login"
                    ? fpView
                      ? "Reset Password"
                      : t("home.welcomeBack")
                    : t("home.createAccount")}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors text-xl leading-none min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl"
              >
                ✕
              </button>
            </div>

            {/* ── LOGIN MODAL ── */}
            {modal === "login" && !fpView && (
              <>
                {/* Inputs */}
                <div className="space-y-3">
                  <input
                    type="tel"
                    placeholder={t("home.mobilePlaceholder")}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-shadow"
                  />
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder={t("home.password")}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-16 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-shadow"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-orange-500 font-medium hover:text-orange-600 focus:outline-none"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={openForgot}
                      className="text-xs text-orange-500 hover:underline font-medium"
                    >
                      Forgot Password?
                    </button>
                  </div>
                </div>

                {/* Submit */}
                <button
                  onClick={handleLogin}
                  disabled={loading}
                  className="w-full mt-5 sm:mt-6 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold py-3.5 rounded-xl min-h-[52px] shadow-sm shadow-orange-200 transition-all hover:shadow-md hover:shadow-orange-200 disabled:opacity-60 disabled:cursor-not-allowed text-base"
                >
                  {loading ? t("home.pleaseWait") : t("home.login")}
                </button>

                {/* Switch mode */}
                <p className="text-center text-sm text-gray-500 mt-4">
                  {t("home.noAccount")}{" "}
                  <button
                    onClick={() => setModal("register")}
                    className="text-orange-500 font-semibold hover:underline"
                  >
                    {t("home.register")}
                  </button>
                </p>
              </>
            )}

            {/* ── FORGOT PASSWORD FLOW ── */}
            {modal === "login" && fpView && (
              <>
                {/* Step indicators */}
                <div className="flex items-center gap-2 mb-5">
                  {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center gap-2">
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          fpStep >= s
                            ? "bg-orange-500 text-white"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {s}
                      </div>
                      {s < 3 && (
                        <div className={`h-0.5 w-8 ${fpStep > s ? "bg-orange-400" : "bg-gray-200"}`} />
                      )}
                    </div>
                  ))}
                </div>

                {/* Error */}
                {fpError && (
                  <p className="text-red-500 text-xs mb-3 bg-red-50 px-3 py-2 rounded-lg">{fpError}</p>
                )}

                {/* Step 1 — Send OTP */}
                {fpStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                      <input
                        type="tel"
                        placeholder="Enter your registered mobile"
                        value={fpMobile}
                        onChange={(e) => setFpMobile(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-shadow"
                      />
                    </div>
                    <button
                      onClick={handleSendOtp}
                      disabled={fpLoading}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl min-h-[52px] transition-all disabled:opacity-60 text-base"
                    >
                      {fpLoading ? "Sending..." : "Send OTP"}
                    </button>
                    <button
                      type="button"
                      onClick={resetFpState}
                      className="w-full text-sm text-gray-500 hover:text-gray-700 py-2"
                    >
                      ← Back to Login
                    </button>
                  </div>
                )}

                {/* Step 2 — Verify OTP */}
                {fpStep === 2 && (
                  <div className="space-y-4">
                    {fpDemoOtp && (
                      <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-2 text-sm text-orange-700">
                        Demo OTP: <span className="font-bold">{fpDemoOtp}</span>
                      </div>
                    )}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Enter OTP</label>
                      <input
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={fpOtp}
                        onChange={(e) => setFpOtp(e.target.value)}
                        maxLength={6}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-shadow tracking-widest"
                      />
                    </div>
                    <button
                      onClick={handleVerifyOtp}
                      disabled={fpLoading}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl min-h-[52px] transition-all disabled:opacity-60 text-base"
                    >
                      {fpLoading ? "Verifying..." : "Verify OTP"}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setFpStep(1); setFpError(""); }}
                      className="w-full text-sm text-gray-500 hover:text-gray-700 py-2"
                    >
                      ← Back
                    </button>
                  </div>
                )}

                {/* Step 3 — Reset Password */}
                {fpStep === 3 && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                      <div className="relative">
                        <input
                          type={fpShowNew ? "text" : "password"}
                          placeholder="Min. 6 characters"
                          value={fpNewPassword}
                          onChange={(e) => setFpNewPassword(e.target.value)}
                          className="w-full px-4 py-3 pr-16 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-shadow"
                        />
                        <button
                          type="button"
                          onClick={() => setFpShowNew((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-orange-500 font-medium hover:text-orange-600 focus:outline-none"
                        >
                          {fpShowNew ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                      <div className="relative">
                        <input
                          type={fpShowConfirm ? "text" : "password"}
                          placeholder="Re-enter new password"
                          value={fpConfirmPassword}
                          onChange={(e) => setFpConfirmPassword(e.target.value)}
                          className="w-full px-4 py-3 pr-16 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-shadow"
                        />
                        <button
                          type="button"
                          onClick={() => setFpShowConfirm((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-orange-500 font-medium hover:text-orange-600 focus:outline-none"
                        >
                          {fpShowConfirm ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={handleResetPassword}
                      disabled={fpLoading}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl min-h-[52px] transition-all disabled:opacity-60 text-base"
                    >
                      {fpLoading ? "Resetting..." : "Reset Password"}
                    </button>
                  </div>
                )}
              </>
            )}

            {/* ── REGISTER MODAL ── */}
            {modal === "register" && (
              <>
                {/* Role selector */}
                <div className="mb-5">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {t("home.iAm")}
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setRole("worker")}
                      className={
                        "py-3 rounded-xl border-2 text-sm font-semibold min-h-[52px] transition-all " +
                        (role === "worker"
                          ? "border-orange-500 bg-orange-50 text-orange-600 shadow-sm shadow-orange-100"
                          : "border-gray-200 text-gray-500 hover:border-gray-300")
                      }
                    >
                      {t("home.worker")}
                    </button>

                    <button
                      onClick={() => setRole("contractor")}
                      className={
                        "py-3 rounded-xl border-2 text-sm font-semibold min-h-[52px] transition-all " +
                        (role === "contractor"
                          ? "border-orange-500 bg-orange-50 text-orange-600 shadow-sm shadow-orange-100"
                          : "border-gray-200 text-gray-500 hover:border-gray-300")
                      }
                    >
                      {t("home.contractor")}
                    </button>
                  </div>
                </div>

                {/* Inputs */}
                <div className="space-y-3">
                  <input
                    type="tel"
                    placeholder={t("home.mobilePlaceholder")}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-shadow"
                  />
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder={t("home.password")}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3 pr-16 rounded-xl border border-gray-200 text-base focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-shadow"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-orange-500 font-medium hover:text-orange-600"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* Submit */}
                <button
                  onClick={handleRegister}
                  disabled={loading}
                  className="w-full mt-5 sm:mt-6 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold py-3.5 rounded-xl min-h-[52px] shadow-sm shadow-orange-200 transition-all hover:shadow-md hover:shadow-orange-200 disabled:opacity-60 disabled:cursor-not-allowed text-base"
                >
                  {loading ? t("home.pleaseWait") : t("home.register")}
                </button>

                {/* Switch mode */}
                <p className="text-center text-sm text-gray-500 mt-4">
                  {t("home.haveAccount")}{" "}
                  <button
                    onClick={() => setModal("login")}
                    className="text-orange-500 font-semibold hover:underline"
                  >
                    {t("home.login")}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}