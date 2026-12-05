# Fraud Shield — Fighting AI-Powered Scams

**Live deployment:** https://pintu544.github.io/fraud-shield/

Built for PromptWars x Quad AI (Bengaluru), 5 December 2026.

## Problem statement

AI has made scams personal: a cloned voice of your child asking for emergency
money, a fake bank officer who knows your name, a QR code that "refunds" money
out of your account. Everyday users — especially first-time digital users —
have seconds to decide, under deliberate pressure. They need a plain-language
second opinion before they pay.

## Solution overview

Paste the suspicious message, call script, or UPI request. Fraud Shield:

- scores scam risk 0–100 with a clear level (low → almost certainly a scam);
- names every red flag it found — urgency, secrecy, OTP requests, QR/UPI
  "receive money" tricks, impersonation, family-emergency stories,
  too-good offers, links, threats, "new number" claims — **quoting the exact
  words from your text** that triggered each flag;
- explains why each flag matters in plain language;
- gives one clear safe next step: don't pay, hang up, verify on a number you
  already trust, and report to **1930 / cybercrime.gov.in** if money went;
- includes four sample scenarios (deepfake family emergency, fake job offer,
  QR refund scam, bank impersonation) and an English/Hindi toggle.

The engine is deterministic and runs fully on-device: nothing pasted is sent
anywhere, which matters when the text contains personal details.

## Tech stack

- HTML, CSS, vanilla ES modules — no build step, no dependencies
- Deterministic rule-based risk engine (`engine.js`), unit-tested with
  `node --test`
- Accessible, mobile-first UI; hosted on GitHub Pages

## Setup instructions

```bash
git clone https://github.com/pintu544/fraud-shield.git
cd fraud-shield
node --test          # run engine tests
python3 -m http.server 8000   # then open http://localhost:8000
```

Any static file server works; there is nothing to install.

## Links

- Live deployment: https://pintu544.github.io/fraud-shield/
- LinkedIn post: https://www.linkedin.com/feed/update/urn:li:share:7534861681743532032/
