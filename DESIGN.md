# SignHealth — DESIGN.md

## Product Identity
**Bilingual Clinical Wayfinding & Triage Communication Aid.** Offline-first emergency department communication tool for Egyptian Sign Language (ESL) users across two surfaces:
- **Shape A (Hospital Tablet):** 6-step clinical triage workflow with anatomical SVG body map, pain faces, bilingual Arabic RTL / English LTR nurse summary, ESI-style acuity banner, GAHAR audit stamp, and 15-minute auto-wipe.
- **Shape B (Patient Phone PWA):** 4-tap setup saved to IndexedDB, 8 adaptive accessibility modes (`severe_pain`, `one_handed`, `vision`, `low_literacy`, `hard_hearing`, `child`, `distressed`, `prefers_human`), and 1-metre readable Arabic cards.

Designed like hospital wayfinding signage: high contrast, glare-resistant, calm under pressure, zero decorative marketing fluff, and zero external dependencies.

## Color Tokens
- **Ground:** `#f4f7f6` (flat clinical neutral; no decorative radial orbs)
- **Card surface:** `#ffffff`
- **Hairline borders:** `#cbd9dd` (`--border`), `#8fb3bd` (`--border-strong`)
- **Clinical ink:** `#0f2a33` (`--ink`), `#385560` (`--ink-soft`), `#55707b` (`--muted`), `#073b4c` (`--navy`)
- **Primary action accent:** `#0a5c66` (`--teal-dark`, solid fill with `#ffffff` ink), soft tint `#e6f3f4` (`--teal-soft`)
- **Emergency / Human Interpreter accent:** `#b03316` (`--coral-dark`, solid fill with `#ffffff` ink on the global Human Interpreter CTA), soft tint `#fdeee9` (`--coral-soft`)
- **Validation / Pending warning:** `#b7791f` (`--amber`), `#fffaf0` (`--amber-soft`)
- **Ready / Standard acuity:** `#137547` (`--green`), `#e3f4e8` (`--mint`)

## Typography & Accessibility
- **System font stack only:** `"Segoe UI", system-ui, -apple-system, Tahoma, Arial, sans-serif` (guaranteed offline, zero external webfonts).
- **Tabular numerals:** `font-variant-numeric: tabular-nums` on timers, pain scale numbers, step counters, and GAHAR audit timestamps.
- **Tap & Focus:** `60px` minimum tap target (`--tap`), `4px solid #ffd166` focus outline (`:focus-visible`), full `prefers-reduced-motion` support.

## Elevation & Radius Dose Caps
- **Solid sticky topbar:** `#ffffff` with `1.5px solid var(--border)` (no `backdrop-filter: blur`).
- **Zero drop shadows** on routine panels, mode cards, clip cards, honesty notice, or brand mark.
- **Overlay-only elevation:** `--shadow-overlay: 0 14px 36px rgba(7, 59, 76, 0.22)` reserved exclusively for `.sh-modal` and `.sh-toast`.
- **Disciplined radius scale:**
  - `12px` (`--radius`): panels, mode cards, modal dialog
  - `8px` (`--radius-sm`): buttons, inputs, acuity banners, clip stage, condition mode chips
  - `6px` (`--radius-tag`): clinical status tags, GAHAR metadata tags, idle timer tag, honesty points (replacing `999px` pill soup; pediatric `.mode-child` retains `22px` rounded buttons as an intentional accessibility mode)
