import { useTranslation } from "react-i18next";
import { CalendarDays, Check, MapPin, Send, Users } from "lucide-react";
import { Avatar, Btn, Card, StatusPill, Wage } from "./ui";
import { RatingBadge } from "./profile";
import { shortDate, timeAgo } from "../utils/format";
import { SkillIcon } from "../utils/skills";

/* Wage first, then what and where, then one action. */
export default function JobCard({ job, applied, applying, onApply }) {
  const { t, i18n } = useTranslation();
  const boss = typeof job.contractorId === "object" ? job.contractorId : null;
  return (
    <Card as="article" className="overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <Wage amount={job.wage} size="lg" />
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-accent-tint px-3 py-1.5 text-[15px] font-semibold text-accent">
            <SkillIcon skill={job.skill} size={17} strokeWidth={2.25} aria-hidden />
            {t("skills." + (job.skill || "labour"))}
          </span>
        </div>
        <h2 className="mt-4 text-[20px] font-semibold">{job.title}</h2>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-ink-2">
          <li className="flex items-center gap-1.5"><MapPin size={16} strokeWidth={2} aria-hidden />{job.location}</li>
          <li className="flex items-center gap-1.5"><CalendarDays size={16} strokeWidth={2} aria-hidden />{job.startDate ? shortDate(job.startDate, i18n.language) + " · " : ""}{t("common.days", { count: job.durationDays || 1 })}</li>
          <li className="flex items-center gap-1.5"><Users size={16} strokeWidth={2} aria-hidden />{t("jobs.needed", { count: job.workersNeeded || 1 })}</li>
        </ul>
        {job.description ? <p className="mt-3 line-clamp-3 text-ink-2">{job.description}</p> : null}
        <div className="mt-4 flex items-center justify-between gap-3">
          {boss ? (
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar user={boss} size={34} />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[15px] font-semibold">{boss.name || t("jobs.contractor")}</p>
                <span className="text-[14px]"><RatingBadge userId={boss._id} /></span>
              </div>
            </div>
          ) : <span />}
          <span className="shrink-0 text-[14px] text-ink-3">{timeAgo(job.createdAt, i18n.language)}</span>
        </div>
      </div>
      <div className="px-5 pb-5">
        {applied ? (
          <div className="flex h-12 items-center justify-center gap-2 rounded-full bg-fill font-semibold text-ink-2">
            {applied === "applied" ? <><Check size={20} strokeWidth={2.5} aria-hidden />{t("jobs.alreadyApplied")}</> : <StatusPill kind={applied} />}
          </div>
        ) : onApply ? (
          <Btn full icon={Send} loading={applying} onClick={() => onApply(job)}>{t("jobs.apply")}</Btn>
        ) : null}
      </div>
    </Card>
  );
}
