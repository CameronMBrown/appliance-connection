# 06 — Pre-flight (before the site goes on a host)

Branch `pre-flight-checks`. One command checks a build: `npm run preflight` (builds, then runs
`web/scripts/preflight.mjs`; exit 1 = do not deploy). Unit tests: `npm test`.

## What the check proves

No local host (`localhost`, `127.0.0.1`, `*.local`, `*.test`, ports) in any built HTML/JS/CSS/XML. Per page: title,
unique meta description, canonical on the real origin, exactly one `<h1>`, OG tags, valid JSON-LD, no `<img>` without
`alt`, no broken internal link/image/srcset, no `http://` references, no unfinished copy ("placeholder", "TODO",
"to follow"). Whole site: `sitemap.xml` lists every page, `robots.txt` is open and points at it, `404.html` exists,
the contact form has an `https` endpoint. `--allow-local` turns the localhost error into a warning so you can run
the rest against a local build.

## URLs: nothing in the build knows about Local

| Thing | How it is decided |
|---|---|
| Public origin (canonical, sitemap, og:url) | `SITE_URL`, default `https://theapplianceconnection.ca` (`web/astro.config.mjs`) |
| Media (`/wp-content/…`) | Every stored media URL is rewritten at build to `PUBLIC_MEDIA_URL`, default the origin of `WPGRAPHQL_URL` (`web/src/lib/urls.ts`). A database copied from Local can't leak `localhost`. |
| Contact form target | `PUBLIC_FORM_ENDPOINT`, default `{WP origin}/wp-json/ac/v1/quote` |
| WP → Astro redirect + CORS | `AC_FRONTEND_URL` in `wp-config.php`. Unset: localhost only on a `local` environment, the production site anywhere else (`ac-core/headless.php`) |
| Fixtures + seed JSON | store media **relative** (`/wp-content/uploads/…`), so they work in the WP editor and carry no host |

Production env (host dashboard, never committed): `WPGRAPHQL_URL=https://cms.…/graphql` (or wherever WP lives).
Everything else derives from it. Staging: also `SITE_URL=<staging url>` and `PUBLIC_NOINDEX=1`.

## Contact form

`Contact` block → island `web/src/components/islands/QuoteForm.tsx` → `POST /wp-json/ac/v1/quote`
(`cms/mu-plugins/ac-core/leads.php`).

- Stores every valid lead first (private `ac_lead` CPT, WP admin → Leads, never on GraphQL), then emails it. Mail failure
  never loses a lead; the lead's "Email status" says what happened. The visitor sees success once it is stored.
- **Recipient** (`wp-config.php`): `AC_LEAD_EMAIL`, else the WP admin email. One inbox: no region routing is needed
  (the old site emailed Craig directly, plus a text message; the new site emails only). The code still accepts
  `AC_LEAD_EMAIL_DURHAM` / `AC_LEAD_EMAIL_PETERBOROUGH` and a `?region=` hint if that ever changes.
- **Blind copy** (optional): `AC_LEAD_BCC` gets a hidden copy of every lead email. Set it in the host's `wp-config.php`.
- Spam: honeypot field, minimum fill time (2s), 5 per IP per 10 min, length caps. No CAPTCHA. If spam gets through,
  add Cloudflare Turnstile.
- Failure keeps what the visitor typed and shows both phone numbers. CORS allows only `AC_FRONTEND_URL`.
- It is a **fork** of the design-system `QuoteForm` (which shows "Message sent" before anything is sent). If the Claude
  Design form changes visually, port it by hand.

## Not done yet (needs a decision or the host)

Launch blockers:
1. **Reseed WordPress** so it picks up the unique meta descriptions, privacy policy and relative media URLs:
   `npm run seed:export` (done) then `wp eval-file cms/scripts/seed/seed.php`.
2. **Mail delivery.** `wp_mail()` on shared hosting lands in spam or nowhere. Use an SMTP/transactional plugin
   (SPF + DKIM on the domain), set `AC_LEAD_EMAIL`, and submit a real test on the host. Until the professional
   email exists this is Craig's personal address. The old site also texted him; the text alert is tabled for now.
3. **Rebuild webhook** (WP publish → host build hook). Until it exists, edits in WP do not reach the site.

Done: no Legal page (a brochure/lead site doesn't need terms of use; the privacy policy is the one that matters); privacy policy (`/privacy/`, written against how the site really behaves); 301s from the old URLs
(`web/public/.htaccess`, list in `docs/old-site-urls.txt`, checked by the preflight). **When Google Analytics goes in,**
check the policy's "Website analytics" section still describes it (it says "may use" today) and keep Google's
advertising features and Signals off. Old image URLs (`/wp-content/uploads/2019/…`) stop resolving once the old site
is replaced; harmless except for image search.

Before/at launch: 1200×630 social share image (the og:image is the 520×490 truck logo today); `www` → apex redirect and HTTPS/HSTS on the host;
`WP_ENVIRONMENT_TYPE=production`; WP admin 2FA; `wp search-replace http://localhost:10018 https://<cms host>` on the
imported database (editor previews); `Accept-Ranges` + long cache on `wp-content/uploads` (hero video); run
Lighthouse on the live URL; set `<title>` of long region titles (66–67 chars) if search results truncate them.

## Go-live on Plesk (started 2027-01-02)

- [ ] **SSL for `cms.`:** install the Let's Encrypt certificate (domain name only, HTTP validation) once
  `primarydns.nexicom.net` resolves the subdomain. Until then, don't retry: failures are rate-limited.
- [ ] **SSL on the main domain:** Plesk says "Security can be improved". Check it, and turn on the HTTPS redirect.
- [ ] **Lead BCC:** once the form is proven, comment out `AC_LEAD_BCC` in the `cms` `wp-config.php`.
- **Document root is locked** at `httpdocs`. Switch over by moving the old files (hidden ones too) out to
  `old-site/`, moving `site/` contents in, then setting `SITE_DIR: httpdocs` in `.github/workflows/deploy.yml`.
  Roll back by swapping the files back.
- **One database for both sites.** The plan allows no new database, so the new WordPress shares the old
  site's database under its own table prefix. Never drop that database, and never "Remove" either install in WP Toolkit.
- **`staging.` serves the live folder.** Don't deploy to it or remove it.

## Post-launch checks

Reminders for Cameron. **Claude: when asked about launch or post-launch checks, read out this list.**

- [ ] **Search Console:** verify the domain and submit `sitemap.xml`. Deliberately left until after launch.
- [ ] **Google Analytics / tags:** install, keep advertising features and Signals off, and re-check the privacy
  policy's "Website analytics" section.
- [ ] **Google Business Profile** (needs the owner's login, or ask Craig to add you as a manager). As seen 2026-12-31:
  - Category is "Appliance repair service", but the site says installation only. Change the category.
  - Only the Peterborough number (705.742.0306) is listed. Decide which number Durham searchers should see.
  - No photos.
  - Check the service areas cover all four regions, the hours are right, and the website link opens the new site.
- [ ] **Old URLs:** spot-check that the 301s work on the live host.
- [ ] **Lighthouse** on the live URL.

Profile link (used in the business schema): https://www.google.com/maps?cid=2076381878502802044

