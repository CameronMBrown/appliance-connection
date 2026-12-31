# FAQ plan: every question, answer and page

Working plan for the FAQ system. Companion to `docs/businessinfo.md` (the facts) and
`docs/05-faq-question-bank.md` (the questionnaire Craig answered; IDs below match it).
Drafted and implemented 2026-12-06. The live data is the **FAQs** post type in WordPress (backed up in
`cms/scripts/seed/faqs.json`); see "How it is built" at the bottom. Where an entry below and the JSON differ in
tags or priority, **the JSON wins** (the per-entry tag hints below were tightened when the page results were checked).
In WP: `approved` / `silent` / `derived` are **published**, `pending` are **drafts** (23, each with an internal note),
`retired` (G4) was not created.

**Operating assumption (Cameron, 2026-12-06):** The Appliance Connection does **installation only**. It does not
repair or service appliances. Craig's reply ("We do not do repairs. We focus on proper installation.") is read that
way, and the follow-up email tells him so for correction. Published copy says "repair" only; "service" is not used
until he confirms.

## Rules every FAQ follows

1. **Facts come from `businessinfo.md` only.** No invented numbers, prices, turnaround times or credentials.
2. **When sources conflict, publish the narrower claim.** Sub-Zero training and the Jenn Air extra warranty are left
   out until Craig answers.
3. **Question = how a customer would type or ask it.** Service noun first, location when natural ("gas line for a BBQ",
   "appliances in Oshawa"). Directional only; no search-volume data yet (Ahrefs/Similarweb not authenticated).
4. **Answer starts with the direct answer** ("Yes." / "No." / a number) in a complete sentence that still makes sense
   when quoted alone by an LLM or snippet. Plain text only (it feeds FAQPage JSON-LD), roughly 20 to 60 words.
5. **Region answers name the region** so they stand on their own when quoted.
6. **No dollar figures.** Say how pricing works and what moves it.
7. **One FAQ appears once per page.** If a region-specific variant exists, it replaces the generic one on that page.
8. **First item opens by default** (`defaultOpen={[0]}` in `Faq.astro`), so put the highest-intent question first.
9. **Page cap: 8.** Minimum 4 approved. Extras sit on a bench the owner can promote.

## Status vocabulary

| Status | Meaning | Publishes? |
|---|---|---|
| `approved` | Craig typed it or replied "OK" | yes |
| `silent` | In the questionnaire, Craig left it unchanged. Approved by the rule in the email | yes |
| `derived` | Split or reworded from approved facts, no new claims | yes |
| `pending` | Needs Craig. Answer is a placeholder or missing | **no** |
| `retired` | Craig asked to remove it | no |

(Candidate for the schema later: collapse to `approved` / `pending` / `retired` plus a `source` field.)

---

## Home and trust (global)

**H1** `approved` · pages: home
- Q: Who is The Appliance Connection, and how long have you been installing appliances?
- A: The Appliance Connection is a one-stop shop for appliance installation and essential home services in Durham
  Region, Peterborough, Kawartha Lakes and Northumberland. We have over 30 years of experience, and no job is too big
  or too small.

**H2** `approved` (routing sentence is `silent`, in follow-up email) · pages: home, contact
- Q: Which areas do you serve, and what number do I call?
- A: We serve Durham Region, Peterborough, Kawartha Lakes and Northumberland. Call 905.259.6545 for Durham Region or
  705.742.0306 for Peterborough. Kawartha Lakes calls go to our Peterborough line and Northumberland calls to our
  Durham line.

**H3** `approved` · pages: home, contact · bench: appliance-installation
- Q: Do you sell appliances, or just install them?
- A: We install. Our selling partners are Paddy's Market in Durham Region and Peterborough Appliances in
  Peterborough. We can pick up your new appliances from them, deliver and install.
- Note: regions use RC4 instead (rule 7).

**H4** `approved` · tags: appliance-installation · pages: appliance-installation, home, contact
- Q: Can you install an appliance I bought online or from another store?
- A: Yes. We install appliances bought from any retailer. Include the make and model in your quote request if you
  have it.

**H5** `approved` · scope: global (every service page, every region page, home) · pages: see matrix
- Q: Are you licensed and insured, and what credentials do you hold?
- A: Yes. We are fully licensed and insured. Our team includes licensed plumbers and G2 gas technicians, with
  factory training from Jenn Air and Thermador.
- Note: Sub-Zero omitted (conflict, email Q1). Add TSSA registration number when Craig supplies it.

**H6** `approved` (typo "1 tear" read as 1 year; scope in email Q3) · scope: global
- Q: Do you warranty your installation work?
- A: Yes. We warranty all of our work, with 1 year on parts and labour.

**H7** `approved` · pages: home, contact, appliance-installation (bench)
- Q: What happens from first call to finished installation?
- A: You call or send the form. We reply within 24 hours, give you a free quote, book a date that suits you, and do
  the installation. We also take away your old appliance.

**H8** `approved` · pages: home, contact · bench: appliance-installation
- Q: How much does appliance installation cost, and is the quote free?
- A: Quotes are free, and we aim to give you a fair price before the work starts. Tell us what you need installed
  and we will quote it.
- Note: replaces the "flat-rate" wording on the current Contact FAQ, which Craig never said.

## Appliance installation

**A1** `approved` (narrowed) · tags: appliance-installation
- Q: Which brands and types of appliances do you install?
- A: We install all makes and models, gas and electric, freestanding and built-in. We are factory trained Jenn Air
  and Thermador installers.
- Note: "Sub-Zero" removed until Craig confirms (email Q1).

**A2** `approved` · tags: appliance-installation, kitchens
- Q: Can you install custom-panel (panel-ready) appliances?
- A: Yes. We install custom-panel, also called panel-ready, appliances, and we install your custom panels too.

**A3** `approved` · tags: appliance-installation, kitchens, laundry-rooms
- Q: Which built-in appliances do you install?
- A: We install cooktops, wall ovens, dishwashers and over-the-range microwaves, plus ranges and laundry. We also
  complete the venting, including range hoods and microwaves vented outdoors.

**A4** `approved` · tags: appliance-installation, kitchens, laundry-rooms, contact
- Q: Will you remove and dispose of my old appliance?
- A: Yes. We remove and dispose of your old appliance at no additional cost.
- Note: answers the visible placeholder currently on the Contact FAQ.

**A5** `approved` · tags: appliance-installation (bench)
- Q: Does hiring a professional installer affect my manufacturer warranty?
- A: A proper installation protects you. Our own installation work is also covered by a 1-year parts and labour
  warranty.
- Note: Jenn Air extra-year sentence withheld (email Q2).

**A6** `approved` · tags: appliance-installation, contact (bench)
- Q: Do you repair appliances, or only install them?
- A: No. We do not do repairs. We focus on proper installation.
- Note: replaces the old-site "service and repair gas appliances" claim. Useful for lead qualification and for
  queries from people who want a repair tech.

**A7** `approved` (partial) · tags: appliance-installation
- Q: How long does it take to install an appliance?
- A: We need about 1 hour per appliance on average.
- Note: "do I need to be home?" is pending (email Q5). Add it when answered.

**A8** `approved` (damage only) · tags: appliance-installation
- Q: What happens if my new appliance arrives damaged?
- A: We inspect each piece for damage before we arrive. If there is damage, we work with our retailers to get it
  remedied for you.
- Note: fit problems (cutouts, clearances) unanswered; do not claim anything about them.

## Gas piping

**G1** `approved` · tags: gas-piping, heaters (bench)
- Q: Do I need a licensed gas fitter to install a gas appliance or gas line?
- A: Yes. Gas work should be done by a licensed professional. Our team includes G2 gas technicians, and we are
  fully registered and insured.

**G2** `approved` · tags: gas-piping, heaters, laundry-rooms (bench)
- Q: What gas lines can you install?
- A: We run above- and below-grade gas lines for your gas stove, dryer, BBQ, pool heater, garage heater, or any
  other appliance.

**G3** `approved` · tags: gas-piping, laundry-rooms, kitchens (bench)
- Q: Can you convert an electric range or dryer to gas?
- A: Yes. If you are switching from electric to gas, we provide the gas line rough-in.

**G4** `retired`
- Craig: "No permits are required. Please remove this question." Do not publish any permit claim. Email Q4 asks
  whether he files anything with TSSA, for our own accuracy.

**G5** `approved` · tags: gas-piping, heaters
- Q: How much does it cost to run a new gas line?
- A: The cost depends on the distance from the meter, whether the line runs above or below ground, access through
  finished walls or floors, and how many appliances it feeds. We can usually give you an estimate over the phone by
  asking a few simple questions.

**G6** `silent` (edited: removed "call us for repairs") · tags: gas-piping
- Q: What should I do if I smell gas?
- A: Leave the house right away, do not use switches or flames, and call your gas utility's emergency line or 911
  from outside.
- Note: safety advice. Craig did not review it. Worth his glance when he replies.

**X1** `derived` (from HT1 + G2) · tags: gas-piping, heaters
- Q: Can you run a gas line for a BBQ or fire pit?
- A: Yes. We install gas BBQ and fire pit lines, above or below grade.

## Kitchens

**K1** `pending` (not asked yet) · Q: When should I call you during a kitchen renovation? (before cabinets,
  before countertops?)

**K2** `silent` · tags: kitchens
- Q: Can you work with my kitchen designer or contractor?
- A: Yes. We coordinate trades and scheduling to keep your kitchen on track and on budget.

**K3** `silent` · tags: kitchens
- Q: Do you handle full kitchen renovations?
- A: Yes. We do full kitchen general contracting, from flooring and tile to paint and appliance installation.
- Note: Craig did not list what he does not do (cabinetry, electrical). Do not imply he does.

**K4** `silent` · tags: kitchens, appliance-installation
- Q: Can you vent a range hood or microwave to the outdoors?
- A: Yes. We complete your ventilation, whether it is a range hood or a microwave vented outdoors.

**K5** `pending` (email Q5) · Q: Do you do the 240V wiring for a range or wall oven?

## Laundry rooms

**L1** `silent` · tags: laundry-rooms
- Q: Can you move my laundry room to a more convenient spot?
- A: Yes. We can move it somewhere more convenient, such as a spare bedroom or an unused closet, so you are not
  carrying laundry up and down stairs.

**L2** `silent` · tags: laundry-rooms
- Q: Can you stack a washer and dryer in a closet?
- A: Yes. We install stacked washer and dryer units in closets.

**L3** `silent` · tags: laundry-rooms, appliance-installation
- Q: Can you install a new dryer vent or clean my existing one?
- A: Yes. We install new dryer venting or clean your existing vent.

**L4** `pending` (not asked yet) · Q: What does an upstairs laundry need for drainage and leak protection?

## Plumbing fixtures

**P1** `silent` (edited: removed "repairs") · tags: plumbing-fixtures
- Q: What plumbing work can your team do?
- A: We have 30 years of experience in plumbing rough-ins and fixture installation, and our plumbers are licensed.
- Note: old draft said "certified plumber" and "repairs". Craig's own word is "licensed plumbers" (H5). Licence
  number still open.

**P2** `silent` · tags: plumbing-fixtures
- Q: Which plumbing fixtures and faucets do you install?
- A: We install all plumbing fixtures and faucets.

**P3** `silent` · tags: plumbing-fixtures
- Q: Do you install water softeners and water filtration?
- A: Yes. We do water softening and filtration.

**P4** `silent` · tags: plumbing-fixtures
- Q: Do you do full bathroom renovations?
- A: Yes. We do full bathroom renovations.

**P5** `pending` (not asked yet) · Q: Can you disconnect and reconnect my sink for a new countertop?

## Heaters

**HT1** `silent` · tags: heaters, plumbing-fixtures
- Q: What kinds of heaters do you install?
- A: We install garage and shop heaters, pool heaters, and gas and electric water heaters. We also install gas BBQ
  and fire pit lines.

**X2** `derived` (from HT1) · tags: heaters, plumbing-fixtures
- Q: Do you install gas and electric water heaters?
- A: Yes. We install both gas and electric water heaters.

**X3** `derived` (from HT1 + G2) · tags: heaters
- Q: Can you install a garage or shop heater?
- A: Yes. We install garage and shop heaters, including the gas line for gas models.

**X4** `derived` (from HT1 + G2) · tags: heaters
- Q: Do you install pool heaters?
- A: Yes. We install pool heaters, including the gas line.

**HT2** `pending` (email Q6) · gas or electric garage heater, sizing
**HT3** `pending` (email Q6) · tankless vs tank, replacing a rental
**HT4** `pending` (email Q6) · pool heater booking lead time
**HT5** `pending` (email Q6) · old heater removal

## Regions: one template, four variants

Each region page gets its own version of RC1, RC2, RC4 and RC5 (rule 5), plus the global H5 and H6. The text
differs by region so the four pages do not carry identical FAQs (the doorway-page risk in `docs/03`). Town lists come
from the region content in `web/src/fixtures/pages.ts`; Craig has not reviewed them one by one.

**RC1: towns** · `silent`
| Region | Q | A |
|---|---|---|
| Durham | Do you install appliances in Oshawa, Whitby, Ajax and the rest of Durham Region? | Yes. We install appliances across Durham Region, including Oshawa, Whitby, Pickering, Ajax, Bowmanville, Courtice, Port Perry, Uxbridge, Brooklin and Clarington. If you are nearby, call or send the form and we will confirm. |
| Peterborough | Do you install appliances in Peterborough, Lakefield and the surrounding townships? | Yes. We cover Peterborough and the townships around it, including Lakefield, Bridgenorth, Ennismore, Selwyn, Douro, Keene, Millbrook, Norwood, Buckhorn and Apsley. If you are nearby, call or send the form and we will confirm. |
| Kawartha Lakes | Do you install appliances in Lindsay, Bobcaygeon and Fenelon Falls? | Yes. We install appliances across the City of Kawartha Lakes, including Lindsay, Bobcaygeon, Fenelon Falls, Omemee, Woodville, Coboconk, Kirkfield and Little Britain. If you are nearby, call or send the form and we will confirm. |
| Northumberland | Do you install appliances in Cobourg, Port Hope and Brighton? | Yes. We install appliances across Northumberland County, including Cobourg, Port Hope, Brighton, Colborne, Campbellford, Grafton, Warkworth and Hastings. If you are nearby, call or send the form and we will confirm. |

PB1 (townships around Peterborough) is folded into the Peterborough RC1 answer.

**RC2: timing** · `silent` (24 hours is from the old site; "within the week" is an assumption)
- Q (all): How soon can you install an appliance in {Region}?
- A (all): In {Region}, we respond to quote requests within 24 hours and can usually book within the week.
- Note: identical apart from the region name. Replace with real local detail if Craig supplies any.

**RC4: where to buy** · Durham, Peterborough `approved`; Kawartha Lakes, Northumberland `silent` (pairing is ours)
| Region | Q | A |
|---|---|---|
| Durham | Where can I buy an appliance to have installed in Durham Region? | Our selling partner in Durham Region is Paddy's Market. We can pick up your new appliances from them, deliver and install. We also install appliances bought from any retailer. |
| Peterborough | Where can I buy an appliance to have installed in Peterborough? | Our selling partner in Peterborough is Peterborough Appliances. We can pick up your new appliances from them, deliver and install. We also install appliances bought from any retailer. |
| Kawartha Lakes | Where can I buy an appliance to have installed in Kawartha Lakes? | Peterborough Appliances is the local appliance store we work with for Kawartha Lakes. We can pick up your new appliances from them, deliver and install. We also install appliances bought from any retailer. |
| Northumberland | Where can I buy an appliance to have installed in Northumberland? | Paddy's Market is the appliance store we work with for Northumberland. We can pick up your new appliances from them, deliver and install. We also install appliances bought from any retailer. |

**RC5: phone** (replaces KL1 and N1; new for Durham and Peterborough) · Durham, Peterborough `approved`; Kawartha Lakes,
Northumberland `silent` (routing is ours; email asks)
| Region | Q | A |
|---|---|---|
| Durham | What number do I call for appliance installation in Durham Region? | Call 905.259.6545, or send the quote form and we will reply within 24 hours. |
| Peterborough | What number do I call for appliance installation in Peterborough? | Call 705.742.0306, or send the quote form and we will reply within 24 hours. |
| Kawartha Lakes | What number do I call for appliance installation in Kawartha Lakes? | Call our Peterborough line at 705.742.0306, or send the quote form and we will reply within 24 hours. |
| Northumberland | What number do I call for appliance installation in Northumberland? | Call our Durham line at 905.259.6545, or send the quote form and we will reply within 24 hours. |

**RC3: travel charge** `pending` (email Q7) · currently a visible placeholder on all four region pages. Remove until
answered.

**Region-only questions, all `pending` and not yet asked:**
- D1 Durham: new builds, condos and townhouses?
- D2 Durham: older homes in Oshawa, Whitby and Ajax?
- PB2 Peterborough: older and heritage homes?
- KL2 Kawartha Lakes: cottages, seasonal homes and propane appliances?
- Northumberland has no region-only question yet.

## Contact

**C1** `silent` · pages: contact
- Q: What should I include in my quote request?
- A: Include your address, the appliance make and model if you have it, what work you need, and photos if you can.

**C2** `approved` · pages: contact
- Q: What happens after I submit the quote form?
- A: We respond within 24 hours, then give you a free quote and book a date that suits you.

**C3** `pending` (partial: Craig said gas lines can usually be estimated by phone, G5) · do you quote by phone or need
a site visit?
**C4** `pending` (email Q7) · evening, weekend, same-day appointments
**C5** `pending` (email Q7) · payment methods and deposit

---

## Page results (computed from `faqs.json` by `selectFaqs`; the unit tests pin the minimums)

Order = display order (first one opens by default). Home and Contact cap at 6; everything else at 8.
Global FAQs (licensed and insured, warranty) fill any room left after a page's own.

| Page | Shown today | Count |
|---|---|---|
| home | who-is-the-appliance-connection, install-appliance-bought-elsewhere, installation-cost-and-quotes, do-you-sell-appliances, licensed-and-insured, installation-warranty | 6 |
| appliance-installation | brands-and-appliance-types, install-appliance-bought-elsewhere, built-in-appliances-installed, custom-panel-appliances, old-appliance-removal, how-long-does-installation-take, do-you-repair-appliances, appliance-arrives-damaged | 8 |
| gas-piping | licensed-gas-fitter, gas-lines-we-install, convert-electric-to-gas, gas-line-cost, bbq-fire-pit-gas-line, smell-gas, licensed-and-insured, installation-warranty | 8 |
| kitchens | work-with-designer-or-contractor, full-kitchen-renovations, vent-range-hood-or-microwave-outdoors, built-in-appliances-installed, custom-panel-appliances, old-appliance-removal, licensed-and-insured, installation-warranty | 8 |
| laundry-rooms | move-laundry-room, stack-washer-and-dryer, dryer-vent-install-and-cleaning, convert-electric-to-gas, old-appliance-removal, licensed-and-insured, installation-warranty | 7 |
| plumbing-fixtures | plumbing-work, plumbing-fixtures-and-faucets, water-softeners-and-filtration, bathroom-renovations, licensed-and-insured, installation-warranty | 6 |
| heaters | heaters-we-install, water-heaters, garage-and-shop-heaters, pool-heaters, gas-lines-we-install, gas-line-cost, bbq-fire-pit-gas-line, licensed-and-insured | 8 |
| durham / peterborough / kawartha-lakes / northumberland | towns-served-{region}, install-timing-{region}, phone-number-{region}, where-to-buy-{region}, licensed-and-insured, installation-warranty | 6 each |
| contact | what-to-include-in-quote-request, after-you-submit-the-form, installation-cost-and-quotes, do-you-sell-appliances, areas-served-and-phone-numbers, first-call-to-finished-install | 6 |

Every service and region page clears the 4-question minimum on published content. Not tagged for any page but
published (the owner can pin them): `professional-install-and-manufacturer-warranty` (A5, bench on
appliance-installation), `first-call-to-finished-install` and `areas-served-and-phone-numbers` on Home.

### Drafts in WP (23), all waiting on an owner answer and all in the follow-up email

kitchen-renovation-timing (K1), range-wall-oven-240v-wiring (K5), upstairs-laundry-drainage-leak-protection (L4),
disconnect-sink-for-new-countertop (P5), garage-heater-gas-or-electric (HT2), tankless-water-heaters-and-rentals (HT3),
book-pool-heater-lead-time (HT4), old-heater-removal (HT5), do-i-need-to-be-home, appliance-does-not-fit,
jenn-air-extra-warranty, sub-zero-installation, travel-charge-{durham, peterborough, kawartha-lakes, northumberland} (RC3),
new-builds-condos-townhouses-durham (D1), older-homes-durham (D2), older-and-heritage-homes-peterborough (PB2),
cottages-and-propane-kawartha-lakes (KL2), quote-by-phone-or-site-visit (C3), evening-weekend-same-day-appointments (C4),
payment-and-deposit (C5). When Craig answers: write the answer in WP, publish, then export (below).

## Honest weak spots

1. **Thin answers.** P2 to P4, L2, X2 to X4 are one-fact answers. They are accurate but give a search engine or an LLM
   little to quote. Real detail (what is included, brands, limits) needs Craig; derived entries are the stopgap.
2. **Heaters** is carried by one source fact (HT1) plus gas questions. It is the page the pending heater answers
   (email Q6) help most.
3. **Region pages share 3 of 6 answers** (RC2 text, H5, H6). RC1, RC4 and RC5 are genuinely local. D1, D2, PB2, KL2
   would make each region distinct, but they are not in the follow-up email, and Northumberland has no region-only
   question at all.
4. **Everything unanswered is now in the follow-up email** (26 items), including the ones the first round skipped.
5. **Plumbing "repairs" dropped** from P1 on the same install-only logic. If Craig does plumbing repairs, restore it.
6. **No keyword data.** Wording is judgement from `docs/05a-faq-research.md`. Worth a spot-check in Ahrefs once
   connected.
7. **FAQPage schema** will be generated from these same visible items. Google limited FAQ rich results to a few
   site types in 2023, so expect value from machine readability and LLM citation, not SERP accordions.

## How it is built

Same pattern as testimonials (`docs/04-dev-workflow.md` has the commands): `ac_faq` CPT, title = question, body =
answer, WP is the source of truth, `faqs.json` is the committed backup, the seed is create-only.

- **Tags** (what *suggests* a page): **Region** (`ac_region`, existing) and **Pages & services** (`ac_faq_topic`:
  `global`, `home`, `contact`, plus the six service slugs). Meta: **Priority** (lower first, default 100), **Group**
  (variants of one question share a key; a page shows one), **Internal note** (never sent to the site).
- **Selection** is a pure, tested function (`web/src/lib/faqs.ts`): region and topic both match 3, either 2, global 1,
  then priority, then slug; a group shows once; draft/private never; cap per block (default 8).
- **The owner stays in control:** each `ac/faq` block has *Suggested for this page* or *Pick specific ones* (any
  published FAQ onto any page, in any order), plus region / page overrides and a max.
- **Output:** answers are in the server-rendered HTML (native `<details>`, not the design system's React accordion, which
  only renders the open answer), and FAQPage JSON-LD is built from exactly the items on screen.
- **Draft = hidden**, in the page and in the JSON-LD. Public GraphQL only returns published FAQs, so drafts never leave WP.
