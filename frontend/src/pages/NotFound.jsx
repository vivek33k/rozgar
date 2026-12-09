import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Compass, Home } from "lucide-react";
import PublicShell from "../components/PublicShell";
import { ArtTile, Btn } from "../components/ui";

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <PublicShell title="404">
      <div className="pt-8 text-center">
        <ArtTile icon={Compass} />
        <p className="mt-6 text-[15px] font-semibold text-ink-3 num">404</p>
        <h1 className="mt-1 text-[2rem] font-bold">{t("notFound.title")}</h1>
        <p className="mt-2 text-[17px] text-ink-2">{t("notFound.body")}</p>
        <Btn as={Link} to="/" size="lg" icon={Home} className="mt-7">{t("common.home")}</Btn>
      </div>
    </PublicShell>
  );
}
