// src/utils/translations.js
// ─────────────────────────────────────────────────────────────────────────────
// Centralized translation helpers for Rozgar.
// All per-file duplicated logic has been removed and replaced with these.
// Pass i18n.language (string) as `lang`.
// ─────────────────────────────────────────────────────────────────────────────

const SKILL_MAP_HI = {
  mason:       "राजमिस्त्री",
  plumber:     "प्लंबर",
  electrician: "इलेक्ट्रीशियन",
  painter:     "पेंटर",
  helper:      "हेल्पर",
  carpenter:   "बढ़ई",
  welder:      "वेल्डर",
  labour:      "मज़दूर",
  worker:      "मज़दूर",
};

const DESC_MAP_HI = {
  "need a mason.": "राजमिस्त्री चाहिए।",
  "need a plumber.": "प्लंबर चाहिए।",
  "need an electrician.": "इलेक्ट्रीशियन चाहिए।",
  "need a painter.": "पेंटर चाहिए।",
  "need a helper.": "हेल्पर चाहिए।",

  "need a painter for 3 days.": "3 दिनों के लिए पेंटर चाहिए।",
  "need a mason for 5 days.": "5 दिनों के लिए राजमिस्त्री चाहिए।",
  "need a plumber urgently.": "तुरंत प्लंबर चाहिए।",
  "need carpenter for furniture work.": "फर्नीचर के काम के लिए बढ़ई चाहिए।",
  "need helper for loading work.": "लोडिंग कार्य के लिए हेल्पर चाहिए।"
};

const ROLE_MAP_HI = {
  worker:     "मज़दूर",
  contractor: "ठेकेदार",
};

// ── 1. Skill translation ──────────────────────────────────────────────────────
// Translates a skill word / job title that may contain a skill keyword.
// Returns original value in English mode.
export function translateSkill(skill, lang) {
  if (!skill) return "";
  if (lang !== "hi") return skill;
  const key = String(skill).toLowerCase().trim();
  return SKILL_MAP_HI[key] || skill;
}

// ── 2. Description translation ────────────────────────────────────────────────
// Translates known description sentences. Returns original in English mode.
export function translateDescription(text, lang) {
  if (!text) return "";
  if (lang !== "hi") return text;
  const key = String(text).toLowerCase().trim();
  return DESC_MAP_HI[key] || text;
}

// ── 3. Posted-today label ─────────────────────────────────────────────────────
// Returns a human-readable "posted X ago" string in the correct language.
// `dateStr`  — ISO date string from job.createdAt / app.createdAt
// `lang`     — i18n.language
export function translatePostedAgo(dateStr, lang) {
  if (!dateStr) return null;
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);

  if (lang === "hi") {
    if (diff < 86400)   return "आज पोस्ट किया गया";
    if (diff < 172800)  return "कल पोस्ट किया गया";
    if (diff < 604800)  return Math.floor(diff / 86400) + " दिन पहले पोस्ट किया";
    if (diff < 1209600) return "1 हफ्ता पहले पोस्ट किया";
    return Math.floor(diff / 604800) + " हफ्ते पहले पोस्ट किया";
  }

  // English (default)
  if (diff < 86400)   return "Posted today";
  if (diff < 172800)  return "Posted yesterday";
  if (diff < 604800)  return "Posted " + Math.floor(diff / 86400) + " days ago";
  if (diff < 1209600) return "Posted 1 week ago";
  return "Posted " + Math.floor(diff / 604800) + " weeks ago";
}

// ── 4. Applied-ago label ──────────────────────────────────────────────────────
// Same shape as translatePostedAgo but uses "applied" wording.
export function translateAppliedAgo(dateStr, lang) {
  if (!dateStr) return null;
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);

  if (lang === "hi") {
    if (diff < 86400)   return "आज आवेदन किया";
    if (diff < 172800)  return "कल आवेदन किया";
    if (diff < 604800)  return Math.floor(diff / 86400) + " दिन पहले आवेदन किया";
    if (diff < 1209600) return "1 हफ्ता पहले आवेदन किया";
    return Math.floor(diff / 604800) + " हफ्ते पहले आवेदन किया";
  }

  if (diff < 86400)   return "Applied today";
  if (diff < 172800)  return "Applied yesterday";
  if (diff < 604800)  return "Applied " + Math.floor(diff / 86400) + " days ago";
  if (diff < 1209600) return "Applied 1 week ago";
  return "Applied " + Math.floor(diff / 604800) + " weeks ago";
}

// ── 5. Location translation ───────────────────────────────────────────────────
// Currently a pass-through (locations are user-entered DB data, not translated).
// Kept as a hook so future city-name mapping can be added here without touching pages.
export function translateLocation(location, lang) {
  if (!location) return "";
  return location; // user-entered data — always return as-is
}

// ── 6. Role translation ───────────────────────────────────────────────────────
export function translateRole(role, lang) {
  if (!role) return "";
  if (lang !== "hi") return role;
  return ROLE_MAP_HI[String(role).toLowerCase().trim()] || role;
}

// ── 7. Notification params helper ────────────────────────────────────────────
// Parses messageParams and translates embedded skill/title fields.
// Used in notification dropdowns in Jobs.jsx and ContractorDashboard.jsx.
export function resolveNotificationParams(n, lang) {
  if (!n.messageKey) return null; // caller should render n.message directly
  try {
    const params =
      typeof n.messageParams === "string"
        ? JSON.parse(n.messageParams || "{}")
        : { ...(n.messageParams || {}) };
    if (params.title) params.title = translateSkill(params.title, lang);
    if (params.skill) params.skill = translateSkill(params.skill, lang);
    return params;
  } catch {
    return {};
  }
}