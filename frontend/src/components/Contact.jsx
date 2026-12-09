import { useTranslation } from "react-i18next";
import { MessageCircle, Phone } from "lucide-react";

/* Call and WhatsApp for a mobile number. Only render for accepted pairs. */
export default function Contact({ mobile }) {
  const { t } = useTranslation();
  if (!mobile) return null;
  const base = "press inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[17px] font-semibold";
  return (
    <div className="flex flex-wrap gap-2">
      <a href={`tel:+91${mobile}`} className={`${base} bg-good text-white`}><Phone size={20} strokeWidth={2.25} aria-hidden />{t("contact.call")}</a>
      <a href={`https://wa.me/91${mobile}`} target="_blank" rel="noopener noreferrer" className={`${base} bg-fill text-ink`}><MessageCircle size={20} strokeWidth={2.25} aria-hidden />WhatsApp</a>
      <p className="sr-only">{t("contact.demo")}</p>
    </div>
  );
}
