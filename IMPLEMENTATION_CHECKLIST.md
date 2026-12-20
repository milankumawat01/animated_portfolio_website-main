# Implementation Checklist (83-Item Spec)

Reference: `COMPLETE-UI-UX-PERFORMANCE-SPECIFICATION.md`
Scope: `apps/web` + `apps/admin` (zero Convex schema/function edits, zero paid infra added).
Status key: `implemented` | `already satisfied` | `not applicable` | `blocked`

## UI Design Audit (`UI-01` – `UI-20`)

| ID | Requirement | Applicability | Affected Routes / Files | Change | Status |
|---|---|---|---|---|---|
| UI-01 | Arrows on every button | Both apps | `Navbar.tsx`, `HeroSection.tsx`, `ContactSection.tsx`, `projects/[slug]/page.tsx`, `login/page.tsx` | Removed decorative arrows from non-directional CTAs (`Sign in`, `Create account`, etc.); retained arrows for directional navigation. | implemented |
| UI-02 | Tiny separator dots | Both apps | `globals.css:242`, `HubDashboard.tsx`, `SkillsEditor.tsx`, `ProjectsList.tsx` | Fixed broken `"?"` CSS separator → `"·"`; cleaned dot chains into plain sentences/spaced metadata. | implemented |
| UI-03 | Excessive eyebrow labels | Both apps | `login/page.tsx`, `SectionHeader.tsx` | Removed redundant `ADMIN ACCESS` eyebrow on login; preserved functional context labels. | implemented |
| UI-04 | Generic cream backgrounds | Both apps | `admin.css`, `globals.css` | Neutral slate/white & dark palette preserved (`#f7f9fd`, `#080B10`). | already satisfied |
| UI-05 | Arbitrary italicized headline word | Both apps | `login/page.tsx`, `admin.css` | Removed formulaic single-word `<em>ease.</em>` highlight on admin login. | implemented |
| UI-06 | Decorative sparkle icons | Both apps | Whole repo | Zero decorative sparkle icons in either app. | already satisfied |
| UI-07 | Everything enclosed in cards | Both apps | `hub.css`, `SkillsSection.tsx`, `HowIBuildSection.tsx`, `AboutSection.tsx` | Flattened nested bordered icon tiles (`border-0` inside cards) and trimmed nested shadow density in `hub.css`. | implemented |
| UI-08 | Generic use of "quiet" | Both apps | Whole repo | 0 occurrences of marketing cliché "quiet". | already satisfied |
| UI-09 | Arbitrarily numbered sections | `apps/web` | `AboutSection`, `ProjectsSection`, `ExperienceSection`, `SkillsSection`, `HowIBuildSection`, `WritingSection`, `ContactSection`, `projects/[slug]` | Removed decorative `02..08` section numbers while keeping genuine ordered steps and carousel index. | implemented |
| UI-10 | Pulsing green dots | Both apps | `HeroSection.tsx`, `Footer.tsx`, `SkillsSection.tsx`, `ContactModal.tsx`, `hub.css` | Replaced pulsing/bouncing non-live indicators with static labeled status indicators. | implemented |
| UI-11 | Blurred hero glows | `apps/web` | `HeroSection.tsx`, `not-found.tsx` | Removed oversized `blur-3xl` glow blobs to reduce paint cost and noise. | implemented |
| UI-12 | Defaulting to Instrument Serif | `apps/web` | `layout.tsx`, `globals.css` | Kept `preload: false` solely for decorative quote glyphs (justified exception; admin uses system fonts). | already satisfied |
| UI-13 | Colored left borders everywhere | Both apps | `ExperienceSection.tsx`, `admin.css`, `hub.css` | Used only for timeline rail, structured notes, and Telegram answers. | already satisfied |
| UI-14 | Repeated 3-icon-card rows | Both apps | `AboutSection.tsx`, `ExperienceSection.tsx` | Flattened nested card styling while preserving meaningful layout hierarchy. | implemented |
| UI-15 | Pills above every headline | Both apps | `HubDashboard.tsx`, `apps/web` | Only truthful live status/role/URL badges kept; no decorative credibility pills above headlines. | already satisfied |
| UI-16 | Generic use of "real" | `apps/web` | `ExperienceSection.tsx`, `SkillsSection.tsx`, etc. | Replaced cliché marketing phrases with concrete terms (`deployed products`, `production solutions`, `measurable outcomes`). | implemented |
| UI-17 | Invented statistics | Both apps | `app/page.tsx`, `data/portfolioData.ts` | `Projects Built` dynamically reflects Convex `projects.length`; remaining copy provenance noted for owner review. | blocked |
| UI-18 | Repeated two-word sentences | `apps/web` | `ProjectsCarousel.tsx` | Trimmed repetitive tagline copy while preserving brand voice. | implemented |
| UI-19 | Sections fading in on scroll | Both apps | Whole repo | Zero `whileInView` / hidden-by-default scroll reveals; essential content visible immediately on SSR. | already satisfied |
| UI-20 | Decorative dithering | Both apps | Whole repo | Zero grain/dither overlays present. | already satisfied |

## Performance (`PERF-01` – `PERF-31`)

| ID | Requirement | Applicability | Affected Files | Change | Status |
|---|---|---|---|---|---|
| PERF-01 | Skeleton screens | Both apps | `ResumeModal.tsx`, `blog/page.tsx`, `app/loading.tsx`, `dashboard/loading.tsx`, `HubDashboard.tsx` | Added layout-matched skeletons with `aria-busy="true"` (stopped under reduced motion). | implemented |
| PERF-02 | WebP / AVIF images | Both apps | `next.config.mjs` (both), `login-desk.webp`, `hero-desk.webp`, `hero-desk-light.webp`, `contact-clean.webp` | Enabled `['image/avif', 'image/webp']` + converted 4 used PNGs (**6.85 MB → 395 KB, -94.2%**). | implemented |
| PERF-03 | No duplicate API calls | Both apps | `HubDashboard.tsx`, `TopBar.tsx` | Added abort-on-unmount & targeted Hub refreshes; Convex deduplicates shared `useQuery` keys. | implemented |
| PERF-04 | Debounced search | `apps/admin` | `ChatsTab.tsx` | Added 300ms debounced remote FTS5 search with `AbortController` + stale-response guard (Enter flushes). | implemented |
| PERF-05 | Paginated API results | Both apps | CMS lists + `ChatsTab.tsx` | CMS lists paginated (9/10/12); `ChatsTab` uses bounded `limit=30`/`50`. | already satisfied |
| PERF-06 | Static files on a CDN | Both apps | Vercel Edge CDN + `next.config.mjs` + `/media/[...path]` | Served via Vercel Edge CDN (`PRERENDER`/`HIT`), immutable `/media/*` + cached `/images/*` & `/icons/*`. | implemented |
| PERF-07 | Background job queue | Infra | — | Not needed for portfolio/admin workloads (spec forbids unneeded infra). | not applicable |
| PERF-08 | No N+1 queries | Backend | `packages/backend` | Out of scope (zero Convex edits constraint). | not applicable |
| PERF-09 | Brotli / Gzip | Both apps | Vercel Edge | Automatic Brotli/Gzip compression on Vercel Edge (`compress: true` default in Next.js). | already satisfied |
| PERF-10 | Redis cache | Infra | — | Not warranted for current traffic; would add unneeded infra. | not applicable |
| PERF-11 | Unused dependencies out | Both apps | `package.json` | Audited and flagged (`framer-motion`, `clsx`, `tailwind-merge` in `web`; `@auth/core` peer check in `admin`); deferred deletion to avoid lockfile churn. | blocked |
| PERF-12 | Timeouts on API calls | Both apps | `hubApi.ts`, `uploadMedia.ts`, `MediaLibrary.tsx`, `BookingModal.tsx`, `convex-http.ts` | Added `AbortController` deadlines (15s API/mutations, 60s uploads) + `xhr.timeout=60000`. | implemented |
| PERF-13 | Streamed AI replies | Feature | — | No AI chat feature exists in this repo (`07-FUTURE-BOT.md` unscheduled). | not applicable |
| PERF-14 | UI updates first (optimistic) | `apps/admin` | `EditsTab.tsx` | Optimistic edit status update with rollback + error toast; WA Send stays confirmed-only. | implemented |
| PERF-15 | Lazy-loaded images | Both apps | `MediaLibrary.tsx`, `MediaPicker.tsx`, `ProjectEditor.tsx`, `BlogList.tsx`, `ProjectsList.tsx`, `dashboard/page.tsx` | Added `loading="lazy" decoding="async"` across admin `<img>` tags; `apps/web` uses `next/image`. | implemented |
| PERF-16 | Parallel requests | Both apps | `app/page.tsx`, `HubDashboard.tsx` | Already uses `Promise.all` / `Promise.allSettled`. | already satisfied |
| PERF-17 | Database indexes | Backend | `packages/backend/convex/schema.ts` | Indexes already defined; zero Convex schema changes per instruction. | already satisfied |
| PERF-18 | OpenTelemetry tracing | Infra | — | Not warranted for static portfolio + small admin CMS. | not applicable |
| PERF-19 | Servers next to DB | Infra | Vercel + Convex + Azure India South Central | `dev-server` runs in India South Central (`14 ms` RTT); portfolio served via Vercel Edge. | already satisfied |
| PERF-20 | Server / build rendering | Both apps | `apps/web`, `apps/admin` | SSG/ISR with `unstable_cache` + tag revalidation on `web`; static prerendering on `admin`. | already satisfied |
| PERF-21 | Deferred third-party scripts | Both apps | Whole repo | Zero blocking third-party `<script>` tags; `canvas-confetti` lazy-imported only on success. | implemented |
| PERF-22 | JS split per page | Both apps | `ModalProvider.tsx`, `ViewCounter.tsx`, `MarkdownPreview.tsx` | Route splitting + dynamic imports for modals and markdown pipeline. | already satisfied |
| PERF-23 | Virtualized lists | Both apps | — | Lists are small/paginated (<50 rows visible); virtualization unnecessary. | not applicable |
| PERF-24 | Only columns you use | Both apps | `app/blog/page.tsx` | Blog filter strips article bodies on server; full backend projection unchanged (zero Convex edits). | already satisfied |
| PERF-25 | Connection pooling | Backend | Convex / SQLite WAL | Managed by Convex; `dev-server` Hub uses SQLite WAL with busy timeout. | already satisfied |
| PERF-26 | Fewer re-renders | Both apps | `CustomCursor.tsx`, `TopBar.tsx`, `BlogList.tsx`, `ProjectsList.tsx`, `dashboard/page.tsx` | Refactored `CustomCursor` to `rAF` + `translate3d` (0 React re-renders per mousemove); added `useMemo` on admin filters. | implemented |
| PERF-27 | Browser caching | Both apps | `next.config.mjs` (both), `sw.js`, `/media/[...path]` | Added static asset `Cache-Control` headers + cache-first `/_next/static/` in `sw.js`. | implemented |
| PERF-28 | Load balancing | Infra | Vercel Edge | Managed globally by Vercel Edge Network. | not applicable |
| PERF-29 | Self-hosted fonts | Both apps | `apps/web/app/layout.tsx`, `apps/admin/app/layout.tsx` | `next/font/google` self-hosted at build (`web`); system font stack (`admin`). | already satisfied |
| PERF-30 | Real-user monitoring | Both apps | — | No RUM provider configured; requires owner analytics/consent choice. | blocked |
| PERF-31 | Cheap-phone test | Testing | Edge headless 375–390px verified | Headless mobile layouts checked; physical low-end Android device trace remains manual. | blocked |

## Microinteractions (`MI-01` – `MI-13`)

| ID | Requirement | Applicability | Affected Files | Change | Status |
|---|---|---|---|---|---|
| MI-01 | Button press feedback | Both apps | `globals.css`, `admin.css`, `hub.css` | Shared `active: scale(0.97)` press (90ms/150ms) across buttons & tabs. | implemented |
| MI-02 | Tab indicator | Both apps | `HubDashboard.tsx`, `hub.css`, `BlogTagFilter.tsx` | Sliding measured pill indicator + ARIA `tablist` on Hub tabs; accessible tab ARIA & press feedback on blog tags. | implemented |
| MI-03 | Number counter | Both apps | `RollingNumber.tsx`, `dashboard/page.tsx`, `ProjectsCarousel.tsx` | Reusable `<RollingNumber>` with `tabular-nums` + `sr-only` final value; `tabular-nums` on carousel counter. | implemented |
| MI-04 | Expanding cards | `apps/admin` | `SkillsEditor`, `ExperienceEditor` | Functional toggle present; CSS animation polish optional. | not applicable |
| MI-05 | Magnetic buttons | Both apps | — | Deliberately omitted to avoid shifting hit targets (per conflict rule). | not applicable |
| MI-06 | Mouse spotlight | `apps/web` | `SpotlightCard.tsx`, `globals.css` | Fine-pointer `rAF` CSS-var radial spotlight helper (`pointer-events: none`). | implemented |
| MI-07 | Icon morphing | Both apps | `Navbar.tsx`, `TopBar.tsx`, `HubDashboard.tsx` | 3-line SVG hamburger → X morph synced with `aria-expanded`. | implemented |
| MI-08 | Expanding buttons | Both apps | — | Standard labeled CTAs preferred over hover-only expansion for mobile clarity. | not applicable |
| MI-09 | Slide direction | `apps/web` | `BookingModal.tsx` | Directional horizontal slide between `slot` ↔ `details` steps. | implemented |
| MI-10 | Animated sorting | Both apps | — | No interactive multi-column sortable tables requiring FLIP. | not applicable |
| MI-11 | Drag and drop | `apps/admin` | `ProjectOrderEditor.tsx` | Touch-friendly 40–44px `↑`/`↓` reorder controls provided alongside desktop drag. | implemented |
| MI-12 | Interruptible animations | Both apps | `Sidebar.tsx`, `MobileBottomNav.tsx`, `themeSwitch.ts` | CSS transitions/View Transitions retarget cleanly on rapid toggles. | already satisfied |
| MI-13 | Animated undo | Both apps | — | No reversible delete flows added; WA send is intentionally non-undoable. | not applicable |

## UX & Animation Principles (`UX-01` – `UX-19`)

| ID | Requirement | Applicability | Affected Files | Change | Status |
|---|---|---|---|---|---|
| UX-01 | Rolling numbers | `apps/admin` | `RollingNumber.tsx`, `dashboard/page.tsx` | Shared with MI-03. | implemented |
| UX-02 | Staggered entrance | Both apps | — | Skipped on essential content per UI-19 precedence rule. | not applicable |
| UX-03 | Exaggerated error feedback | Both apps | `login/page.tsx`, `HubDashboard.tsx`, `ContactModal.tsx`, `BookingModal.tsx` | One-shot `@keyframes errorShake` (±6px) + persistent `role="alert"` text. | implemented |
| UX-04 | Shared-element transition | `apps/admin` | `MobileBottomNav.tsx`, `HubDashboard.tsx` | Shared sliding pill transitions between active tabs. | implemented |
| UX-05 | Origin-based expansion | Both apps | `admin.css`, `globals.css` | Real `@keyframes fadeIn`/`scaleUp` + origin-anchored popover/modal/menu animations. | implemented |
| UX-06 | Button state transformation | Both apps | `ContactModal.tsx`, `BookingModal.tsx`, `HubDashboard.tsx`, `FooterIslands.tsx` | Honest pending/disabled/error states; spinning refresh icon; removed fake newsletter success. | implemented |
| UX-07 | Carousel snapping | `apps/web` | `ProjectsCarousel.tsx`, `WritingSection.tsx` | Swipe/keyboard carousel + `snap-x` writing strip with `tabular-nums`. | already satisfied |
| UX-08 | Squash and stretch | `apps/admin` | `MobileBottomNav.tsx`, `HubDashboard.tsx` | Smooth spring-like `cubic-bezier(0.22, 1, 0.36, 1)` sliding pill without distorting labels. | implemented |
| UX-09 | Elastic overscroll | Both apps | `admin.css` | Native overscroll containment inside Dekko-style fixed `100dvh` mobile shell. | implemented |
| UX-10 | Show work during waiting | Both apps | `ResumeModal.tsx`, `HubDashboard.tsx`, `MediaLibrary.tsx` | Real upload progress bar + honest loading/error states (zero fabricated %). | implemented |
| UX-11 | Perceived responsiveness | Both apps | `ChatsTab.tsx`, `EditsTab.tsx`, `hubApi.ts` | Instant local input updates, debounced FTS5 search, optimistic edit status. | implemented |
| UX-12 | Anticipation | Both apps | — | Standard tactile MI-01 press scale used instead of delayed action wind-ups. | not applicable |
| UX-13 | Skeleton loading | Both apps | `loading.tsx`, `ResumeModal.tsx`, `blog/page.tsx`, `HubDashboard.tsx` | Shared with PERF-01. | implemented |
| UX-14 | Target size and distance | Both apps | `MobileBottomNav.tsx`, `admin.css`, `hub.css`, `Navbar.tsx`, `ProjectOrderEditor.tsx` | Mobile touch targets bumped to comfortable 42–50px hit areas. | implemented |
| UX-15 | Visual emphasis | Both apps | — | No pricing/plan cards present. | not applicable |
| UX-16 | Object continuity to cart | Both apps | — | No shopping cart exists. | not applicable |
| UX-17 | Interruptible motion | Both apps | Shared with MI-12 | CSS/View transitions cancel and retarget immediately. | already satisfied |
| UX-18 | Peak-end / success feedback | `apps/web` | `ContactModal.tsx` | Reduced-motion-aware lazy-imported confetti only on confirmed contact submit. | implemented |
| UX-19 | Velocity-based dismissal | `apps/admin` | `Sidebar.tsx` | Swipe-left pointer drag-to-dismiss on mobile drawer (`dx < -30%` or `vx < -0.6 px/ms`). | implemented |
