# Changelog

Live at https://arsheri.vercel.app (Vercel deploys every push to `main`).

## 2026-12-30
- Light and dark switch (dark by default, remembers the choice) and project filters: All, Security, Web apps.
- Real result screenshots for Canary, Credential Leak Scanner, and KitchenSense.
- The 3D padlock stops drawing a few seconds after the last movement, the home page scroll is shorter, and result images are smaller.
- Addresses from the old one-page site (such as `/#canary`) now open the right project.
- Clearer wording for the Phishing Risk Analyzer deep scan and Lead Router team work; phone and tablet layout fixes; canonical links.

## 2026-12-29
- Redesign: four pages, a 3D padlock, new project illustrations, and lead routing and lock picking demos. Fonts are now stored with the site.
- Removed the Phishing Risk Analyzer live demo link: its host was returning 429 to visitors. The built-in demo stays.
- New Canary illustration, a real result screenshot for Phishing Risk Analyzer, and the Zerops participation certificate removed.
- Previous version saved as the tag `previous-site-2026-12-18`.

## 2026-12-16
- Resume: the SWE resume is now on the site at `/Akshithreddy-Sheri-Resume.pdf`, linked from the top nav ("Resume") and Contact. Replace that one file to update it. The page CSP skips this file so browsers' PDF viewers can open it; it still gets `nosniff`.

## 2026-12-12
- Phones: long repo links (credential-leak-scanner, phishing-risk-analyzer) were cut off at the card edge; they now wrap under 480 px.
- Stats strip: 255 tests across my own repos (44 + 63 + 121 + 27; was 248).
- HumansRUS: "the current goal" instead of "this semester's goal" (project continues next semester).

## 2026-12-01 (ticket wording)
- Provost IT: "Assisting with and resolving 5–10 TeamDynamix tickets a week" (was "Resolving"), matching the resume.

## 2026-12-01 (later)
- Each personal project now has a measured result from its new reproducible benchmark: Credential Leak Scanner (100% recall, false positives 84% → 0%, 0 on 305K lines), Canary (0 false alarms in 100 benign runs; decoys catch the 1st encrypted file vs 10), Phishing Risk Analyzer (100% of homographs, false positives cut 98% to 0.12%), KitchenSense (1.7× more expiring food used, 21% less waste). Test counts updated (44, 63, 121).

## 2026-12-01
- ADSC × American Airlines project finished: dates Oct 2026 — Dec 2026, live dot removed, bullets in past tense.
- Provost IT Executive Support: bullets now name the actual tools (TeamDynamix, Active Directory, SCCM, Pharos printing, DBAN) and the user-data backup step in deployments. Tools list adds Active Directory, SCCM, TeamDynamix.

## 2026-11-26 (evening)
- **Security headers:** strict Content-Security-Policy and friends via `vercel.json`. To make `script-src 'self'` possible, the five inline scripts moved to `js/` (theme, checks, labs, planner, decoy) and the headshot's inline `onerror` became a listener.
- **Fixed:** the Credential Leak Scanner demo built its findings list with `innerHTML` from text typed into the box; it now uses `textContent`.
- **Fixed:** long decoy file names pushed the "encrypted" tag out of its tile; names now truncate with an ellipsis (full name on hover).
- Added `favicon.svg` (a pass check), `robots.txt`, `sitemap.xml`, canonical URL, Open Graph image, theme color and schema.org Person data.
- Tested in headless Chrome with the CSP enforced: all four checks resolve, every demo runs, no console errors or CSP violations, light and dark.

## 2026-11-26
- **Visual refresh.** Hero Authentication-Results block styled as a terminal window with an ambient glow and gradient headline; new stats strip (5 projects, 248 tests across own repos, 1st place, top 1%) with count-up; numbered section labels; projects as rounded cards with a per-track accent bar (security green, full-stack blue); pill chips and buttons; experience as a timeline (current roles filled); credentials as cards; contact as a call-to-action card. Subtle dot-grid background. Light and dark both checked.
- **Canary:** 61 tests (was 47), "Decoy files" chip, write-up paragraph on decoys and `--on-alert`, and a new decoy-file demo.
- **Phishing Risk Analyzer:** 118 tests (was 101), "Attachment analysis" chip, write-up paragraph on display-name impersonation and risky attachments; the email demo gains `fake_display_name` and `double_extension` toggles and shows the attachment.
- **KitchenSense:** 26 tests (was 19), write-up paragraph on per-food shelf life and the by-aisle shopping list, `node:test` chip.
- Fixed: the selected project filter was white-on-white in dark mode.
- Fixed: Ctrl/Cmd+K now opens quick jump (the README already said it did).
- Admitted to the Cybersecurity minor: replaced "hoping to add" wording in the intro, meta descriptions, summary card and Education list with "Cybersecurity minor (in progress)".

## 2026-11-25
- **Lead Router (new, first in Selected work):** 1st place, Texas A&M × Salesforce Challenge. Lead scoring/routing (50,000 leads in 0.64 s), React manager dashboard, Claude (Haiku) Ask box with rule-based fallback, 496 tests. Team repo is private, so the card shows "team repo · private" instead of a link.
- Award added to Certifications & honors; project counts updated from four to five (summary card and Selected work label).
- README project table: Lead Router row.
- Technical skills: Security now leads with the project techniques (SPF/DKIM/DMARC, secret scanning, file integrity monitoring, SHA-256/HMAC, Shannon entropy), then cryptography, web exploitation, binary analysis, network forensics and reverse engineering (kept: Akshith has used them a good amount). Added React and GitHub Actions; moved Linux out of Languages.

## 2026-11-20
- **Canary:** HMAC-SHA256 signed baselines and tamper-proof `.canaryignore`; 47 tests (was 36); new HMAC-SHA256 stack chip.
- **KitchenSense:** restriction-safe ingredient swaps and "ready with swaps" ranking; 19 unit tests.
- **Phishing Risk Analyzer:** IDN homograph and deceptive-link detection, the email-parser bug story, session case log; 101 tests (was 84); new "IDN homographs" chip; call transcripts added to the summary line.
- **Interactive email demo:** new `homograph` toggle shows a Cyrillic `о` posing as `o` while SPF, DKIM and DMARC all pass.
- Section anchor renamed `#scam-shield` to `#phishing-risk-analyzer` (skills map links updated).
