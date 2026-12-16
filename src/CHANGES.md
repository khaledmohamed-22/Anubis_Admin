# AGMS - what changed

## How to run it
Copy this `src/` over your project's `src/`, then run your usual dev or build command (`npm run serve` or `npm run dev`, then `npm run build`). Open the browser console and check it is clean. I could not compile this in my environment (no network, so no Vue toolchain), so that first run is the real test.

## New
- Dashboard (`HomeView.vue`): welcome hero, 3M/6M/12M range filter, quick actions, 6 animated stat cards, growth / subscription / revenue / activity charts (dependency-free SVG), and panels for registrations, pending requests, payments, sessions, equipment, notifications and timeline.
- Messages (`/chats`, alias `/messages`), Settings (`/settings`, 8 sections, saved in localStorage), a new About page, and a 404 page.
- Sidebar rewrite: grouped and expandable, every link points to a valid route, mobile drawer, working logout. The `/activate ` trailing-space route is fixed.
- Login: "Continue as Guest" button, show/hide password, error and loading states, safe `?redirect=` handling.
- Shared UI: toasts, promise-based confirm dialogs, skeletons, empty states, detail modal, toggle switch, stat card, glass panel.
- `assets/theme.css` holds the design tokens and shared styles.

## Guest mode
Client-side only, stored in sessionStorage with role `guest`. It is read-only and has no admin rights. It is enforced in 3 layers: the router guard, `guardWrite()` inside every write handler (the authoritative check), and the `v-guest-lock` directive (visual lock). A banner with "Exit Guest Mode" is always visible. This is a UI-level guard, not server security. Your backend must enforce permissions itself.

## Existing pages improved
Alerts, Inventory, Payment Methods, Posts, Specializations, Plans (show / create / edit), Activate User, Trainees, Coaches and the public home page now have validation, confirm dialogs, toasts, empty / error / retry states, and guest locks.
- Bug fix: `ShowPlans.vue` called `axios.PUT`, which does not exist and throws a TypeError. It now uses `axios.post` for `/discount`, matching `EditPlan.vue`. Please confirm that endpoint's verb with your backend.
- "Edit Profile" buttons on Trainees and Coaches did nothing and no update API exists, so they are now "View Details".
- Dead `via.placeholder.com` images are replaced by offline generated avatars.

## Honest data labelling
Real API data is used for trainees, coaches, plans and the other endpoints in `config.js`. Anything with no API (revenue history, payments, upcoming sessions, chat, activation requests, system notes) is demo data, shown with a visible "Demo data" badge. Revenue is estimated from real plan price and duration when available.

## Known limits / assumptions
- Login still accepts any non-empty credentials (pre-existing). Plug a real API into `stores/auth.js` (`loginAdmin`). Password change is validated but not sent anywhere (no API); there is a TODO in the code.
- Bootstrap Icons is assumed to be loaded in `index.html` (as before).
- Settings accent-colour presets were not added, because existing pages hardcode the brand colours.
- Activation toggling updates local demo state only (TODO marker for the real endpoint).

## What was verified here
A custom static checker (TypeScript parser for all 65 `.vue` / `.js` files): no syntax errors, no unresolved imports or missing exports, tag balance, template identifiers defined, every router and sidebar link resolves. Unit tests (13) of the chart maths, validators, formatters, metrics, avatars and demo data pass. Not verified: real compilation, runtime, visual layout, console output.

---

# Phase 2 — Member / User Portal

## What was added
- **Roles**: Administrator (unchanged), Member (new), Guest (read-only demo, never gets member/admin rights).
- **Entry points**: `PublicHome` (Member Portal, Administrator Login, Become a Member), `/member/login`, `/register`, `/login`.
- **Registration wizard** (Personal → Account → Documents → Review). Document requirements are configurable in `config.js` (`DOCUMENT_REQUIREMENTS`, `DOCUMENT_RULES`, `REGISTRATION_RULES`) and are samples, not legal rules. Success is shown only when the service confirms.
- **Application workflow**: Draft, Pending, Under Review, Approved, Rejected, Requires Additional Documents. Kept separate from membership/payment status.
- **Admin → Member Applications** (`/applications`): filters, detail modal, document verify/reject, approve / reject / request documents, notes, confirm dialogs, sidebar badge, dashboard quick action.
- **Member portal** (`/member/*`): dashboard, application status, documents, profile, membership, plans, coaches, specializations, events, facilities, messages, notifications, support, settings, about.
- **Role-aware shared pages**: Messages (isolated per user), Notifications, About. Member Settings is its own page with personal sections only.
- **Guards**: router guard (`router/access.js`) + in-handler `guardWrite` + mock-backend authorization checks.

## Architecture
`views → services/member/* → backend.js (MEMBER_BACKEND.mode) → mockBackend.js | (future) real API`.
Switch `MEMBER_BACKEND.mode` in `config.js` once a real API exists and implement it in `services/member/backend.js`.

## Limits you must know about
- **The member backend is a clearly labelled DEV MOCK** (browser-local). It is not a real backend and is not secure. Real authorization must be enforced server-side.
- Passwords in the mock are stored only as salted PBKDF2 hashes; document files are kept in memory only, so previews are unavailable after a page reload. Nothing sensitive is written to localStorage as raw data.
- The **administrator login is still a client-side stub** (accepts any non-empty credentials). This pre-dates this work and must be replaced with real authentication.
- Membership needs a real payment/activation backend. No payment or active membership is ever shown without a membership record.
- Password reset needs an email service; the UI says it is unavailable.
- Facilities data comes from the admin's browser-local inventory, so it may be empty for members on other devices.
- Chat between members and the gym is stored in the dev mock and is not real-time across devices.

## ESLint
Every `defineProps/defineEmits` call now has a line-level `// eslint-disable-next-line no-undef`, so the `no-undef` errors are gone without touching your ESLint config. (If you later add `"vue/setup-compiler-macros": true` to `env`, or upgrade `eslint-plugin-vue` to 9.19+, the comments become harmless.) Code is formatted with Prettier (`--trailing-comma es5`); run `npx eslint --fix src --ext .js,.vue` if your Prettier version differs.

## Verification status
Verified here: static analysis of all 108 files (imports, exports, template identifiers, tags, route/sidebar links), Prettier formatting, and Node unit tests (utils 13, mock backend 20, route guard 9).
**Not verified (no Vue toolchain or browser was available):** webpack compile, runtime behaviour, console warnings, visual and responsive layout, real API behaviour. Please run `npm run lint` and `npm run serve`, then test each role.

---

# Phase 3 — Guest mode in the Member Portal + sample-data fallback

## Guest mode in the Member Portal
- `/member/login` has **Continue as Guest** (sample data, read-only). A guest can also open the member demo from the banner ("View member demo") and switch back ("View admin demo").
- A guest is still a **guest**: it never gets member or administrator permissions. Member services (`services/member/*`) return sample data from `data/demoMember.js` for guests and reject every write; the member backend is never called for a guest.
- Guest-visible member pages: dashboard, application status, documents, profile, membership, plans, coaches, specializations, events, facilities, messages, notifications, support, settings, about. Saving, uploading, sending and deleting show the "disabled in Guest Demo Mode" toast.
- `auth.portal` / `auth.inMemberPortal` decide which sidebar, top bar and wording a guest sees (the router updates it as the guest moves between the two demos).

## Sample data when an API request fails
- If a list request fails (server asleep, offline, CORS), the page shows clearly labelled **sample data** (`data/sampleApi.js`) instead of an error, and a banner explains it (`components/ui/SampleDataBanner.vue`, state in `stores/sampleData.js`).
- Covered: Trainees, Coaches, Plans (list/create/edit), Posts, Specializations, Payment Providers, the admin dashboard, and the member Plans, Coaches, Specializations, Events and Dashboard pages.
- Sample data is never written to a server. Create/edit/delete requests still go to the real API and will fail with their normal error while the server is down.

## Verification
Static check (113 files), Prettier, and Node tests: utils 13, mock backend 20, route guard 9, sample/demo data 1. Still **not** compiled or run in a browser.
