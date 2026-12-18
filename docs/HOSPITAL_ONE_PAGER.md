# SignHealth — Hospital One-Pager

**For:** Quality / Patient-Experience directors, Egyptian private hospitals.
**What:** an offline Egyptian Sign Language (ESL) communication aid for deaf ER patients —
a triage tablet flow (Shape A) plus a patient-phone PWA (Shape B), sharing one versioned clinical phrase pack (validation pending — see Honest status).

## Why a hospital would care

- **GAHAR accreditation communication evidence:** a documented, repeatable communication
  pathway for deaf patients at triage, with a bilingual nurse summary per encounter
  (codes only) — evidence of an accessibility process, not an ad-hoc workaround.
- **Zero hospital IT integration on Day 1:** pure static PWA on a cheap Android tablet;
  works fully offline after first load (green OFFLINE READY badge); laminated paper
  backup sheet for cache eviction / dead battery.
- **Zero PII stored:** chief-complaint/region/severity/red-flag/allergy codes only —
  never name, national ID, phone, or date of birth. 15-minute idle auto-wipe + instant
  Wipe button. Patient profile lives only on the patient's own phone.
- **Clinical boundaries, stated on every screen:** communication aid only — never
  replaces a qualified human interpreter for surgical or legal consent. Human
  interpreter request is always one tap away. Red flags (chest + pressure, RLQ + severe
  pain, breathing difficulty) escalate visibly.

## Honest status

Prototype pack `0.1.0-prototype`: 25 ER phrases, all `PENDING_DEAF_VALIDATION`, placeholder
clip cards — **no AI avatar, no fake sign recognition, no recorded clips yet**. Clinical
use is contingent on completing native-deaf-signer validation (2 signers + blind
back-translation + deaf patient panel; see `ESL_VALIDATION_PROTOCOL.md`).

## The ask

A **non-binding letter of intent** at an anchor of **$2,400/year (ESTIMATE)**, contingent
on a certified ESL pack and a successful on-site pilot measured with the validation test
kit (time to usable summary, miscommunication count, voluntary nurse pickup rate).
No payment, no integration, no patient data before certification.

## Pilot shape (ESTIMATE)

One ER, one tablet, laminated backup at triage, 2-week role-play validation first
(`VALIDATION_TEST_KIT.md`), then supervised live pilot with interpreter backup.
Success/kill criteria are written before the pilot starts — including abandoning if
hospitals will not sign LOIs.
