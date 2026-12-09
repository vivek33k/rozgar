import { useEffect } from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import LanguageToggle from "./LanguageToggle";
import HelpAssistant from "./HelpAssistant";
import { useScrolled } from "./AppShell";

export default function PublicShell({ title, children, bare = false }) {
  const scrolled = useScrolled();
  useEffect(() => {
    document.title = (title ? title + " | " : "") + "Rozgar";
  }, [title]);
  return (
    <div className="min-h-dvh">
      <header className={`glass sticky top-0 z-40 pt-[env(safe-area-inset-top)] transition-shadow duration-200 ${scrolled ? "shadow-[0_0.5px_0_rgba(60,60,67,0.29)]" : ""}`}>
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link to="/" aria-label="Rozgar"><Logo height={28} /></Link>
          <div className="flex items-center gap-2"><HelpAssistant /><LanguageToggle /></div>
        </div>
      </header>
      {bare ? <main>{children}</main> : <main className="mx-auto max-w-md px-5 pb-16 pt-6">{children}</main>}
    </div>
  );
}
