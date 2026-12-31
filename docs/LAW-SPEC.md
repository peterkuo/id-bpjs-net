# LAW-SPEC: Indonesia BPJS Kesehatan & Ketenagakerjaan Payroll Contributions (`id-bpjs-net`)

## 1. Metadata & Effective Window
- **App Slug**: `id-bpjs-net`
- **Jurisdiction**: Indonesia (ID)
- **Statute / Scheme**: Perpres No. 64/2020 (BPJS Kesehatan PPU 1% / 4%, cap Rp 12,000,000) & PP No. 45/2015 / PP No. 46/2015 (BPJS Ketenagakerjaan JHT 2%/3.7%, JP 1%/2% with 2026 cap Rp 11,086,300, JKK, JKM)
- **Active Law Window**: `2026-03-01` to `2027-02-28`
- **Review Due (`reviewDue`)**: `2027-03-01`
- **Currency & Rounding**: IDR (Rp); contribution amounts rounded to nearest integer rupiah.
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | BPJS Ketenagakerjaan | Tarif Iuran Program PPU (JHT 2%/3.7%, JP 1%/2% Plafon Upah 2026 Rp 11.086.300, JKK, JKM) | https://www.bpjsketenagakerjaan.go.id/ |
| S2 | BPJS Kesehatan | Iuran Peserta Pekerja Penerima Upah (PPU 1% Pekerja / 4% Pemberi Kerja, Batas Atas Rp 12.000.000) | https://www.bpjs-kesehatan.go.id/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `monthlyWageIdr` | number | `>= 0` | `8000000` | Monthly regular gross wage (basic salary + fixed allowances) in IDR. |

### 3.2 Core Statutory Constants (2026 PPU Salaried Employees)
1. **BPJS Kesehatan (PPU)** (S2):
   - Employee **`1.0%`** / Employer **`4.0%`**, wage cap **`Rp 12,000,000`/month**.
2. **BPJS Ketenagakerjaan — JHT (Old Age Security)** (S1):
   - Employee **`2.0%`** / Employer **`3.7%`**, **no wage cap**.
3. **BPJS Ketenagakerjaan — JP (Pension Security)** (S1):
   - Employee **`1.0%`** / Employer **`2.0%`**, **2026 wage cap `Rp 11,086,300`/month** (adjusted annually from Rp 10,547,400 under PP 45/2015).
4. **Employer-Only Programs**: JKK (`0.24%–1.74%` gross / `0.10%–1.60%` net after JKP recomposition) and JKM (`0.30%`), 100% employer-borne (`0%` employee deduction).

### 3.3 Exact Calculation Algorithm
```text
kesBase = min(monthlyWageIdr, 12000000)
jpBase = min(monthlyWageIdr, 11086300)
empKes = round0(kesBase * 0.01)
empJht = round0(monthlyWageIdr * 0.02)
empJp = round0(jpBase * 0.01)
empTotal = empKes + empJht + empJp
erKes = round0(kesBase * 0.04)
erJht = round0(monthlyWageIdr * 0.037)
erJp = round0(jpBase * 0.02)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Wage Rp 8,000,000 below both caps -> emp Rp 320,000)**: `monthlyWageIdr=8000000, empKes=80000, empJht=160000, empJp=80000, empTotal=320000, erKes=320000, erJht=296000, erJp=160000` (S1).
2. **Case 2 (Wage Rp 11,086,300 exact 2026 JP cap -> empJp Rp 110,863)**: `monthlyWageIdr=11086300, empKes=110863, empJht=221726, empJp=110863, empTotal=443452, erKes=443452, erJht=410193, erJp=221726` (S1).
3. **Case 3 (Wage Rp 12,000,000 exact Kes cap, above JP cap -> emp Rp 470,863)**: `monthlyWageIdr=12000000, empKes=120000, empJht=240000, empJp=110863, empTotal=470863, erKes=480000, erJht=444000, erJp=221726` (S2).
4. **Case 4 (Wage Rp 20,000,000 above both caps -> emp Rp 630,863)**: `monthlyWageIdr=20000000, empKes=120000, empJht=400000, empJp=110863, empTotal=630863, erKes=480000, erJht=740000, erJp=221726` (S1).
5. **Case 5 (Wage Rp 5,000,000 -> emp Rp 200,000)**: `monthlyWageIdr=5000000, empKes=50000, empJht=100000, empJp=50000, empTotal=200000, erKes=200000, erJht=185000, erJp=100000` (S1).

## 5. Uncertainties & Open Questions
- **Runtime Audit Finding (`OUTDATED_YEAR`)**: BPJS Kesehatan (`1%/4%`, Rp 12M cap), JHT (`2%/3.7%`), JKK, and JKM in `calc.js:5-29` match 2026 law, but `JP_CAPS` (`calc.js:13-17`) and `app.js:15` default to 2025 JP wage cap `Rp 10,547,400` instead of the 2026 JP cap `Rp 11,086,300` (understating max employee JP `Rp 105,474` vs `Rp 110,863`).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026 Indonesia BPJS Kesehatan (1%/4%, Rp 12M cap), JHT (2%/3.7% uncapped), and JP (1%/2%, 2026 cap Rp 11,086,300) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b2 | `implementation-bug` | Read-only audit vs `calc.js`: Kesehatan/JHT/JKK/JKM match, but JP wage cap defaults to 2025 `Rp 10,547,400` instead of 2026 `Rp 11,086,300` (`OUTDATED_YEAR`). | S1, S2 |
