# Business info — The Appliance Connection

Single reference for **facts about Craig's business**: what he does, where, with what credentials, on what terms.
Site copy, FAQs and schema must agree with this file. When Craig confirms or changes something, update it
here first, then the content that depends on it (`web/src/fixtures/pages.ts`, FAQ data).

Not here: brand/design decisions (`CLAUDE.md`, `docs/01-design-system.md`) or client-confidential items
(`private/docs/00-project-brief.full.md`).

## Confidence tags

| Tag | Meaning |
|---|---|
| ✅ Craig | Craig confirmed or typed it himself (reply dated 2026-11-27 unless noted) |
| 🟦 Silent | In the 2026-11-08 questionnaire and Craig left it unchanged. Treated as approved per the rule stated in that email ("anything you do not change, we will treat as approved"). Lower confidence than ✅ Craig, especially for factual 🟡 assumptions. |
| 📄 Old site | From theapplianceconnection.ca as fetched 2026-11-08. Not re-confirmed since. Old site has proven stale in at least one place (repairs). |
| ❓ Open | Unanswered or ambiguous. Do not publish as fact. |
| ⚠️ Conflict | Two sources disagree. Resolve before publishing either. |

## Who

- **Business:** The Appliance Connection. Owner: Craig Holmes. Harley is the other real AC person on the
  site (Craig & Harley illustrations); role not documented. Only real AC people are ever shown.
- **Experience:** over 30 years. ✅ Craig (H1)
- **Positioning line (approved):** "We are your one-stop shop for appliance installation and essential home
  services. We have over 30 years of experience, and no job is too big or too small." ✅ Craig
- **Core trades:** appliance installation, gas piping/fitting, plumbing, kitchen/laundry/bathroom renovation.

## Where (service areas and phones)

| Region | Phone | Status |
|---|---|---|
| Durham Region | 905.259.6545 | ✅ Craig (H2) |
| Peterborough | 705.742.0306 | ✅ Craig (H2) |
| Kawartha Lakes | Peterborough line (705.742.0306) | 🟦 Silent (KL1). Phone routing is our assumption. |
| Northumberland | Durham line (905.259.6545) | 🟦 Silent (N1). Phone routing is our assumption. |

- Four service regions: Durham Region, Peterborough, Kawartha Lakes, Northumberland. ✅ Craig (H2 approved)
- Peterborough townships covered: Lakefield, Bridgenorth, Ennismore, Selwyn, Douro. 🟦 Silent (PB1)
- Town lists per region live in `web/src/fixtures/pages.ts` (region content). Craig has not reviewed them
  individually. ❓
- Travel charge: ❓ (RC3 unanswered; the site currently shows a placeholder answer)

## Credentials and trust

- **Licensed plumbers and G2 gas technicians.** ✅ Craig (H5). G2 is the Ontario gas technician class.
- **Factory training: Jenn Air and Thermador.** ✅ Craig (H5)
- **Sub-Zero factory training:** old site and approved A1 answer say yes, but Craig's own credential list
  omits it. ⚠️ Conflict, ask.
- **Insured.** ✅ Craig ("fully registered and insured", G1; "fully licensed and insured" on old site)
- **Gas wording:** Craig prefers **"registered"** over "licensed" for the gas business ("fully registered and
  insured"). Check exact TSSA terminology before using "licensed" about gas contractor status.
  **Decision (Cameron, 2026-12-31):** keep "licensed gas fitting" where it describes the work or the technicians
  (old site wording; H5). TSSA's own terms are *certified* technicians and *registered* contractors, so use
  "registered" for any claim about the business's TSSA status.
- **"Certified plumber":** 🟦 Silent (P1), and consistent with "licensed plumbers" in H5. Licence number: ❓
- **TSSA registration number, insurance details, Google reviews:** ❓ still open (see private brief).

## Warranty

- **1 year, parts and labour.** ✅ Craig (H6; typed "1 tear", read as 1 year). Scope (installation work
  only? what is excluded?) ❓
- **Jenn Air extra 1-year warranty when Craig installs:** 📄 Old site. Craig's approved A5 answer dropped this
  sentence. ⚠️ Deliberate or oversight, ask.
- "A proper install protects you" (manufacturer warranty). ✅ Craig (A5)

## What he does

### Appliance installation
- All makes and models, gas and electric, freestanding and built-in. ✅ Craig (A1)
- Custom-panel appliances. ✅ Craig (A2)
- Cooktops, wall ovens, dishwashers, over-the-range microwaves, ranges, laundry; plus venting (range hoods,
  microwaves vented outdoors). ✅ Craig (A3)
- Removes and disposes of the old appliance at no additional cost. ✅ Craig (A4)
- Installs appliances bought from any retailer, including online. ✅ Craig (H4)
- Typical duration: about 1 hour per appliance on average. ✅ Craig (A7). Must the customer be home? ❓
- Damaged on arrival: Craig inspects each piece for damage before arriving; if damaged, works with the
  retailer to get it remedied. ✅ Craig (A8). Fit problems (cutouts, clearances): ❓
- **Repairs: installation only.** Craig wrote "We do not do repairs. We focus on proper installation." (A6,
  overwriting the draft). **Decision (Cameron, 2026-12-06): read as installation only, no repairs or service.**
  The old site's "We also service and repair all makes of gas appliances" is dropped. The follow-up email states
  this reading so Craig can correct it. Published copy says "repair" only; do not use "service" until he confirms.
  Status: 🟦 pending his reply to the email.

### Gas piping
- Above- and below-grade gas lines for stove, dryer, BBQ, pool heater, garage heater, or any other appliance.
  ✅ Craig (G2)
- Electric to gas conversion for range or dryer: provides the gas line rough-in. ✅ Craig (G3)
- Cost depends on distance from the meter, above/below ground, access through finished walls/floors, number of
  appliances. Craig adds: **usually gives an estimate over the phone** after a few simple questions. ✅ Craig (G5)
- Permits: Craig answered **"No permits are required. Please remove this question."** ✅ Craig (G4, question
  removed). Ambiguous (legal requirement vs. customer burden). Do not publish any "no permit needed" claim
  without checking Ontario/TSSA requirements. ⚠️
- "I smell gas" safety answer: 🟦 Silent (G6). The draft's "Then call us for repairs" is removed (installation
  only). Generic safety advice that Craig has not reviewed.

### Kitchens
- Full kitchen general contracting: flooring, tile, paint, appliance installation. 🟦 Silent (K3)
- Coordinates with designers and contractors, scheduling. 🟦 Silent (K2)
- Ventilation: range hood or microwave vented outdoors. 🟦 Silent (K4)
- Ideal call timing during a renovation (K1), 240V range/oven wiring (K5), what he does not do: ❓

### Laundry rooms
- Relocates laundry to a spare bedroom or closet. 🟦 Silent (L1). Stacked washer/dryer in a closet. 🟦 Silent (L2)
- Installs new dryer venting or cleans existing. 🟦 Silent (L3)
- Upstairs drainage and leak protection (L4): ❓

### Plumbing fixtures
- All plumbing fixtures and faucets (P2), water softening and filtration (P3), full bathroom renovations (P4).
  🟦 Silent
- Plumbing rough-ins and fixture installation (P1). 🟦 Silent. The old draft also said "repairs"; dropped on the
  installation-only reading. Restore it only if Craig says he does plumbing repairs.
- Sink disconnect/reconnect for a new countertop (P5): ❓

### Heaters
- Garage and shop heaters, pool heaters, gas and electric water heaters, gas BBQ and fire pit lines.
  🟦 Silent (HT1)
- Gas vs electric garage heater and sizing (HT2), tankless/rental replacement (HT3), pool heater booking
  lead time (HT4), old heater removal (HT5): all ❓

## How he works

- **Process:** call or send the form, reply within 24 hours, free quote, book a date, install, take away old
  appliance. ✅ Craig (H7)
- **Response time:** within 24 hours. ✅ Craig (C2, H7). "Usually book within the week" 🟦 Silent (RC2)
- **Pricing:** quotes are free; aims to give a **fair price before the work starts**. ✅ Craig (H8). Note the
  new-site fixtures currently say "flat-rate" and "flat rates", which Craig never said. See conflicts.
- **What to include in a quote request:** address, appliance make/model, work needed, photos. 🟦 Silent (C1)
- Phone vs site-visit quoting (C3), evening/weekend/same-day (C4), payment methods and deposit (C5),
  business hours: ❓. The Contact page hours are placeholders.

## Retail partners

- **Paddy's Market** (Durham Region): selling partner. ✅ Craig (H3)
- **Peterborough Appliances** (Peterborough): selling partner. ✅ Craig (H3)
- Craig will pick up from partners, deliver and install. ✅ Craig (H3)
- Northumberland pairs with Paddy's Market, Kawartha Lakes with Peterborough Appliances. 🟦 Silent (RC4, our
  assumption)
- Light "trusted by" treatment only. The site is homeowner-first (decision 1).

## Open conflicts and gaps (as of 2026-12-06)

1. **Repairs.** Resolved by decision to installation only (see above); old-site claim dropped. Craig may still
   correct it via the follow-up email.
2. **Sub-Zero training.** Approved A1 answer vs. Craig's own credential list.
3. **Jenn Air extra warranty.** On old site; dropped from Craig's approved A5.
4. **Warranty scope** behind "1 year parts and labour".
5. **Permits.** "No permits required" is ambiguous and touches a regulated trade.
6. **"Flat-rate" wording** in fixtures (`web/src/fixtures/pages.ts`: region media-text and Contact FAQ) vs.
   Craig's "fair price" and phone estimates.
7. **Visible placeholder text** in fixtures: region FAQ "travel" answer, Contact FAQ "old appliance" answer
   (now answerable from A4), Contact hours.
8. **Unanswered questions (16):** K1, K5, L4, P5, HT2, HT3, HT4, HT5, RC3, D1, D2, PB2, KL2, C3, C4, C5.
   Plus the half-answers: A7 (customer at home?) and A8 (fit problems).

## Source log

| Date | Source |
|---|---|
| 2026-11-08 | Old site fetched (theapplianceconnection.ca) for draft answers. See `docs/05a-faq-research.md`. |
| 2026-11-08 | FAQ questionnaire sent to Craig (`docs/05-faq-question-bank.md`). |
| 2026-11-27 | Craig's inline reply. Answers typed under each question; "OK" appended on approvals. Engagement stops after G5; everything from K1 onward untouched. |
| 2026-12-06 | Follow-up email drafted in Gmail (not yet sent): Sub-Zero, Jenn Air bonus, warranty scope, TSSA filing, customer-at-home, 240V wiring, heater details, travel/hours/payment, KL and Northumberland phone routing. FAQ plan: `docs/faq-plan.md`. |
| 2026-12-06 | FAQ system built and seeded (WP `ac_faq` CPT, 54 published + 23 draft). Published answers use only facts in this file. |
