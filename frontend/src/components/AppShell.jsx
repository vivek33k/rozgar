import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Bell, Briefcase, ChevronLeft, ClipboardList, PlusCircle, UserRound } from "lucide-react";
import API from "../utils/api";
import { getUser } from "../utils/auth";
import Logo from "./Logo";
import LanguageToggle from "./LanguageToggle";
import HelpAssistant from "./HelpAssistant";

const TABS = {
  worker: [
    { to: "/jobs", key: "jobs", Icon: Briefcase },
    { to: "/my-applications", key: "applied", Icon: ClipboardList },
    { to: "/notifications", key: "alerts", Icon: Bell, badge: true },
    { to: "/profile", key: "me", Icon: UserRound },
  ],
  contractor: [
    { to: "/contractor-dashboard", key: "myJobs", Icon: Briefcase },
    { to: "/create-job", key: "post", Icon: PlusCircle },
    { to: "/notifications", key: "alerts", Icon: Bell, badge: true },
    { to: "/contractor-profile", key: "me", Icon: UserRound },
  ],
};

export function useUnread() {
  const [n, setN] = useState(0);
  const { pathname } = useLocation();
  useEffect(() => {
    let live = true;
    API.get("/notifications")
      .then((r) => live && setN((r.data.data || []).filter((x) => !x.read).length))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [pathname]);
  return [n, setN];
}

/* Header that turns to glass and draws its hairline only once content scrolls beneath it */
export function useScrolled() {
  const [s, setS] = useState(false);
  useEffect(() => {
    const on = () => setS(window.scrollY > 6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return s;
}

export default function AppShell({ title, subtitle, back, action, children, wide = false }) {
  const { t } = useTranslation();
  const user = getUser();
  const tabs = TABS[user?.role] || TABS.worker;
  const [unread] = useUnread();
  const navigate = useNavigate();
  const scrolled = useScrolled();

  useEffect(() => {
    document.title = (title ? title + " | " : "") + "Rozgar";
  }, [title]);

  return (
    <div className="min-h-dvh pb-28 md:pb-12">
      <header className={`glass sticky top-0 z-40 pt-[env(safe-area-inset-top)] transition-shadow duration-200 ${scrolled ? "shadow-[0_0.5px_0_rgba(60,60,67,0.29)]" : ""}`}>
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-1">
            {back ? (
              <button onClick={() => (typeof back === "string" ? navigate(back) : navigate(-1))} aria-label={t("common.back")} className="press -ml-2 flex h-11 items-center gap-0.5 rounded-full pr-3 text-accent">
                <ChevronLeft size={28} strokeWidth={2.25} />
                <span className="text-[17px]">{t("common.back")}</span>
              </button>
            ) : (
              <Link to="/" aria-label="Rozgar"><Logo height={28} /></Link>
            )}
          </div>
          <nav aria-label={t("common.mainMenu")} className="hidden items-center rounded-full bg-fill p-0.5 md:flex">
            {tabs.map(({ to, key, Icon, badge }) => (
              <NavLink key={to} to={to} className={({ isActive }) => `press relative flex h-9 items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold ${isActive ? "bg-white text-ink shadow-[0_1px_3px_rgba(0,0,0,0.18)]" : "text-ink-2"}`}>
                <Icon size={17} strokeWidth={2.25} aria-hidden />
                {t("tabs." + key)}
                {badge && unread > 0 ? <span className="ml-0.5 min-w-[1.25rem] rounded-full bg-bad px-1.5 text-center text-[12px] text-white num">{unread}</span> : null}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2"><HelpAssistant /><LanguageToggle /></div>
        </div>
      </header>

      <main className={`mx-auto px-4 pt-2 ${wide ? "max-w-5xl" : "max-w-3xl"}`}>
        {title ? (
          <div className="mb-5 mt-2 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-[32px] font-bold sm:text-[36px]">{title}</h1>
              {subtitle ? <p className="mt-0.5 text-ink-2">{subtitle}</p> : null}
            </div>
            {action}
          </div>
        ) : null}
        {children}
        <p className="mt-12 text-center text-[13px] text-ink-3">{t("demo.note")}</p>
      </main>

      <nav aria-label={t("common.mainMenu")} className="glass fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] shadow-[0_-0.5px_0_rgba(60,60,67,0.29)] md:hidden">
        <ul className="mx-auto grid max-w-3xl grid-cols-4">
          {tabs.map(({ to, key, Icon, badge }) => (
            <li key={to}>
              <NavLink to={to} className={({ isActive }) => `press relative flex h-[3.6rem] flex-col items-center justify-center gap-0.5 text-[12.5px] font-medium ${isActive ? "text-accent" : "text-ink-3"}`}>
                <Icon size={25} strokeWidth={1.9} aria-hidden />
                {t("tabs." + key)}
                {badge && unread > 0 ? (
                  <span className="absolute right-[24%] top-1.5 min-w-[1.2rem] rounded-full bg-bad px-1 text-center text-[12px] font-semibold leading-[1.2rem] text-white num" aria-label={t("tabs.unread", { count: unread })}>{unread}</span>
                ) : null}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
