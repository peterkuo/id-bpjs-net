'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "id-bpjs-net",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "ID",
    "jurisdiction": "Indonesia (BPJS Kesehatan & BPJS Ketenagakerjaan PPU)",
    "taxYear": 2026,
    "effectiveFrom": "2026-03-01",
    "effectiveTo": "2027-02-28",
    "reviewDue": "2027-03-01",
    "authority": "BPJS Kesehatan (Perpres No. 64/2020) & BPJS Ketenagakerjaan (PP No. 44/2015, PP No. 45/2015, PP No. 46/2015)",
    "officialUrl": "https://www.bpjsketenagakerjaan.go.id/",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Jakarta",
    "sources": [
      "BPJS Ketenagakerjaan — Tarif Iuran Program PPU: JHT 2% Pekerja / 3.7% Pemberi Kerja (tanpa batas atas), JP 1% Pekerja / 2% Pemberi Kerja dengan batas atas upah 2026 Rp 11.086.300/bulan (PP No. 45/2015, berlaku Mar 2026–Feb 2027), JKK 0.24%–1.74% Pemberi Kerja, JKM 0.30% Pemberi Kerja.",
      "BPJS Kesehatan — Perpres No. 64 Tahun 2020: Iuran PPU 1% Pekerja (+1% per anggota keluarga tambahan di luar 5 inti) / 4% Pemberi Kerja, batas atas upah Rp 12.000.000/bulan."
    ],
    "exclusions": [
      "Estimasi gaji bersih (net take-home) adalah sebelum pemotongan PPh 21 (TER PP 58/2023); pajak penghasilan tidak dihitung di kalkulator ini.",
      "Tidak memodelkan kepesertaan PBPU/Mandiri, BPU, atau ketentuan UMP/UMK minimum provinsi/kabupaten."
    ],
    "assumptions": [
      "Seluruh perhitungan menggunakan aritmetika bilangan bulat Rupiah (IDR, 0 desimal) dengan pembulatan HALF_UP ke Rupiah penuh.",
      "JKP (0.36%) dibiayai melalui rekomposisi JKK (0.14%) dan subsidi pemerintah (0.22%), sehingga tidak menambah beban tunai di luar tarif bruto JKK 0.24%–1.74%."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "id-bpjs-2026",
      "from": "2026-03-01",
      "toExclusive": "2027-03-01",
      "paramsRef": "id2026"
    }
  ],
  "format": {
    "currency": "IDR",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyWageIdr",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "8000000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "jkkTier",
      "type": "enum",
      "options": [
        "1",
        "2",
        "3",
        "4",
        "5"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "jpMode",
      "type": "enum",
      "options": [
        "2026",
        "2025",
        "exempt"
      ],
      "default": "2026",
      "privacy": "private",
      "required": true
    },
    {
      "id": "extraDependents",
      "type": "integer",
      "min": "0",
      "max": "3",
      "default": "0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "period",
      "type": "enum",
      "options": [
        "monthly",
        "annual"
      ],
      "default": "monthly",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "id2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "four": "4",
      "thirty": "30",
      "thirtySeven": "37",
      "hundred": "100",
      "thousand": "1000",
      "tenThousand": "10000",
      "kesCapIdr": "12000000",
      "validJkkTable": {
        "1": "1",
        "2": "1",
        "3": "1",
        "4": "1",
        "5": "1"
      },
      "jkkBpsTable": {
        "1": "24",
        "2": "54",
        "3": "89",
        "4": "127",
        "5": "174"
      },
      "validJpModeTable": {
        "2025": "1",
        "2026": "1",
        "exempt": "1"
      },
      "jpCapTable": {
        "2025": "10547400",
        "2026": "11086300",
        "exempt": "0"
      },
      "validPeriodTable": {
        "monthly": "1",
        "annual": "1"
      },
      "periodMultTable": {
        "monthly": "1",
        "annual": "12"
      }
    }
  },
  "nodes": [
    {
      "id": "guardWage",
      "op": "round.clamp",
      "args": [
        "$in.monthlyWageIdr"
      ],
      "hardMin": "0",
      "hardMax": "500000000",
      "errorField": "monthlyWageIdr"
    },
    {
      "id": "jkkValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validJkkTable",
        "$in.jkkTier"
      ]
    },
    {
      "id": "guardJkk",
      "op": "round.clamp",
      "args": [
        "$n.jkkValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "jkkTier"
    },
    {
      "id": "jpModeValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validJpModeTable",
        "$in.jpMode"
      ]
    },
    {
      "id": "guardJpMode",
      "op": "round.clamp",
      "args": [
        "$n.jpModeValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "jpMode"
    },
    {
      "id": "guardExtraDep",
      "op": "round.clamp",
      "args": [
        "$in.extraDependents"
      ],
      "hardMin": "0",
      "hardMax": "3",
      "errorField": "extraDependents"
    },
    {
      "id": "periodValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validPeriodTable",
        "$in.period"
      ]
    },
    {
      "id": "guardPeriod",
      "op": "round.clamp",
      "args": [
        "$n.periodValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "period"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "kesBase",
      "op": "math.min",
      "args": [
        "$in.monthlyWageIdr",
        "$p.kesCapIdr"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "isKesCapped",
      "op": "logic.gt",
      "args": [
        "$in.monthlyWageIdr",
        "$p.kesCapIdr"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "empKesCore",
      "op": "math.mulDivRound",
      "args": [
        "$n.kesBase",
        "$p.one",
        "$p.hundred"
      ]
    },
    {
      "id": "empKesExtra",
      "op": "math.mulDivRound",
      "args": [
        "$n.kesBase",
        "$in.extraDependents",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardExtraDep"
      ]
    },
    {
      "id": "empKes",
      "op": "math.add",
      "args": [
        "$n.empKesCore",
        "$n.empKesExtra"
      ]
    },
    {
      "id": "erKes",
      "op": "math.mulDivRound",
      "args": [
        "$n.kesBase",
        "$p.four",
        "$p.hundred"
      ]
    },
    {
      "id": "empJht",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyWageIdr",
        "$p.two",
        "$p.hundred"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "erJht",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyWageIdr",
        "$p.thirtySeven",
        "$p.thousand"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "jpCapRaw",
      "op": "lookup.exact",
      "args": [
        "$p.jpCapTable",
        "$in.jpMode"
      ],
      "requires": [
        "$n.guardJpMode"
      ]
    },
    {
      "id": "jpCapIdr",
      "op": "math.add",
      "args": [
        "$n.jpCapRaw",
        "$p.zero"
      ]
    },
    {
      "id": "isJpExempt",
      "op": "logic.eq",
      "args": [
        "$n.jpCapIdr",
        "$p.zero"
      ]
    },
    {
      "id": "notJpExempt",
      "op": "logic.not",
      "args": [
        "$n.isJpExempt"
      ]
    },
    {
      "id": "jpBase",
      "op": "math.min",
      "args": [
        "$in.monthlyWageIdr",
        "$n.jpCapIdr"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "wageAboveJpCap",
      "op": "logic.gt",
      "args": [
        "$in.monthlyWageIdr",
        "$n.jpCapIdr"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "isJpCapped",
      "op": "logic.and",
      "args": [
        "$n.notJpExempt",
        "$n.wageAboveJpCap"
      ]
    },
    {
      "id": "empJp",
      "op": "math.mulDivRound",
      "args": [
        "$n.jpBase",
        "$p.one",
        "$p.hundred"
      ]
    },
    {
      "id": "erJp",
      "op": "math.mulDivRound",
      "args": [
        "$n.jpBase",
        "$p.two",
        "$p.hundred"
      ]
    },
    {
      "id": "jkkBps",
      "op": "lookup.exact",
      "args": [
        "$p.jkkBpsTable",
        "$in.jkkTier"
      ],
      "requires": [
        "$n.guardJkk"
      ]
    },
    {
      "id": "erJkk",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyWageIdr",
        "$n.jkkBps",
        "$p.tenThousand"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "erJkm",
      "op": "math.mulDivRound",
      "args": [
        "$in.monthlyWageIdr",
        "$p.thirty",
        "$p.tenThousand"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "empKesAndJht",
      "op": "math.add",
      "args": [
        "$n.empKes",
        "$n.empJht"
      ]
    },
    {
      "id": "empTotal",
      "op": "math.add",
      "args": [
        "$n.empKesAndJht",
        "$n.empJp"
      ]
    },
    {
      "id": "erKesAndJht",
      "op": "math.add",
      "args": [
        "$n.erKes",
        "$n.erJht"
      ]
    },
    {
      "id": "erWithJp",
      "op": "math.add",
      "args": [
        "$n.erKesAndJht",
        "$n.erJp"
      ]
    },
    {
      "id": "erJkkAndJkm",
      "op": "math.add",
      "args": [
        "$n.erJkk",
        "$n.erJkm"
      ]
    },
    {
      "id": "erTotal",
      "op": "math.add",
      "args": [
        "$n.erWithJp",
        "$n.erJkkAndJkm"
      ]
    },
    {
      "id": "bpjsCombined",
      "op": "math.add",
      "args": [
        "$n.empTotal",
        "$n.erTotal"
      ]
    },
    {
      "id": "rawNetPay",
      "op": "math.sub",
      "args": [
        "$in.monthlyWageIdr",
        "$n.empTotal"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "netPay",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.rawNetPay"
      ]
    },
    {
      "id": "employerTotalCost",
      "op": "math.add",
      "args": [
        "$in.monthlyWageIdr",
        "$n.erTotal"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "periodMult",
      "op": "lookup.exact",
      "args": [
        "$p.periodMultTable",
        "$in.period"
      ],
      "requires": [
        "$n.guardPeriod"
      ]
    },
    {
      "id": "displayGross",
      "op": "math.mul",
      "args": [
        "$in.monthlyWageIdr",
        "$n.periodMult"
      ],
      "requires": [
        "$n.guardWage"
      ]
    },
    {
      "id": "displayNetPay",
      "op": "math.mul",
      "args": [
        "$n.netPay",
        "$n.periodMult"
      ]
    },
    {
      "id": "displayEmpTotal",
      "op": "math.mul",
      "args": [
        "$n.empTotal",
        "$n.periodMult"
      ]
    },
    {
      "id": "displayErTotal",
      "op": "math.mul",
      "args": [
        "$n.erTotal",
        "$n.periodMult"
      ]
    },
    {
      "id": "displayBpjsCombined",
      "op": "math.mul",
      "args": [
        "$n.bpjsCombined",
        "$n.periodMult"
      ]
    },
    {
      "id": "displayEmployerTotalCost",
      "op": "math.mul",
      "args": [
        "$n.employerTotalCost",
        "$n.periodMult"
      ]
    }
  ],
  "outputs": [
    {
      "id": "kesBase",
      "ref": "$n.kesBase",
      "type": "money",
      "primary": false
    },
    {
      "id": "isKesCapped",
      "ref": "$n.isKesCapped",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "jpCapIdr",
      "ref": "$n.jpCapIdr",
      "type": "money",
      "primary": false
    },
    {
      "id": "jpBase",
      "ref": "$n.jpBase",
      "type": "money",
      "primary": false
    },
    {
      "id": "isJpExempt",
      "ref": "$n.isJpExempt",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "isJpCapped",
      "ref": "$n.isJpCapped",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "empKes",
      "ref": "$n.empKes",
      "type": "money",
      "primary": false
    },
    {
      "id": "erKes",
      "ref": "$n.erKes",
      "type": "money",
      "primary": false
    },
    {
      "id": "empJht",
      "ref": "$n.empJht",
      "type": "money",
      "primary": false
    },
    {
      "id": "erJht",
      "ref": "$n.erJht",
      "type": "money",
      "primary": false
    },
    {
      "id": "empJp",
      "ref": "$n.empJp",
      "type": "money",
      "primary": false
    },
    {
      "id": "erJp",
      "ref": "$n.erJp",
      "type": "money",
      "primary": false
    },
    {
      "id": "erJkk",
      "ref": "$n.erJkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "erJkm",
      "ref": "$n.erJkm",
      "type": "money",
      "primary": false
    },
    {
      "id": "empTotal",
      "ref": "$n.empTotal",
      "type": "money",
      "primary": false
    },
    {
      "id": "erTotal",
      "ref": "$n.erTotal",
      "type": "money",
      "primary": false
    },
    {
      "id": "bpjsCombined",
      "ref": "$n.bpjsCombined",
      "type": "money",
      "primary": false
    },
    {
      "id": "netPay",
      "ref": "$n.netPay",
      "type": "money",
      "primary": true
    },
    {
      "id": "employerTotalCost",
      "ref": "$n.employerTotalCost",
      "type": "money",
      "primary": false
    },
    {
      "id": "displayGross",
      "ref": "$n.displayGross",
      "type": "money",
      "primary": false
    },
    {
      "id": "displayNetPay",
      "ref": "$n.displayNetPay",
      "type": "money",
      "primary": false
    },
    {
      "id": "displayEmpTotal",
      "ref": "$n.displayEmpTotal",
      "type": "money",
      "primary": false
    },
    {
      "id": "displayErTotal",
      "ref": "$n.displayErTotal",
      "type": "money",
      "primary": false
    },
    {
      "id": "displayBpjsCombined",
      "ref": "$n.displayBpjsCombined",
      "type": "money",
      "primary": false
    },
    {
      "id": "displayEmployerTotalCost",
      "ref": "$n.displayEmployerTotalCost",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
