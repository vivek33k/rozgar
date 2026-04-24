import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import rozgarLogo from "../assets/rozgar-logo.png";

const inputCls =
  "w-full px-4 h-14 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm text-gray-800 bg-white transition-shadow focus:shadow-sm placeholder:text-gray-400";

const labelCls =
  "block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5";

/* LEFT PANEL BENEFITS */

const WorkerBenefits = ({ t }) => (
  <div className="space-y-4">
    {[
      {
        icon: "📍",
        title: t("profile.b1Title", "Get discovered locally"),
        desc: t(
          "profile.b1Desc",
          "Nearby contractors see your profile first."
        ),
      },
      {
        icon: "💼",
        title: t("profile.b2Title", "Find jobs faster"),
        desc: t(
          "profile.b2Desc",
          "Apply to relevant jobs in one tap."
        ),
      },
      {
        icon: "⭐",
        title: t("profile.b3Title", "Build your reputation"),
        desc: t(
          "profile.b3Desc",
          "Ratings from contractors boost your profile."
        ),
      },
      {
        icon: "💰",
        title: t("profile.b4Title", "Set your own rate"),
        desc: t(
          "profile.b4Desc",
          "Show your expected daily wage upfront."
        ),
      },
    ].map((b) => (
      <div key={b.title} className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl flex-shrink-0">
          {b.icon}
        </div>

        <div>
          <p className="text-white font-bold text-sm leading-snug">
            {b.title}
          </p>
          <p className="text-orange-100 text-xs mt-0.5 leading-relaxed">
            {b.desc}
          </p>
        </div>
      </div>
    ))}
  </div>
);

const ContractorBenefits = ({ t }) => (
  <div className="space-y-4">
    {[
      {
        icon: "📄",
        title: t("profile.c1Title", "Post jobs instantly"),
        desc: t(
          "profile.c1Desc",
          "Go live with a job listing in under a minute."
        ),
      },
      {
        icon: "👷",
        title: t("profile.c2Title", "Hire skilled workers nearby"),
        desc: t(
          "profile.c2Desc",
          "Browse verified local workers by skill."
        ),
      },
      {
        icon: "📋",
        title: t("profile.c3Title", "Manage applicants easily"),
        desc: t(
          "profile.c3Desc",
          "Accept or reject from your dashboard."
        ),
      },
      {
        icon: "🤝",
        title: t("profile.c4Title", "Build contractor trust"),
        desc: t(
          "profile.c4Desc",
          "Your profile builds credibility with workers."
        ),
      },
    ].map((b) => (
      <div key={b.title} className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-xl flex-shrink-0">
          {b.icon}
        </div>

        <div>
          <p className="text-white font-bold text-sm leading-snug">
            {b.title}
          </p>
          <p className="text-orange-100 text-xs mt-0.5 leading-relaxed">
            {b.desc}
          </p>
        </div>
      </div>
    ))}
  </div>
);

export default function ProfileSetup() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [role, setRole] = useState("");
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const currentLang = i18n.language?.startsWith("hi") ? "hi" : "en";
  const isWorker = role === "worker";

  useEffect(() => {
    const raw = localStorage.getItem("user");

    if (!raw || raw === "undefined") {
  navigate("/", { replace: true });
  return;
}

    try {
      const user = JSON.parse(raw);

      if (!user) {
  navigate("/", { replace: true });
  return;
}

      setRole(user.role);
    } catch {
  navigate("/", { replace: true });
}
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name?.trim()) newErrors.name = "Required";
    if (!form.age) newErrors.age = "Required";
    if (!form.location?.trim()) newErrors.location = "Required";

    if (isWorker) {
      if (!form.skill) newErrors.skill = "Required";
      if (!form.wages) newErrors.wages = "Required";
      if (!form.workingHours) newErrors.workingHours = "Required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      await API.post("/auth/profile", form);

      const raw = localStorage.getItem("user");
      const user = JSON.parse(raw);

     navigate(
  user.role === "contractor"
    ? "/contractor-dashboard"
    : "/jobs",
  { replace: true }
);
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to save profile"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-orange-50">
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-orange-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between">
          <img
            src={rozgarLogo}
            alt="Rozgar"
            className="h-8 sm:h-10 w-auto object-contain"
          />

          <div className="flex items-center bg-gray-100 rounded-full p-1 gap-1">
            <button
              onClick={() => i18n.changeLanguage("en")}
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                currentLang === "en"
                  ? "bg-white text-orange-600 shadow-sm"
                  : "text-gray-500"
              }`}
            >
              EN
            </button>

            <button
              onClick={() => i18n.changeLanguage("hi")}
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                currentLang === "hi"
                  ? "bg-white text-orange-600 shadow-sm"
                  : "text-gray-500"
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>
      </nav>

      {/* PAGE */}
      <div className="px-4 py-10 flex justify-center">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-5 gap-8 items-center">
          {/* LEFT */}
          <div
            className={
              "lg:col-span-2 rounded-3xl p-8 flex flex-col " +
              (isWorker
                ? "bg-gradient-to-br from-orange-500 to-orange-400"
                : "bg-gradient-to-br from-gray-900 to-gray-700")
            }
          >
            <div className="flex items-center justify-between mb-6">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">
                {isWorker ? "👷" : "🏗️"}
              </div>

              <span className="text-xs font-bold bg-white/20 text-white px-3 py-1.5 rounded-full">
                {t("profile.step2", "Step 2 of 2")}
              </span>
            </div>

            <h2 className="text-2xl font-extrabold text-white mb-2">
              {isWorker
                ? t(
                    "profile.completeWorker",
                    "Complete Your Worker Profile"
                  )
                : t(
                    "profile.completeContractor",
                    "Complete Your Contractor Profile"
                  )}
            </h2>

            <p className="text-orange-100 text-sm mb-8">
              {isWorker
                ? t(
                    "profile.workerIntro",
                    "A complete profile gets you hired faster."
                  )
                : t(
                    "profile.contractorIntro",
                    "A strong profile helps workers trust you."
                  )}
            </p>

            {isWorker ? (
              <WorkerBenefits t={t} />
            ) : (
              <ContractorBenefits t={t} />
            )}
          </div>

          {/* RIGHT */}
          <div className="lg:col-span-3 bg-white rounded-3xl shadow-xl border border-orange-100/60 p-8 sm:p-10">
            <div className="mb-7">
              <div className="inline-flex items-center gap-2 bg-orange-50 text-orange-600 text-xs font-bold px-3 py-1.5 rounded-full mb-3 border border-orange-100">
                {t("profile.finalSetup", "Final Setup")}
              </div>

              <h1 className="text-2xl font-extrabold text-gray-900">
                {isWorker
                  ? t(
                      "profile.workerProfileTitle",
                      "Your Worker Profile"
                    )
                  : t(
                      "profile.contractorProfileTitle",
                      "Your Contractor Profile"
                    )}
              </h1>

              <p className="text-gray-400 text-sm mt-1.5">
                {t(
                  "profile.fillDetails",
                  "Fill in your details below to get started."
                )}
              </p>
            </div>

            {/* FORM */}
            <div className="space-y-4">
              <input
                name="name"
                placeholder={t(
                  "profile.namePlaceholder",
                  "Full Name"
                )}
                onChange={handleChange}
                className={inputCls}
              />

              <input
                name="age"
                type="number"
                placeholder={t(
                  "profile.agePlaceholder",
                  "Age"
                )}
                onChange={handleChange}
                className={inputCls}
              />

              <input
                name="location"
                placeholder={t(
                  "profile.locationPlaceholder",
                  "Location"
                )}
                onChange={handleChange}
                className={inputCls}
              />

              {isWorker && (
                <>
                  <select
                    name="skill"
                    onChange={handleChange}
                    className={inputCls}
                  >
                    <option value="">
                      {t(
                        "profile.skillPlaceholder",
                        "Select skill"
                      )}
                    </option>

                    <option value="Painter">
                      {t("skills.painter", "Painter")}
                    </option>

                    <option value="Electrician">
                      {t(
                        "skills.electrician",
                        "Electrician"
                      )}
                    </option>

                    <option value="Plumber">
                      {t("skills.plumber", "Plumber")}
                    </option>

                    <option value="Carpenter">
                      {t(
                        "skills.carpenter",
                        "Carpenter"
                      )}
                    </option>

                    <option value="Mason">
                      {t("skills.mason", "Mason")}
                    </option>

                    <option value="Welder">
                      {t("skills.welder", "Welder")}
                    </option>

                    <option value="Helper">
                      {t("skills.helper", "Helper")}
                    </option>

                    <option value="Other">
                      {t("skills.other", "Other")}
                    </option>
                  </select>

                  <input
                    name="wages"
                    type="number"
                    placeholder={t(
                      "profile.wagesPlaceholder",
                      "Daily Wage"
                    )}
                    onChange={handleChange}
                    className={inputCls}
                  />

                  <select
                    name="workingHours"
                    onChange={handleChange}
                    className={inputCls}
                  >
                    <option value="">
                      {t(
                        "profile.hoursPlaceholder",
                        "Working Hours"
                      )}
                    </option>

                    <option value="4 hours">
                      {t("hours.four", "4 hours")}
                    </option>

                    <option value="6 hours">
                      {t("hours.six", "6 hours")}
                    </option>

                    <option value="8 hours">
                      {t("hours.eight", "8 hours")}
                    </option>

                    <option value="10 hours">
                      {t("hours.ten", "10 hours")}
                    </option>

                    <option value="12 hours">
                      {t("hours.twelve", "12 hours")}
                    </option>
                  </select>
                </>
              )}

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full h-14 rounded-xl font-bold text-base bg-orange-500 hover:bg-orange-600 text-white mt-3"
              >
                {loading
                  ? t("profile.saving", "Saving...")
                  : t(
                      "profile.saveContinue",
                      "Save Profile & Continue"
                    )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}