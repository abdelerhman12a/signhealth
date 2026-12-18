# ESL Validation Protocol — SignHealth Content Pack

The pack is the product; this protocol is how a placeholder pack becomes a clinical one.
**Deaf co-authorship and veto rule:** native deaf ESL signers are co-authors, not
consultants-for-hire; any signer or panel member can veto a phrase, and a vetoed phrase
does not ship. No phrase leaves `PENDING_DEAF_VALIDATION` without completing all steps.

## The 6 steps

1. **Phrase elicitation (50–80 phrases).** ER nurses + deaf consultants jointly list the
   phrases triage, telling, dealing, and discharge actually need. The current 25-phrase
   prototype pack is the seed list, not the final set.
2. **Two independent native ESL signers** record every phrase separately (Cairo-ESL
   first; region recorded per phrase). Disagreements between signers are data, not errors
   to average away — they flag regional/register variation.
3. **Third-signer blind back-translation.** A third native signer, who has not seen the
   Arabic/English source, watches each clip and back-translates. Mismatch with the source
   meaning = phrase returns to step 2. Only then may `back_translation_verified` become
   `true`.
4. **Deaf ER patient panel (3–5 people).** Panel members who have actually been ER
   patients review every clip for comprehension under stress conditions (pain, low
   literacy, one hand, no glasses). Panel veto applies.
5. **Versioned archive.** Every clip, gloss note, signer ID, region, and validation
   decision is archived under a pack version (e.g. `1.0.0-cairo`). Clients pin a pack
   version; updates are explicit, never silent.
6. **Written likeness licence.** Each signer signs a written licence covering where
   their recorded likeness may be used, for how long, and withdrawal terms — before any
   hospital deployment.

## Budget (ESTIMATE)

**$2,000–$4,000 ESTIMATE** for signer/panel compensation, recording, and archiving for
the first certified Cairo-ESL pack. All figures ESTIMATE; no quotes have been obtained.

## Metadata every phrase must carry

`id, category, ar, en, esl_gloss_note, pictogram_id, duration_sec, signer_id, region,
validation_status, back_translation_verified` — exactly the fields already in
`pack/manifest.json`, so certification is a data update, not a rewrite.

## Hard rules

- Zero AI avatars; zero synthetic signing presented as real.
- Zero fake sign recognition claims, in product or pitch.
- A phrase that fails back-translation or panel review stays a placeholder card.
- Regional packs (outside Cairo) require their own steps 2–4; Cairo validation does
  not transfer by assumption.
