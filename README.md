# arsheri.vercel.app

Personal portfolio of **Akshithreddy Sheri**, Computer Science at Texas A&M, focused on cybersecurity and software engineering.

**Live:** [arsheri.vercel.app](https://arsheri.vercel.app)

Four static pages (Home, Projects, Demos, About) built around a 3D padlock that comes apart as you scroll. The padlock is drawn with plain WebGL in `js/lock.js`, with no 3D library.

## Projects featured

| Project | What it is |
|---|---|
| Lead Router (team repo, private) | 1st place, Texas A&M × Salesforce Challenge: lead scoring/routing system and React manager dashboard |
| [Credential Leak Scanner](https://github.com/arsheri07/credential-leak-scanner) | CLI that finds leaked API keys and passwords in code and git history |
| [KitchenSense](https://github.com/arsheri07/kitchen-sense) | Full-stack app that turns fridge photos into a PostgreSQL inventory |
| [Canary](https://github.com/arsheri07/canary) | File integrity monitor that detects ransomware through entropy |
| [Phishing Risk Analyzer](https://github.com/arsheri07/phishing-risk-analyzer) | Flask app that scores scam risk with real SPF/DKIM/DMARC checks |

## Interactive demos

Each project has a small in-browser demo that runs the real idea, not a screenshot:

- **Credential Leak Scanner:** paste or "leak" a key into a config file and watch the same regex + entropy rules flag it (placeholders are ignored)
- **Canary:** measure the Shannon entropy of text, then "encrypt" it and watch entropy jump toward 8 bits/byte; and a decoy-file run where ransomware walks the folder in name order and trips a planted decoy before touching a real file (toggle decoys off to see every file go first)
- **Phishing Risk Analyzer:** toggle SPF, DKIM, DMARC, a lookalike domain, a homograph (a Cyrillic letter posing as a Latin one), a fake display name, and a `.pdf.exe` attachment to see the risk score respond
- **KitchenSense:** toggle allergies and preferences; restrictions remove recipes, preferences reorder them

- **Lead routing:** a simplified scoring and assignment demo with made-up data, not the competition code
- **Lock picking:** set five pins to open the 3D padlock

## Stack

Static HTML, one `style.css`, and vanilla JavaScript in `js/`. No framework and no tracking. Fonts (Anton and Figtree, SIL Open Font License) are served from `fonts/`.

## Security headers

`vercel.json` sends a strict Content-Security-Policy (`script-src 'self'`, `default-src 'none'`, no framing, no form posts), plus `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. Because scripts may only come from this site, **don't add inline `<script>` blocks or `onclick=`-style attributes**: put code in `js/` and attach listeners there. (Inline `<style>` is still allowed.) A new third-party embed needs its host added to the matching directive.

## Deploy

Hosted on Vercel and connected to this repo: every push to `main` deploys to [arsheri.vercel.app](https://arsheri.vercel.app).

The site before this redesign is saved as the tag `previous-site-2026-12-18`.
