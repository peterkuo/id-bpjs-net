# ID BPJS & Net Salary Calc (`id-bpjs-net`)

**Live App**: https://peterkuo.github.io/id-bpjs-net/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable payroll calculator for **Indonesia (`ID` region only)**. Computes the complete employee vs. employer contribution split across **BPJS Kesehatan** and **BPJS Ketenagakerjaan** (JHT, JP, JKK, JKM) and outputs net take-home pay (pre-PPh 21) and total employer cost.

> **Disclaimer**: For local estimation reference only — not official legal, tax, or financial advice. Models Indonesia 2025–2026 BPJS statutory rates and wage caps (Perpres 64/2020, PP 46/2015, PP 45/2015, PP 44/2015, PP 37/2021). Confirm PPh 21 TER withholding and regional UMP/UMK wage floors with your HR or tax advisor.

## Features

- **BPJS Kesehatan (Health Insurance)**: `1%` employee / `4%` employer with the statutory **Rp 12,000,000** monthly wage cap (plus optional `+1%` per extra dependent in Help `?`).
- **BPJS Ketenagakerjaan Full Split**:
  - **JHT (Old-Age Savings)**: `2.0%` employee / `3.7%` employer (uncapped).
  - **JP (Pension)**: `1.0%` employee / `2.0%` employer with selectable **2025–2026 cap (Rp 10,547,400)**, **2024 cap (Rp 10,042,300)**, or **Exempt (age ≥58 / excluded)** in Help (`?`).
  - **JKK (Work Accident)**: `0%` employee / employer risk tiers I–V (`0.24%`, `0.54%`, `0.89%`, `1.27%`, `1.74%`).
  - **JKM (Death Benefit)**: `0%` employee / `0.30%` employer (uncapped).
  - **JKP (Job Loss Guarantee)**: Funded via government subsidy and JKK/JKM recomposition (`0%` extra cash deduction).
- **Monthly & Annual (`×12`) Views**: Switch instantly between monthly payroll and annual total compensation views with a proportional stacked SVG bar and one-tap summary copy.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports Indonesian (`id`) and English (`en`) UI per `(A)`-class region-specific rules (`ID`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/id-bpjs-net/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
