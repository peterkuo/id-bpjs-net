/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.idBpjsNetCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('id-bpjs-net: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "id-bpjs-2026",
    region: "ID",
    taxYear: 2026,
    effectiveFrom: "2026-03-01",
    effectiveTo: "2027-02-28",
    reviewDue: "2027-03-01",
    authority: "BPJS Kesehatan (Perpres No. 64/2020) & BPJS Ketenagakerjaan (PP No. 44/2015, PP No. 45/2015, PP No. 46/2015)",
    officialUrl: "https://www.bpjsketenagakerjaan.go.id/",
    currency: "IDR",
    timeZone: "Asia/Jakarta"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'id-bpjs-net-state-v2',
    mirrorV2: 'id-bpjs-net-mirror-v2',
    optIn: 'id-bpjs-net-optin-v2',
    optInGen: 'id-bpjs-net-optingen-v2',
    lang: 'id-bpjs-net-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "monthlyWageIdr": "8000000",
  "jkkTier": "1",
  "jpMode": "2026",
  "extraDependents": "0",
  "period": "monthly"
});

  const PRESETS = Object.freeze({
  "ump5400k": {
    "monthlyWageIdr": "5400000",
    "jkkTier": "1",
    "jpMode": "2026",
    "extraDependents": "0",
    "period": "monthly"
  },
  "mid8m": {
    "monthlyWageIdr": "8000000",
    "jkkTier": "1",
    "jpMode": "2026",
    "extraDependents": "0",
    "period": "monthly"
  },
  "jpCap2026": {
    "monthlyWageIdr": "11086300",
    "jkkTier": "1",
    "jpMode": "2026",
    "extraDependents": "0",
    "period": "monthly"
  },
  "aboveBoth20m": {
    "monthlyWageIdr": "20000000",
    "jkkTier": "1",
    "jpMode": "2026",
    "extraDependents": "0",
    "period": "monthly"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeIdBpjsNet: evaluate,
    evaluateRuntimeWithDrafts
  });
});
