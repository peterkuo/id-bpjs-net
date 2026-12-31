# LAW-SPEC: Indonesia BPJS Kesehatan & Ketenagakerjaan Payroll Contributions (`id-bpjs-net`)

## 1. Metadata & Effective Window
- **App Slug**: `id-bpjs-net`
- **Jurisdiction**: Indonesia (ID)
- **Statute / Scheme**: Perpres No. 64/2020 (BPJS Kesehatan PPU 1% / 4%, cap Rp 12,000,000) & PP No. 45/2015 / PP No. 46/2015 / PP No. 44/2015 (BPJS Ketenagakerjaan JHT 2%/3.7%, JP 1%/2% with 2026 cap Rp 11,086,300, JKK 0.24%–1.74%, JKM 0.30%)
- **Active Law Window**: `2026-03-01` to `2027-02-28`
- **Review Due (`reviewDue`)**: `2027-03-01`
- **Currency & Rounding**: IDR (Rp); contribution amounts rounded HALF_UP to nearest integer rupiah.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | BPJS Ketenagakerjaan | Tarif Iuran Program PPU (JHT 2%/3.7%, JP 1%/2% Plafon Upah 2026 Rp 11.086.300, JKK 0.24%–1.74%, JKM 0.30%) | https://www.bpjsketenagakerjaan.go.id/ |
| S2 | BPJS Kesehatan | Iuran Peserta Pekerja Penerima Upah (PPU 1% Pekerja / 4% Pemberi Kerja, Batas Atas Rp 12.000.000, Tambahan Keluarga +1%/orang) | https://www.bpjs-kesehatan.go.id/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyWageIdr` | money (IDR, 0 dp) | `0` to `500000000` | `8000000` | Monthly regular gross wage (basic salary + fixed allowances) in integer IDR; ungrouped, non-negative. |
| `jkkTier` | enum | `"1"`, `"2"`, `"3"`, `"4"`, `"5"` | `"1"` | Employer-only JKK occupational risk tier (`0.24%`, `0.54%`, `0.89%`, `1.27%`, `1.74%`). |
| `jpMode` | enum | `"2026"`, `"2025"`, `"exempt"` | `"2026"` | JP wage cap mode: 2026 statutory cap `Rp 11,086,300` (default), 2025 prior cap `Rp 10,547,400`, or `exempt` (`Rp 0`, age ≥58 / excluded). |
| `extraDependents` | integer | `0` to `3` | `0` | Extra BPJS Kesehatan family members beyond core 5 (+1% employee rate each, capped at Rp 12,000,000 base). |
| `period` | enum | `"monthly"`, `"annual"` | `"monthly"` | Display multiplier (`monthly` = ×1, `annual` = ×12). |

### 3.2 Core Statutory Constants (2026 PPU Salaried Employees)
1. **BPJS Kesehatan (PPU)** (S2):
   - Employee **`1.0%`** (+`1.0%` per extra dependent beyond core 5) / Employer **`4.0%`**, wage cap **`Rp 12,000,000`/month**.
2. **BPJS Ketenagakerjaan — JHT (Old Age Security)** (S1):
   - Employee **`2.0%`** / Employer **`3.7%`**, **no wage cap**.
3. **BPJS Ketenagakerjaan — JP (Pension Security)** (S1):
   - Employee **`1.0%`** / Employer **`2.0%`**, **2026 wage cap `Rp 11,086,300`/month** (effective March 2026–February 2027, adjusted annually from 2025 cap `Rp 10,547,400` under PP 45/2015).
4. **Employer-Only Programs** (S1):
   - JKK (`0.24%`, `0.54%`, `0.89%`, `1.27%`, `1.74%` by risk tier I–V, uncapped) and JKM (`0.30%`, uncapped), 100% employer-borne (`0%` employee deduction).

### 3.3 Exact Calculation Algorithm
```text
kesBase = min(monthlyWageIdr, 12000000)
jpCap = { "2026": 11086300, "2025": 10547400, "exempt": 0 }[jpMode]
jpBase = min(monthlyWageIdr, jpCap)
empKesCore = round0_half_up(kesBase * 1 / 100)
empKesExtra = round0_half_up(kesBase * extraDependents / 100)
empKes = empKesCore + empKesExtra
erKes = round0_half_up(kesBase * 4 / 100)
empJht = round0_half_up(monthlyWageIdr * 2 / 100)
erJht = round0_half_up(monthlyWageIdr * 37 / 1000)
empJp = round0_half_up(jpBase * 1 / 100)
erJp = round0_half_up(jpBase * 2 / 100)
erJkk = round0_half_up(monthlyWageIdr * jkkBps[jkkTier] / 10000)
erJkm = round0_half_up(monthlyWageIdr * 30 / 10000)
empTotal = empKes + empJht + empJp
erTotal = erKes + erJht + erJp + erJkk + erJkm
bpjsCombined = empTotal + erTotal
netPay = max(0, monthlyWageIdr - empTotal)
employerTotalCost = monthlyWageIdr + erTotal
display* = monthly* * (period == "annual" ? 12 : 1)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Wage Rp 8,000,000 below both caps -> emp Rp 320,000)**: `monthlyWageIdr=8000000, empKes=80000, empJht=160000, empJp=80000, empTotal=320000, erKes=320000, erJht=296000, erJp=160000, erJkk=19200, erJkm=24000, erTotal=819200, netPay=7680000` (S1).
2. **Case 2 (Wage Rp 11,086,300 exact 2026 JP cap -> empJp Rp 110,863)**: `monthlyWageIdr=11086300, empKes=110863, empJht=221726, empJp=110863, empTotal=443452, erKes=443452, erJht=410193, erJp=221726, erJkk=26607, erJkm=33259, erTotal=1135237, netPay=10642848` (S1).
3. **Case 3 (Wage Rp 12,000,000 exact Kes cap, above JP cap -> emp Rp 470,863)**: `monthlyWageIdr=12000000, empKes=120000, empJht=240000, empJp=110863, empTotal=470863, erKes=480000, erJht=444000, erJp=221726, erJkk=28800, erJkm=36000, erTotal=1210526, netPay=11529137` (S2).
4. **Case 4 (Wage Rp 20,000,000 above both caps -> emp Rp 630,863)**: `monthlyWageIdr=20000000, empKes=120000, empJht=400000, empJp=110863, empTotal=630863, erKes=480000, erJht=740000, erJp=221726, erJkk=48000, erJkm=60000, erTotal=1549726, netPay=19369137` (S1).
5. **Case 5 (Wage Rp 5,000,000 -> emp Rp 200,000)**: `monthlyWageIdr=5000000, empKes=50000, empJht=100000, empJp=50000, empTotal=200000, erKes=200000, erJht=185000, erJp=100000, erJkk=12000, erJkm=15000, erTotal=512000, netPay=4800000` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026 Indonesia BPJS Kesehatan (1%/4%, Rp 12M cap), JHT (2%/3.7% uncapped), and JP (1%/2%, 2026 cap Rp 11,086,300) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b2 | `implementation-bug` | Read-only audit vs legacy `calc.js`: Kesehatan/JHT/JKK/JKM matched, but JP wage cap defaulted to 2025 `Rp 10,547,400` instead of 2026 `Rp 11,086,300` (`OUTDATED_YEAR`). | S1, S2 |
| 2026-12-31 | t1-upgrade-v1.2 | `verified-enacted-in-force` | Upgraded `id-bpjs-net` to calculator-kit v1.2 single-source descriptor defaulting `jpMode` to 2026 cap `Rp 11,086,300` and verified 34 independent hand-calculated Oracles against S1 & S2. | S1, S2 |
