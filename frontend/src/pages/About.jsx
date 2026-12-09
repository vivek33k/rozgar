import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import PublicShell from "../components/PublicShell";
import { Card, Notice } from "../components/ui";

export default function About() {
  const { t } = useTranslation();
  return (
    <PublicShell title={t("about.title")}>
      <h1 className="text-[2rem] font-bold">{t("about.title")}</h1>
      <Card className="mt-5 space-y-4 p-5 text-[17px]">
        <p>{t("about.p1")}</p>
        <p className="text-ink-2">{t("about.p2")}</p>
      </Card>
      <Notice kind="info" className="mt-4">{t("about.project")}</Notice>
      <p className="mt-6 text-center text-[17px]"><Link to="/" className="font-semibold text-accent">{t("common.home")}</Link></p>
    </PublicShell>
  );
}
