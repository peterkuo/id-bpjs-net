'use strict';

// Indonesia BPJS Kesehatan & BPJS Ketenagakerjaan (2025-2026) calculation engine.
// All monetary values are in Indonesian Rupiah (IDR / Rp).
const KES_CAP = 12000000;
const KES_EMP_RATE = 0.01;
const KES_ER_RATE = 0.04;
const KES_EXTRA_RATE = 0.01;

const JHT_EMP_RATE = 0.02;
const JHT_ER_RATE = 0.037;

const JP_CAPS = Object.freeze({
  '2025': 10547400,
  '2024': 10042300,
  'exempt': 0
});
const JP_EMP_RATE = 0.01;
const JP_ER_RATE = 0.02;

const JKK_RATES = Object.freeze({
  1: 0.0024,
  2: 0.0054,
  3: 0.0089,
  4: 0.0127,
  5: 0.0174
});
const JKM_ER_RATE = 0.003;

const SALARY_PRESETS = Object.freeze([5400000, 10000000, 15000000, 25000000]);

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function normalizeConfig(input = {}) {
  const source = input && typeof input === 'object' ? input : {};
  const grossMonthly = clampNumber(source.grossMonthly, 0, 500000000, 15000000);
  const rawTier = Number(source.jkkTier);
  const jkkTier = [1, 2, 3, 4, 5].includes(rawTier) ? rawTier : 1;
  const jpMode = Object.hasOwn(JP_CAPS, source.jpMode) ? String(source.jpMode) : '2025';
  const extraDependents = clampNumber(source.extraDependents, 0, 3, 0);
  const period = source.period === 'annual' ? 'annual' : 'monthly';
  return { grossMonthly, jkkTier, jpMode, extraDependents, period };
}

function calculateBpjs(input = {}) {
  const config = normalizeConfig(input);
  const g = config.grossMonthly;

  // 1. BPJS Kesehatan (1% employee + 1%/extra dependent, 4% employer, Rp 12M wage cap)
  const kesBase = Math.min(g, KES_CAP);
  const kesCapped = g > KES_CAP;
  const kesEmpCore = Math.round(kesBase * KES_EMP_RATE);
  const kesEmpExtra = Math.round(kesBase * KES_EXTRA_RATE * config.extraDependents);
  const kesEmp = kesEmpCore + kesEmpExtra;
  const kesEr = Math.round(kesBase * KES_ER_RATE);

  // 2. JHT - Jaminan Hari Tua (2.0% employee, 3.7% employer, uncapped)
  const jhtEmp = Math.round(g * JHT_EMP_RATE);
  const jhtEr = Math.round(g * JHT_ER_RATE);

  // 3. JP - Jaminan Pensiun (1.0% employee, 2.0% employer, annual wage cap)
  const jpCap = JP_CAPS[config.jpMode];
  const jpExempt = config.jpMode === 'exempt';
  const jpBase = jpExempt ? 0 : Math.min(g, jpCap);
  const jpCapped = !jpExempt && g > jpCap;
  const jpEmp = Math.round(jpBase * JP_EMP_RATE);
  const jpEr = Math.round(jpBase * JP_ER_RATE);

  // 4. JKK - Jaminan Kecelakaan Kerja (0% employee, 0.24%-1.74% employer, uncapped)
  const jkkRate = JKK_RATES[config.jkkTier];
  const jkkEmp = 0;
  const jkkEr = Math.round(g * jkkRate);

  // 5. JKM - Jaminan Kematian (0% employee, 0.30% employer, uncapped)
  const jkmEmp = 0;
  const jkmEr = Math.round(g * JKM_ER_RATE);

  const empTotal = kesEmp + jhtEmp + jpEmp;
  const erTotal = kesEr + jhtEr + jpEr + jkkEr + jkmEr;
  const bpjsCombined = empTotal + erTotal;
  const netPay = Math.max(0, g - empTotal);
  const employerTotalCost = g + erTotal;

  const mult = config.period === 'annual' ? 12 : 1;
  const scaleRow = (emp, er, extra = {}) => ({
    emp: emp * mult,
    er: er * mult,
    total: (emp + er) * mult,
    ...extra
  });

  const rows = {
    kes: scaleRow(kesEmp, kesEr, {
      base: kesBase,
      cap: KES_CAP,
      capped: kesCapped,
      empRate: KES_EMP_RATE + config.extraDependents * KES_EXTRA_RATE,
      erRate: KES_ER_RATE
    }),
    jht: scaleRow(jhtEmp, jhtEr, {
      base: g,
      empRate: JHT_EMP_RATE,
      erRate: JHT_ER_RATE
    }),
    jp: scaleRow(jpEmp, jpEr, {
      base: jpBase,
      cap: jpCap,
      capped: jpCapped,
      exempt: jpExempt,
      empRate: jpExempt ? 0 : JP_EMP_RATE,
      erRate: jpExempt ? 0 : JP_ER_RATE
    }),
    jkk: scaleRow(jkkEmp, jkkEr, {
      base: g,
      tier: config.jkkTier,
      empRate: 0,
      erRate: jkkRate
    }),
    jkm: scaleRow(jkmEmp, jkmEr, {
      base: g,
      empRate: 0,
      erRate: JKM_ER_RATE
    })
  };

  return {
    config,
    multiplier: mult,
    monthly: {
      gross: g,
      netPay,
      empTotal,
      erTotal,
      bpjsCombined,
      employerTotalCost
    },
    display: {
      gross: g * mult,
      netPay: netPay * mult,
      empTotal: empTotal * mult,
      erTotal: erTotal * mult,
      bpjsCombined: bpjsCombined * mult,
      employerTotalCost: employerTotalCost * mult
    },
    empPctOfGross: g > 0 ? (empTotal / g) * 100 : 0,
    erPctOfGross: g > 0 ? (erTotal / g) * 100 : 0,
    capStatus: jpExempt
      ? (kesCapped ? 'kesOnly' : 'jpExempt')
      : kesCapped && jpCapped
        ? 'bothCapped'
        : jpCapped
          ? 'jpCapped'
          : 'uncapped',
    rows
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    KES_CAP,
    JP_CAPS,
    JKK_RATES,
    SALARY_PRESETS,
    normalizeConfig,
    calculateBpjs
  };
}
