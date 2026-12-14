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
