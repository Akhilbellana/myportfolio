# GEMINI.md — Portfolio Project Instructions

Permanent guidelines for **`akhil-gobo-portfolio`** (`C:\Workspace`), based on the Gobo Framer template.

## 1. Visual & Design Language Source of Truth
- Treat the existing Gobo Framer template implementation as the visual source of truth.
- Preserve the original typography (`Geist` & `Geist Mono`, presets in `src/index.css`), colors (`--gobo-bg: #0b0a0f`, `--gobo-surface: #14131a`, `--gobo-ink: #f3f3f1`, `--gobo-muted: #8e8d94`, `--gobo-dim: #67666c`, `--gobo-border`, `--gobo-accent`, `--gobo-sent`, `--gobo-error`), easing (`--ease-gobo` / `GOBO_EASE`), backgrounds (`GroundBackdrop` + WebGL shader), spacing, card proportions, curved edges/arches, borders, shadows, and animations (`SplashSquares`, `PixelLogo`, `decodeElementText`, `BracketButton`, `GlassCube`, `WorkStrip`, `OrbitEmailBadge`).
- Keep `prefers-reduced-motion` support intact across CSS and JS animations.
- Do **not** replace the design with a generic portfolio template.

## 2. Core Interaction & Architecture Constraints
- **Horizontal scrolling**: Preserve the sticky scroll-driven horizontal 8-panel stage in `src/components/ResumeSections.tsx` (desktop/tablet `>= 810px`, vertical stack only on mobile `< 810px`). Never replace it with a generic carousel or desktop vertical stack.
- **Hero strip**: Keep the 8 resume category cards (`RESUME_CATEGORY_CARDS` in `src/data/resume.ts`) rendered via the WebGL curved strip in `src/components/WorkStrip.tsx`.
- **No separate project-detail pages**: Do not add routes or standalone pages. Keep category and expanded project content inside the main portfolio experience (e.g., Gobo-styled modal or slide-over preserving horizontal scroll position, supporting close button and `Escape`).
- **WebGL lifecycle**: Do **not** call `WEBGL_lose_context.loseContext()` during `WorkStrip` effect cleanup (it permanently invalidates the canvas under React 19 `<StrictMode>` remounts). Delete GPU objects (`deleteTexture`, `deleteBuffer`, `deleteShader`, `deleteProgram`) safely when `!gl.isContextLost()`, keep `webglcontextlost`/`webglcontextrestored` handlers, and render the HTML fallback only when WebGL is genuinely unavailable.
- **Single `GlassCube`**: Keep only the active viewport's `GlassCube` mounted (`min-width: 810px` vs. `max-width: 809.98px`) so hidden duplicate RAF loops do not run.
- **Contact form**: Keep the existing `mailto:` handler unless explicitly asked to add a backend or form service.
- **No fabricated URLs or placeholders as live buttons**: Hide unavailable external links (e.g., GitHub, LinkedIn, repo/live URLs) until real URLs are provided.

## 3. Component Reuse & Scope Discipline
- Reuse existing components (`BracketButton`, `PixelLogo`, `GlassCube`, `GroundBackdrop`, `SplashSquares`, `CategoryCardThumbHeader`, `decodeText`, `stripState`) and installed dependencies (`react`, `framer-motion`, `lucide-react`, Tailwind v4) wherever possible.
- Do **not** make unrelated edits to components outside the current phase's scope.
- Keep code maintainable, responsive across desktop (`>= 1200px`), tablet (`810–1199.98px`), and mobile (`<= 809.98px`), and accessible (semantic landmarks, keyboard access, `aria-*` attributes, focus management, contrast).
- Ask before adding major dependencies, deleting files, or changing the architecture.

## 4. Replaceable Assets
- Keep card image assets under `public/placeholders/` (local paths to avoid CORS tainting the WebGL atlas `getImageData` grain pass).
- Reference all card images exclusively through `CARD_IMAGE_ASSETS` in `src/data/resume.ts` so images can be swapped without modifying component logic.
- Do not replace placeholders with random stock images.

## 5. Phased Workflow & Verification
- Work in small, clearly defined phases.
- **Before each phase**: explain the intended changes and the exact files to be touched.
- **After each phase**:
  1. Run type-checking and build checks (`npx tsc -p tsconfig.app.json --noEmit` and `npm run build`).
  2. Inspect the running app in a browser at desktop and mobile sizes (checking console errors, network 404s, WebGL status, layout overflow, and interactions).
  3. Report the files changed, verification performed, actual results, and any remaining issues before proceeding.
- **Never claim visual verification succeeded without actually running and inspecting the browser output.**

## 6. Reference Paths & Commands
- Entry points: `index.html` → `src/main.tsx` → `src/App.tsx`
- Data & assets: `src/data/resume.ts`, `public/placeholders/*.svg`, `public/favicon.svg`
- Design tokens: `src/index.css`
- Dev server: `npm run dev` | Type check: `npx tsc -p tsconfig.app.json --noEmit` | Build: `npm run build` | Preview: `npm run preview`
