import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BadgeIndianRupee, CheckCheck, ChevronRight, FilePlus2, HandHelping, HardHat, MapPin, Search, UserPlus } from "lucide-react";
import PublicShell from "../components/PublicShell";
import { Btn, Card, Wage } from "../components/ui";
import { getToken, getUser, homeFor } from "../utils/auth";
import { SkillIcon } from "../utils/skills";

// Sample boards: labelled as samples, never presented as real listings.
const SAMPLES = [
  { skill: "mason", wage: 800, place: "Thane", days: 5 },
  { skill: "painter", wage: 650, place: "Andheri", days: 3 },
  { skill: "helper", wage: 500, place: "Navi Mumbai", days: 1 },
];

const STEP_ICONS = {
  worker: [UserPlus, HandHelping, BadgeIndianRupee],
  contractor: [UserPlus, FilePlus2, CheckCheck],
};

/* The product itself, drawn in code: a phone peeking up from the bottom of the hero. */
function PhoneMock({ t }) {
  return (
    <div aria-hidden className="mx-auto mt-12 h-[26rem] w-[18.5rem] overflow-hidden rounded-t-[2.75rem] bg-ink p-[9px] pb-0 shadow-float md:h-[30rem] md:w-[21rem]">
      <div className="h-full overflow-hidden rounded-t-[2.25rem] bg-canvas text-left">
        <div className="mx-auto mt-2 h-6 w-24 rounded-full bg-ink" />
        <div className="px-4 pt-4">
          <p className="text-[26px] font-bold leading-tight">{t("jobs.title")}</p>
          <div className="mt-3 rounded-[1.25rem] bg-card p-4 shadow-soft">
            <div className="flex items-start justify-between">
              <Wage amount={700} size="lg" />
              <span className="flex items-center gap-1 rounded-full bg-accent-tint px-2.5 py-1 text-[13px] font-semibold text-accent"><SkillIcon skill="mason" size={14} />{t("skills.mason")}</span>
            </div>
            <p className="mt-3 text-[17px] font-semibold">{t("skills.mason")}</p>
            <p className="mt-0.5 flex items-center gap-1 text-[13px] text-ink-2"><MapPin size={13} />Thane · {t("common.days", { count: 3 })}</p>
            <div className="mt-3 flex h-10 items-center justify-center rounded-full bg-accent text-[15px] font-semibold text-white">{t("jobs.apply")}</div>
          </div>
          <div className="mt-3 rounded-[1.25rem] bg-card p-4 shadow-soft">
            <Wage amount={650} size="lg" />
            <p className="mt-3 text-[17px] font-semibold">{t("skills.painter")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SampleCard({ s, t }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <Wage amount={s.wage} size="lg" />
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-tint text-accent">
          <SkillIcon skill={s.skill} size={22} aria-hidden />
        </span>
      </div>
      <h3 className="mt-4 text-xl font-semibold">{t("skills." + s.skill)}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-[15px] text-ink-2">
        <MapPin size={16} aria-hidden />
        {s.place} · {t("common.days", { count: s.days })}
      </p>
    </Card>
  );
}

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  useEffect(() => {
    const user = getUser();
    if (getToken() && user) navigate(homeFor(user), { replace: true });
  }, [navigate]);

  return (
    <PublicShell bare>
      {/* hero: one idea, two choices */}
      <section className="mx-auto max-w-3xl px-5 pb-10 pt-12 text-center md:pt-20">
        <h1 className="text-[2.6rem] font-bold md:text-7xl">
          {t("home.headline1")}
          <br />
          <span className="text-accent">{t("home.headline2")}</span>
        </h1>
        <p className="mx-auto mt-5 max-w-[30ch] text-xl text-ink-2 md:text-2xl">{t("home.sub")}</p>

        <div className="mx-auto mt-9 flex max-w-sm flex-col gap-3 md:max-w-none md:flex-row md:justify-center">
          <Btn as={Link} to="/register?role=worker" size="lg" icon={HardHat}>{t("home.workerTitle")}</Btn>
          <Btn as={Link} to="/register?role=contractor" size="lg" variant="ghost" icon={Search}>{t("home.contractorTitle")}</Btn>
        </div>
        <p className="mt-6 text-[17px] text-ink-2">
          {t("home.haveAccount")}{" "}
          <Link to="/login" className="font-semibold text-accent">{t("home.login")} <ChevronRight size={16} className="inline -translate-y-px" aria-hidden /></Link>
        </p>
        <PhoneMock t={t} />
        <p className="mt-3 text-[13px] text-ink-3">{t("home.sample")}</p>
      </section>

      {/* what a job looks like */}
      <section className="mx-auto max-w-5xl px-5 pb-14">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold md:text-3xl">{t("home.boardsTitle")}</h2>
          <span className="rounded-full bg-fill px-3 py-1 text-[14px] font-semibold text-ink-2">{t("home.sample")}</span>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {SAMPLES.map((s) => (
            <li key={s.skill}><SampleCard s={s} t={t} /></li>
          ))}
        </ul>
      </section>

      {/* how it works: dark tile, like a product page band */}
      <section className="bg-ink text-white">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 py-14 md:grid-cols-2">
          {["worker", "contractor"].map((side) => (
            <div key={side}>
              <h2 className="text-2xl font-bold md:text-3xl">{t(`home.${side}Flow`)}</h2>
              <ol className="mt-5 space-y-4">
                {[1, 2, 3].map((n) => {
                  const StepIcon = STEP_ICONS[side][n - 1];
                  return (
                    <li key={n} className="flex items-center gap-4">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/12 text-white" aria-hidden><StepIcon size={24} strokeWidth={2} /></span>
                      <span className="text-[18px] leading-snug text-white/90">{t(`home.${side}Step${n}`)}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-[15px] text-ink-2">
        <p>{t("home.footer")}</p>
        <Link to="/about" className="font-medium text-accent">{t("home.about")}</Link>
      </footer>
    </PublicShell>
  );
}
