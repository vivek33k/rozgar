# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two equal audiences (confirmed by the owner):

- **Workers**: daily-wage workers in India looking for day jobs. Inferred from the codebase and not yet confirmed in detail: mostly Android phones, Hindi as the first language, mixed literacy, often outdoors.
- **Contractors**: people who post jobs and hire workers directly.

Neither audience is the "main" one; design and flows must serve both fully.

## Product Purpose

Rozgar is a BCA college project: a web platform that connects daily-wage workers and contractors directly for day-job opportunities. Contractors post jobs with a daily wage and location; workers apply; contractors accept or reject; payment status is tracked; each side can rate the other. Success is a worker finding a job and a contractor filling it with the fewest steps possible.

## Positioning

Direct worker-to-contractor matching with a visible daily wage on every job, an application and payment-status trail, and mutual ratings, in English and Hindi. (Derived from the existing code; the owner has not stated a sharper claim.)

## Operating Context

- Existing app: `frontend/` (React 19, Vite 8, Tailwind 3, react-router 7, i18next, lucide-react) and `backend/` (Node, Express 5, Mongoose, JWT auth, multer uploads, Groq-powered help chatbot).
- Frontend is deployed on Vercel (`vercel.json` present). Backend hosting is not confirmed.
- Roles: `worker` and `contractor`. Models: User, Job (title, description, wage, location, open/closed), Application (applied/accepted/rejected, payment pending/paid), Rating (1-5 plus review), Notification.
- Mobile-first is a binding requirement from the owner.

## Capabilities and Constraints

- Scope of the redesign (confirmed): redesign the whole UI and also improve flows and features, not UI only.
- The backend may be extended (new Job fields, availability, skills, notifications, whitelisting profile fields). Existing models are extended, not thrown away.
- Password-reset OTP is a demo today (the code is shown on screen); real SMS needs a paid provider and is not decided.
- Undecided: whether the Hindi/English toggle and the Groq help chatbot stay as they are. Both exist today; the owner did not mark them as must-keep. Default is to keep them.

## Brand Commitments

- Keep the **Rozgar** name and the existing logo asset `frontend/src/assets/rozgar-logo.png` (confirmed).
- No other brand constraints were stated.

## Evidence on Hand

- This is a college demo / portfolio project (confirmed). All data is demo data.
- No testimonials, user counts, press or partner logos exist. None may be invented.
- `backend/uploads/profiles/` holds 20 profile photos of real people. They are not marketing assets and must not appear in design work.

## Product Principles

- Both audiences get a complete, first-class path; no screen is designed only for one.
- The wage, the location and the next action are always visible without reading paragraphs.
- Mobile first: the phone is the primary device, the desktop an enlargement.
- Never fabricate proof: demo content is labelled as demo.
- Respect worker privacy: contact details and photos are shown only where a flow needs them.

## Accessibility & Inclusion

- Hindi and English parity; a Hindi reader must not get a degraded experience.
- Assume low-end Android phones, slow networks and outdoor glare; readability and large touch targets over decoration. (Inferred from the audience; not a stated standard.)
