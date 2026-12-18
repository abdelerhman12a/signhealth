# SignHealth — Egyptian Sign Language (ESL) Emergency Communication Aid

> **Honest status:** working offline-first prototype. The clinical content pack is
> `0.1.0-prototype` with every phrase `PENDING_DEAF_VALIDATION`. There are **no recorded
> signer clips yet, no AI avatar, and no sign recognition** — clip slots render interactive
> SVG motion-cue storyboards (Play/Replay, Slow 0.75x, synced nurse translation) while
> remaining explicitly badged `PENDING_DEAF_VALIDATION`. Nothing here is clinically validated or ready for patient use until
> the deaf-validation protocol in `docs/ESL_VALIDATION_PROTOCOL.md` is completed.
> **Communication aid only — never replaces a qualified human interpreter for surgical
> or legal consent.**

## Live Demo (GitHub Pages)

- **Default (`Shape A` Hospital Tablet):** https://abdelerhman12a.github.io/signhealth/
- **ER Kiosk Focus Mode:** https://abdelerhman12a.github.io/signhealth/?kiosk=1
- **Patient Phone QR Handoff (`Shape B`):** https://abdelerhman12a.github.io/signhealth/?hospital=cairo-er&locale=esl

## The insight

The **versioned ESL clinical content pack is the product**. Shape A (hospital tablet)
and Shape B (patient's phone PWA) are two thin clients sharing that exact pack
(`pack/manifest.json`, 25 phrases). Pure static HTML/CSS/vanilla JS + Service Worker +
IndexedDB: zero backend, zero frameworks, zero build step, zero CDN requests.

## Problem & evidence

- ARIJ's *Falling on Deaf Ears* reporting is cited in the dossier for the figure of
  **more than 3 million deaf Egyptians** and for the context of Egypt's **2018 disability
  law**. (Figure as cited by ARIJ; not independently re-measured by this project.)
- In an ER, a deaf patient who signs ESL and reads little Arabic faces triage questions
  designed for hearing, literate patients, usually with no interpreter present.

## The 4 actors in the ER & the Triage Paradox

Actors: (1) deaf patient, (2) triage nurse, (3) doctor, (4) human ESL interpreter
(usually absent). **Triage Paradox:** the fastest, most structured part of emergency
care (triage) is exactly where communication is least structured for a signing patient —
so severity, allergies, and red flags are the facts most likely to be lost first.

## Prior art named in the dossier (verification status per row)

| Prior art | What it is | Gap SignHealth targets |
|---|---|---|
| Human VRI (video remote interpreting) | Live remote human interpreter | Availability/cost at 3 a.m. in a private ER — UNVERIFIED locally |
| Sign-Speak | Sign-language technology venture | Not an offline ESL ER pack — details UNVERIFIED |
| ETRI | Korean research institute sign work | Not ESL, not ER-deployed in Egypt |
| UAE MoHAP | UAE health-ministry accessibility work | Gulf, not Egyptian ESL |
| Nasmaakum | Arabic accessibility initiative | Scope vs. ER triage UNVERIFIED |
| ChatSign (Dec 2026) | Recent entrant per dossier | Claims UNVERIFIED |
| WASEL | Accessibility initiative per dossier | Scope UNVERIFIED |
| Sohag | Local Egyptian effort per dossier | Scope UNVERIFIED |

No statistics, prices, or capabilities are asserted for the above beyond the dossier's
labels; anything not verified is marked UNVERIFIED.

## The surviving gap

An **offline, zero-PII, deaf-validated ESL phrase pack for ER triage**, usable on a
cheap tablet with no hospital IT integration on day 1, with a human interpreter always
one tap away and a laminated paper fallback when the browser cache is evicted.

## Unit economics (all ESTIMATE)

| | Egypt private ER (ESTIMATE) | Gulf (ESTIMATE) |
|---|---|---|
| Price | $200/mo | $1,500/mo |
| Gross margin | 51.5% | 72.7% |

All figures ESTIMATE, from the dossier; no contracts exist.

## Honest verdict

Grant-backed pilot first (fund the deaf-validation pack), then either a Gulf /
accreditation add-on or a corpus partnership. Do not sell clinical claims before the
pack is certified by native deaf signers.

## Shapes A vs B

| | Shape A — Hospital Tablet | Shape B — Patient Phone PWA |
|---|---|---|
| User | Triage nurse + patient together | Patient alone |
| Flow | 6 steps: consent → language → body map → 8 questions → bilingual summary → discharge | QR handoff → 4-tap profile → The Telling (5 states) + The Dealing (8 cards) |
| Storage | In-memory codes only, 15-min idle auto-wipe + Wipe button | IndexedDB profile on-device only, export/import code |
| PII | Zero — codes only | Zero — nothing leaves the device |
| Adaptation | Large tap targets, bilingual summary | 8 condition modes (severe pain, one-handed, vision, low literacy, hard of hearing, child, distressed, prefers human) |

## Ranked failure modes (1–7)

1. Pack never gets deaf-validated → product is a demo, not a clinical aid.
2. Hospitals treat it as interpreter replacement → legal/ethical harm; mitigated by
   permanent disclaimer + 1-tap interpreter, never fully eliminable.
3. Browser cache eviction / dead tablet → laminated print backup is the fallback.
4. ESL regional variation (Cairo pack used elsewhere) → region field + re-validation.
5. Nurse workflow rejection (extra screen at triage) → measured in the test kit.
6. Low-literacy patients still excluded by text cards → pictogram + clip beside text.
7. No payer in Egypt at ESTIMATE prices → grant/Gulf path in the verdict above.

## Run locally / offline

```bash
cd signhealth
python3 -m http.server 8080
# open http://localhost:8080  (Shape A)
# open http://localhost:8080/?hospital=cairo-er&locale=esl  (Shape B QR simulation)
```

Wait for the green **OFFLINE READY** badge, then DevTools → Network → Offline and reload:
the app shell, pack, and pictograms are precached by `sw.js`. Deploy = copy this folder
to any static host (60 seconds, no build).

## Repo map

`index.html` launcher · `DESIGN.md` design system · `manifest.json` PWA · `sw.js` precache · `css/` tokens/tablet/phone ·
`js/` store, pack loader (kinetic storyboard), body map, Shape A, Shape B, offline badge ·
`pack/manifest.json` 25 phrases · `assets/pictograms.js` inline SVG ·
`print_backup.html` laminated sheet · `docs/` one-pager, validation protocol, test kit.
