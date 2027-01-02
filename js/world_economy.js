// World Economy, Currency, Global Real-World Taxes & Cost-of-Living Engine (v65)
// - Live Bank Indonesia Exchange Rates (USD Rp 18.495, EUR Rp 19.655, SGD Rp 14.219, MYR Rp 4.440, JPY Rp 113,83, GBP Rp 23.531, AUD Rp 11.993, SAR Rp 4.929, CNY Rp 2.776, CHF Rp 21.317)
// - Authentic Real-World Consumption Tax (PPN 12% Indonesia, MwSt 19% Jerman, GST 9% Singapura, SST 8% Malaysia, JCT 10% Jepang, VAT 20% UK/Prancis, Sales Tax 8,25% AS, dll) across ALL 195+ territories
// - Real Local Minimum Wage (UMR/UMP), Dining Parity Index & Local Banking/E-Wallet Branding

// Official-style 2026 Indonesian Provincial UMR (IDR / month)
export const INDO_PROV_UMR_2026 = {
  jakarta: 5730000, banten: 3450000, jabar: 3650000, jateng: 2480000, diy: 2520000, jatim: 3250000,
  bali: 3180000, kalbar: 3080000, kalteng: 3580000, kalsel: 3620000, kaltim: 3720000, kaltara: 3680000,
  aceh: 3750000, sumut: 3120000, sumbar: 3090000, riau: 3650000, kepri: 3780000, jambi: 3340000,
  sumsel: 3780000, babel: 3980000, bengkulu: 2820000, lampung: 3050000,
  ntb: 2740000, ntt: 2460000, sulsel: 3750000, sulbar: 3220000, sulteng: 3040000,
  sultra: 3180000, gorontalo: 3320000, sulut: 3890000,
  maluku: 3250000, malut: 3520000, papua: 4380000, papuabarat: 3720000,
  papuabaratdaya: 3720000, papuatengah: 4380000, papuapegunungan: 4380000, papuaselatan: 4380000
};

// Exchange Rates: 1 unit of Currency -> IDR (Live Bank Indonesia Kurs Transaksi Baseline)
export const FX_RATES_IDR = {
  IDR: 1,
  // Kurs Resmi Bank Indonesia (Kurs Tengah Transaksi)
  USD: 18495, EUR: 19655, SGD: 14219, BND: 14219, MYR: 4440, JPY: 113.83, GBP: 23531,
  AUD: 11993, SAR: 4929, CNY: 2776, THB: 544, KRW: 13.89, CHF: 21317,
  // Asia & Timur Tengah (selaras kurs USD=18.495)
  AED: 5036, QAR: 5081, BHD: 49058, OMR: 48039, KWD: 60150, JOD: 26086, ILS: 5070,
  HKD: 2378, MOP: 2309, TWD: 576, PHP: 318, VND: 0.73, KHR: 4.55, LAK: 0.84, MMK: 8.8,
  INR: 219, PKR: 66.5, BDT: 154, LKR: 63, NPR: 137, BTN: 219, MVR: 1200,
  IRR: 0.28, IQD: 14.1, YER: 74, SYP: 1.4, LBP: 0.21,
  KZT: 37.5, KGS: 212, UZS: 1.45, TMT: 5280, TJS: 1735, AFN: 260, AZN: 10880, GEL: 6680, AMD: 47.4, MNT: 5.4, KPW: 20.5,
  TRY: 520,
  // Eropa (selaras kurs EUR=19.655 & GBP=23.531)
  BGN: 10050, BAM: 10050, DKK: 2635, SEK: 1715, NOK: 1675, ISK: 133,
  PLN: 4580, CZK: 778, HUF: 48.2, RON: 3950, RSD: 168, MKD: 320, ALL: 199,
  UAH: 445, MDL: 1030, BYN: 5650, RUB: 192, GIP: 23531, FKP: 23531,
  // Amerika & Oseania
  CAD: 13400, NZD: 10850, MXN: 915, BRL: 3080, ARS: 17.8, CLP: 19.2, COP: 4.35, PEN: 4930, UYU: 438,
  BOB: 2675, PYG: 2.38, VES: 395, GYD: 88.5, SRD: 520,
  GTQ: 2395, BZD: 9248, HNL: 735, NIO: 502, CRC: 36, PAB: 18495, CUP: 770,
  JMD: 118, HTG: 140, DOP: 306, BSD: 18495, BMD: 18495, KYD: 22194, TTD: 2730, BBD: 9248, XCD: 6850, AWG: 10332, ANG: 10332,
  PGK: 4700, FJD: 8160, SBD: 2215, VUV: 154, XPF: 164.7, WST: 6680, TOP: 7820,
  // Afrika
  EGP: 370, MAD: 1860, DZD: 137, TND: 5995, LYD: 3825, SDG: 30.8, MRU: 468,
  NGN: 12.1, GHS: 1200, XOF: 29.96, XAF: 29.96, GNF: 2.15, SLE: 810, LRD: 96, GMD: 268, CVE: 178,
  KES: 143, TZS: 7.1, UGX: 5.0, ETB: 148, RWF: 13.5, BIF: 6.3, SOS: 32, DJF: 104, ERN: 1233, SSP: 5.1,
  MGA: 4.0, MUR: 400, KMF: 40, SCR: 1325, MWK: 10.6, MZN: 290, ZMW: 702, CDF: 6.5, STN: 802, AOA: 20.3,
  ZAR: 1015, NAD: 1015, BWP: 1360, SZL: 1015, LSL: 1015
};

// Authentic Real-World Consumption Tax (PPN/VAT/GST/MwSt/Sales Tax) + Micro-Business Income Tax per Country!
// Format: [vatName, vatRate, incomeTaxRate, taxAuthority, incomeTaxName]
export const COUNTRY_TAX_RATES = {
  // Indonesia: PPN 12% (UU HPP) + PPh Final UMKM 0,5% (PP 55/2022) — DJP Kemenkeu RI
  id: ['PPN', 0.12, 0.005, 'DJP (Kemenkeu RI)', 'PPh Final UMKM'],
  // Asia Tenggara
  sg: ['GST', 0.09, 0.01, 'IRAS Singapore', 'SME Income Tax'],
  my: ['SST', 0.08, 0.01, 'RMCD / LHDN', 'Cukai Perniagaan'],
  bn: ['Bebas VAT', 0, 0, 'MOFE Brunei', 'Bebas Pajak'],
  tl: ['Sales Tax', 0.025, 0.005, 'Autoridade Tributária', 'Imposto Rendimento'],
  th: ['VAT', 0.07, 0.01, 'Revenue Dept Thailand', 'Pajak Usaha'],
  vn: ['VAT', 0.10, 0.015, 'GDT Vietnam', 'Thuế TNCN/HKD'],
  ph: ['VAT', 0.12, 0.01, 'BIR Philippines', 'Percentage Tax'],
  kh: ['VAT', 0.10, 0.01, 'GDT Cambodia', 'Minimum Tax'],
  la: ['VAT', 0.10, 0.01, 'Tax Dept Laos', 'Profit Tax'],
  mm: ['CT', 0.05, 0.01, 'IRD Myanmar', 'Income Tax'],
  // Asia Timur & Selatan & Tengah
  jp: ['消費税', 0.10, 0.015, 'NTA Japan (国税庁)', '所得税 UMKM'],
  kr: ['VAT', 0.10, 0.015, 'NTS Korea (국세청)', '종합소득세'],
  cn: ['VAT (增值税)', 0.13, 0.01, 'STA China', 'Small Business Tax'],
  tw: ['VAT', 0.05, 0.01, 'NTA Taiwan', 'Business Tax'],
  hk: ['Bebas VAT', 0, 0.008, 'IRD Hong Kong', 'Profits Tax'],
  mo: ['Bebas VAT', 0, 0.005, 'DSF Macau', 'Complementary Tax'],
  mn: ['VAT', 0.10, 0.01, 'GDT Mongolia', 'Micro Income Tax'],
  kp: ['Turnover Tax', 0.05, 0.01, 'State Tax', 'State Levy'],
  in: ['GST', 0.18, 0.01, 'CBIC / ITD India', 'Composition Tax'],
  pk: ['GST', 0.18, 0.01, 'FBR Pakistan', 'Turnover Tax'],
  bd: ['VAT', 0.15, 0.01, 'NBR Bangladesh', 'SME Tax'],
  lk: ['VAT', 0.18, 0.01, 'IRD Sri Lanka', 'Income Tax'],
  np: ['VAT', 0.13, 0.01, 'IRD Nepal', 'Business Tax'],
  bt: ['BST', 0.05, 0.01, 'DRC Bhutan', 'BIT'],
  mv: ['GST', 0.08, 0.005, 'MIRA Maldives', 'BPT'],
  kz: ['VAT', 0.12, 0.01, 'SRC Kazakhstan', 'Simplified Tax'],
  uz: ['VAT', 0.12, 0.01, 'STC Uzbekistan', 'Turnover Tax'],
  kg: ['VAT', 0.12, 0.01, 'STS Kyrgyzstan', 'Unified Tax'],
  tj: ['VAT', 0.14, 0.01, 'Tax Committee TJ', 'Simplified Tax'],
  tm: ['VAT', 0.15, 0.01, 'State Tax TM', 'Turnover Tax'],
  af: ['BRT', 0.04, 0.01, 'ARD Afghanistan', 'Business Tax'],
  az: ['VAT', 0.18, 0.01, 'STS Azerbaijan', 'Simplified Tax'],
  ge: ['VAT', 0.18, 0.01, 'RS Georgia', 'Small Business 1%'],
  am: ['VAT', 0.20, 0.01, 'SRC Armenia', 'Turnover Tax'],
  // Timur Tengah
  sa: ['VAT', 0.15, 0, 'ZATCA Saudi Arabia', 'Zakat / Bebas PPh'],
  ae: ['VAT', 0.05, 0, 'FTA UAE', 'Bebas PPh UMKM'],
  bh: ['VAT', 0.10, 0, 'NBR Bahrain', 'Bebas PPh'],
  om: ['VAT', 0.05, 0, 'OTA Oman', 'Bebas PPh UMKM'],
  qa: ['Bebas VAT', 0, 0, 'GTA Qatar', 'Bebas Pajak'],
  kw: ['Bebas VAT', 0, 0, 'MOF Kuwait', 'Bebas Pajak'],
  jo: ['GST', 0.16, 0.01, 'ISTD Jordan', 'Income Tax'],
  tr: ['KDV', 0.20, 0.015, 'GİB Türkiye', 'Gelir Vergisi'],
  il: ['VAT', 0.18, 0.015, 'ITA Israel', 'Income Tax'],
  ps: ['VAT', 0.16, 0.01, 'PMOF Tax', 'Income Tax'],
  lb: ['VAT', 0.11, 0.01, 'MOF Lebanon', 'Income Tax'],
  ir: ['VAT', 0.10, 0.01, 'INTA Iran', 'Income Tax'],
  iq: ['Bebas VAT', 0, 0.01, 'GCT Iraq', 'Income Tax'],
  ye: ['GST', 0.05, 0.01, 'Tax Authority YE', 'Business Tax'],
  sy: ['CT', 0.05, 0.01, 'MOF Syria', 'Income Tax'],
  // Eropa
  de: ['MwSt', 0.19, 0.02, 'Finanzamt', 'Gewerbesteuer'],
  fr: ['TVA', 0.20, 0.02, 'DGFiP France', 'Micro-BIC'],
  gb: ['VAT', 0.20, 0.018, 'HMRC UK', 'Self-Assessment'],
  nl: ['BTW', 0.21, 0.02, 'Belastingdienst', 'Inkomstenbelasting'],
  be: ['BTW/TVA', 0.21, 0.02, 'FPS Finance BE', 'Bedrijfsbelasting'],
  it: ['IVA', 0.22, 0.018, 'Agenzia Entrate', 'Regime Forfettario'],
  es: ['IVA', 0.21, 0.018, 'AEAT España', 'IRPF Autónomo'],
  pt: ['IVA', 0.23, 0.018, 'AT Portugal', 'IRS Simplificado'],
  at: ['USt', 0.20, 0.02, 'BMF Österreich', 'Einkommensteuer'],
  ch: ['MWST', 0.081, 0.015, 'ESTV / AFC Swiss', 'Steuer'],
  li: ['MWST', 0.081, 0.012, 'Steuerverwaltung LI', 'Erwerbssteuer'],
  ie: ['VAT', 0.23, 0.018, 'Revenue Ireland', 'Income Tax'],
  lu: ['TVA', 0.17, 0.015, 'AED Luxembourg', 'Impôt Commercial'],
  dk: ['Moms', 0.25, 0.022, 'Skattestyrelsen', 'Skat'],
  se: ['Moms', 0.25, 0.022, 'Skatteverket', 'F-Skatt'],
  no: ['MVA', 0.25, 0.022, 'Skatteetaten', 'Skatt'],
  fi: ['ALV', 0.255, 0.02, 'Vero Finland', 'Tulovero'],
  is: ['VSK', 0.24, 0.02, 'Skatturinn', 'Tekjuskattur'],
  pl: ['VAT', 0.23, 0.015, 'KAS Polska', 'Ryczałt'],
  cz: ['DPH', 0.21, 0.015, 'FS Česko', 'Daň z příjmů'],
  sk: ['DPH', 0.23, 0.015, 'FS Slovensko', 'Daň z príjmu'],
  hu: ['ÁFA', 0.27, 0.015, 'NAV Hungary', 'KATA/SZJA'],
  ro: ['TVA', 0.19, 0.01, 'ANAF România', 'Impozit Micro 1%'],
  bg: ['ДДС', 0.20, 0.01, 'NRA Bulgaria', 'Patent Tax'],
  gr: ['ΦΠΑ', 0.24, 0.018, 'AADE Greece', 'Income Tax'],
  hr: ['PDV', 0.25, 0.015, 'Porezna Uprava', 'Paušalni Porez'],
  si: ['DDV', 0.22, 0.015, 'FURS Slovenia', 'Normiranci Tax'],
  ee: ['KM', 0.24, 0.015, 'EMTA Estonia', 'Ettevõtluskonto'],
  lv: ['PVN', 0.21, 0.015, 'VID Latvia', 'MUN Tax'],
  lt: ['PVM', 0.21, 0.015, 'VMI Lithuania', 'GPM'],
  cy: ['VAT', 0.19, 0.012, 'Tax Dept Cyprus', 'Income Tax'],
  mt: ['VAT', 0.18, 0.012, 'MTCA Malta', 'Income Tax'],
  rs: ['PDV', 0.20, 0.01, 'Poreska Uprava RS', 'Paušal'],
  ba: ['PDV', 0.17, 0.01, 'UINO BiH', 'Porez'],
  me: ['PDV', 0.21, 0.01, 'Poreska Uprava ME', 'Porez'],
  mk: ['DDV', 0.18, 0.01, 'PRO Macedonia', 'Income Tax'],
  al: ['TVSH', 0.20, 0.01, 'DPT Albania', 'Small Business Tax'],
  xk: ['TVSH', 0.18, 0.01, 'ATK Kosovo', 'Turnover Tax'],
  ua: ['ПДВ', 0.20, 0.01, 'STS Ukraine', 'Single Tax'],
  md: ['TVA', 0.20, 0.01, 'SFS Moldova', 'SME Tax'],
  by: ['НДС', 0.20, 0.01, 'MNS Belarus', 'Simplified Tax'],
  ru: ['НДС', 0.20, 0.015, 'FTS Russia (ФНС)', 'УСН / Налог'],
  ad: ['IGI', 0.045, 0.01, 'Tributs Andorra', 'IRPF'],
  mc: ['TVA', 0.20, 0, 'DSF Monaco', 'Bebas PPh'],
  sm: ['Monofase', 0.17, 0.01, 'Ufficio Tributario', 'IGR'],
  va: ['Bebas VAT', 0, 0, 'Vatican', 'Bebas Pajak'],
  gi: ['Bebas VAT', 0, 0.01, 'HM GoG Tax', 'Income Tax'],
  fo: ['MVG', 0.25, 0.018, 'TAKS Faroe', 'Income Tax'],
  gl: ['Bebas VAT', 0, 0.02, 'Aka Greenland', 'Income Tax'],
  sj: ['Bebas VAT', 0, 0.008, 'Skatteetaten SJ', 'Svalbard Tax'],
  gp: ['TVA', 0.085, 0.015, 'DGFiP DOM', 'Micro-BIC'],
  gf: ['Bebas VAT', 0, 0.015, 'DGFiP Guyane', 'Micro-BIC'],
  re: ['TVA', 0.085, 0.015, 'DGFiP Réunion', 'Micro-BIC'],
  // Amerika Utara, Tengah, Karibia & Selatan
  us: ['Sales Tax', 0.0825, 0.018, 'IRS / State Tax', 'Small Biz Tax'],
  ca: ['GST/HST', 0.13, 0.018, 'CRA Canada', 'Small Biz Tax'],
  mx: ['IVA', 0.16, 0.01, 'SAT México', 'RESICO'],
  br: ['ICMS/IBS', 0.17, 0.015, 'Receita Federal', 'Simples Nacional'],
  ar: ['IVA', 0.21, 0.015, 'ARCA Argentina', 'Monotributo'],
  cl: ['IVA', 0.19, 0.012, 'SII Chile', 'Pro-Pyme'],
  co: ['IVA', 0.19, 0.012, 'DIAN Colombia', 'Régimen Simple'],
  pe: ['IGV', 0.18, 0.01, 'SUNAT Perú', 'NRUS'],
  uy: ['IVA', 0.22, 0.012, 'DGI Uruguay', 'Monotributo'],
  ec: ['IVA', 0.15, 0.01, 'SRI Ecuador', 'RIMPE'],
  bo: ['IVA', 0.13, 0.01, 'SIN Bolivia', 'Régimen Simplif.'],
  py: ['IVA', 0.10, 0.01, 'DNIT Paraguay', 'IRE Simple'],
  ve: ['IVA', 0.16, 0.01, 'SENIAT Venezuela', 'ISLR'],
  pa: ['ITBMS', 0.07, 0.01, 'DGI Panamá', 'ISR'],
  cr: ['IVA', 0.13, 0.01, 'Hacienda CR', 'Régimen Simplif.'],
  gt: ['IVA', 0.12, 0.01, 'SAT Guatemala', 'Pequeño Contrib.'],
  sv: ['IVA', 0.13, 0.01, 'MH El Salvador', 'ISR'],
  hn: ['ISV', 0.15, 0.01, 'SAR Honduras', 'ISR'],
  ni: ['IVA', 0.15, 0.01, 'DGI Nicaragua', 'Cuota Fija'],
  bz: ['GST', 0.125, 0.01, 'BTS Belize', 'Business Tax'],
  do: ['ITBIS', 0.18, 0.01, 'DGII Dom. Rep.', 'RST'],
  pr: ['IVU', 0.115, 0.015, 'Hacienda PR', 'Income Tax'],
  jm: ['GCT', 0.15, 0.01, 'TAJ Jamaica', 'Income Tax'],
  bs: ['VAT', 0.10, 0, 'DIR Bahamas', 'Bebas PPh'],
  bb: ['VAT', 0.175, 0.01, 'BRA Barbados', 'Income Tax'],
  tt: ['VAT', 0.125, 0.01, 'IRD Trinidad', 'Business Levy'],
  ky: ['Bebas VAT', 0, 0, 'Cayman Islands', 'Bebas Pajak'],
  bm: ['Bebas VAT', 0, 0, 'Bermuda Tax', 'Bebas PPh'],
  aw: ['BBO', 0.07, 0.01, 'DIMP Aruba', 'Profit Tax'],
  cw: ['OB', 0.06, 0.01, 'Belastingdienst CW', 'Income Tax'],
  gy: ['VAT', 0.14, 0.01, 'GRA Guyana', 'Income Tax'],
  sr: ['BTW', 0.10, 0.01, 'Belastingdienst SR', 'Inkomstenbelasting'],
  cu: ['Sales Tax', 0.10, 0.01, 'ONAT Cuba', 'Impuesto Ventas'],
  ht: ['TCA', 0.10, 0.01, 'DGI Haïti', 'Impôt'],
  lc: ['VAT', 0.125, 0.01, 'IRD St. Lucia', 'Income Tax'],
  vc: ['VAT', 0.16, 0.01, 'IRD SVG', 'Income Tax'],
  gd: ['VAT', 0.15, 0.01, 'IRD Grenada', 'Income Tax'],
  ag: ['ABST', 0.15, 0, 'IRD Antigua', 'Bebas PPh'],
  dm: ['VAT', 0.15, 0.01, 'IRD Dominica', 'Income Tax'],
  kn: ['VAT', 0.17, 0, 'IRD St. Kitts', 'Bebas PPh'],
  // Oseania & Pasifik
  au: ['GST', 0.10, 0.018, 'ATO Australia', 'Small Biz Tax'],
  nz: ['GST', 0.15, 0.018, 'IRD New Zealand', 'Income Tax'],
  cx: ['Bebas GST', 0, 0.015, 'ATO Territory', 'Income Tax'],
  cc: ['Bebas GST', 0, 0.015, 'ATO Territory', 'Income Tax'],
  fj: ['VAT', 0.15, 0.01, 'FRCS Fiji', 'Income Tax'],
  pg: ['GST', 0.10, 0.01, 'IRC PNG', 'Income Tax'],
  ws: ['VAGST', 0.15, 0.01, 'MCR Samoa', 'Income Tax'],
  to: ['CT', 0.15, 0.01, 'MORC Tonga', 'Income Tax'],
  vu: ['VAT', 0.15, 0, 'DCIR Vanuatu', 'Bebas PPh'],
  sb: ['Sales Tax', 0.10, 0.01, 'IRD Solomon', 'Income Tax'],
  ck: ['VAT', 0.15, 0.01, 'MFEM Cook Isl.', 'Income Tax'],
  nc: ['TGC', 0.11, 0.012, 'DSF New Caledonia', 'Impôt'],
  pf: ['TVA', 0.16, 0.01, 'DICP Polynesia', 'CST'],
  gu: ['GRT', 0.05, 0.012, 'DRT Guam', 'Income Tax'],
  mp: ['BGRT', 0.05, 0.012, 'DRT CNMI', 'Income Tax'],
  as: ['Excise', 0.05, 0.01, 'AS Tax Office', 'Income Tax'],
  pw: ['PGST', 0.10, 0.01, 'BRTA Palau', 'Business Tax'],
  fm: ['GRT', 0.03, 0.01, 'FSM Customs/Tax', 'Gross Tax'],
  mh: ['GRT', 0.03, 0.01, 'MOF Marshall', 'Gross Tax'],
  tv: ['TCT', 0.07, 0.01, 'Tuvalu Revenue', 'Income Tax'],
  ki: ['VAT', 0.125, 0.01, 'MFED Kiribati', 'Income Tax'],
  nr: ['Bebas VAT', 0, 0.01, 'Nauru Revenue', 'Business Tax'],
  nu: ['NCT', 0.125, 0.01, 'Niue Tax', 'Income Tax'],
  fk: ['Bebas VAT', 0, 0.01, 'FIG Taxation', 'Income Tax'],
  aq: ['Bebas VAT', 0, 0, 'Antarctic Treaty', 'Bebas Pajak'],
  // Afrika
  eg: ['VAT', 0.14, 0.01, 'ETA Egypt', 'SME Tax'],
  za: ['VAT', 0.15, 0.01, 'SARS South Africa', 'Turnover Tax'],
  ma: ['TVA', 0.20, 0.01, 'DGI Maroc', 'Auto-Entrepreneur'],
  eh: ['TVA', 0.20, 0.01, 'DGI', 'Auto-Entrepreneur'],
  dz: ['TVA', 0.19, 0.01, 'DGI Algérie', 'IFU'],
  tn: ['TVA', 0.19, 0.01, 'DGI Tunisie', 'Forfaitaire'],
  ly: ['Bebas VAT', 0, 0.01, 'Tax Authority LY', 'Income Tax'],
  sd: ['VAT', 0.17, 0.01, 'Tax Chamber SD', 'Business Tax'],
  mr: ['TVA', 0.16, 0.01, 'DGI Mauritanie', 'IMF'],
  ng: ['VAT', 0.075, 0.01, 'FIRS Nigeria', 'SME Tax'],
  gh: ['VAT', 0.15, 0.01, 'GRA Ghana', 'Flat Rate Tax'],
  ke: ['VAT', 0.16, 0.01, 'KRA Kenya', 'Turnover Tax'],
  tz: ['VAT', 0.18, 0.01, 'TRA Tanzania', 'Presumptive Tax'],
  ug: ['VAT', 0.18, 0.01, 'URA Uganda', 'Presumptive Tax'],
  et: ['VAT', 0.15, 0.01, 'MOR Ethiopia', 'Turnover Tax'],
  rw: ['VAT', 0.18, 0.01, 'RRA Rwanda', 'Flat Tax'],
  bi: ['TVA', 0.18, 0.01, 'OBR Burundi', 'Impôt'],
  sn: ['TVA', 0.18, 0.01, 'DGID Sénégal', 'CGU'],
  ci: ['TVA', 0.18, 0.01, 'DGI Côte d\'Ivoire', 'Taxe Micro'],
  ml: ['TVA', 0.18, 0.01, 'DGI Mali', 'Impôt Synthétique'],
  bf: ['TVA', 0.18, 0.01, 'DGI Burkina', 'CME'],
  ne: ['TVA', 0.19, 0.01, 'DGI Niger', 'Impôt Synthétique'],
  tg: ['TVA', 0.18, 0.01, 'OTR Togo', 'TPU'],
  bj: ['TVA', 0.18, 0.01, 'DGI Bénin', 'TPS'],
  cm: ['TVA', 0.1925, 0.01, 'DGI Cameroun', 'Impôt Libératoire'],
  ga: ['TVA', 0.18, 0.01, 'DGI Gabon', 'Impôt Synthétique'],
  cg: ['TVA', 0.18, 0.01, 'DGID Congo', 'Impôt Forfaitaire'],
  cd: ['TVA', 0.16, 0.01, 'DGI RD Congo', 'Impôt Micro'],
  td: ['TVA', 0.18, 0.01, 'DGI Tchad', 'IGL'],
  cf: ['TVA', 0.19, 0.01, 'DGID RCA', 'Impôt Synthétique'],
  gq: ['TVA', 0.15, 0.01, 'DGI Eq. Guinea', 'Minimum Tax'],
  gn: ['TVA', 0.18, 0.01, 'DNI Guinée', 'TPU'],
  gw: ['IGV', 0.19, 0.01, 'DGCI Guinea-Bissau', 'Impôt'],
  sl: ['GST', 0.15, 0.01, 'NRA Sierra Leone', 'Micro Tax'],
  lr: ['GST', 0.10, 0.01, 'LRA Liberia', 'Turnover Tax'],
  gm: ['VAT', 0.15, 0.01, 'GRA Gambia', 'Turnover Tax'],
  cv: ['IVA', 0.15, 0.01, 'DNRE Cabo Verde', 'REMPE'],
  ao: ['IVA', 0.14, 0.01, 'AGT Angola', 'Regime Simplif.'],
  na: ['VAT', 0.15, 0.01, 'NamRA Namibia', 'Income Tax'],
  bw: ['VAT', 0.14, 0.01, 'BURS Botswana', 'Income Tax'],
  sz: ['VAT', 0.15, 0.01, 'ERS Eswatini', 'Income Tax'],
  ls: ['VAT', 0.15, 0.01, 'RSL Lesotho', 'Income Tax'],
  zm: ['VAT', 0.16, 0.01, 'ZRA Zambia', 'Turnover Tax'],
  zw: ['VAT', 0.15, 0.01, 'ZIMRA Zimbabwe', 'Presumptive Tax'],
  mz: ['IVA', 0.16, 0.01, 'AT Moçambique', 'ISPC'],
  mw: ['VAT', 0.165, 0.01, 'MRA Malawi', 'Turnover Tax'],
  mg: ['TVA', 0.20, 0.01, 'DGI Madagascar', 'Impôt Synthétique'],
  mu: ['VAT', 0.15, 0.01, 'MRA Mauritius', 'Income Tax'],
  sc: ['VAT', 0.15, 0.01, 'SRC Seychelles', 'Business Tax'],
  km: ['CT', 0.10, 0.01, 'AGID Comoros', 'Impôt'],
  st: ['IVA', 0.15, 0.01, 'DGI São Tomé', 'Impôt'],
  dj: ['TVA', 0.10, 0.01, 'DGI Djibouti', 'Patente'],
  so: ['Sales Tax', 0.05, 0.01, 'MOF Somalia', 'Business Tax'],
  er: ['Sales Tax', 0.05, 0.01, 'IRD Eritrea', 'Business Tax'],
  ss: ['Sales Tax', 0.18, 0.01, 'NRA South Sudan', 'Business Tax']
};

export function formatTaxPct(rate) {
  const pct = (Number(rate) || 0) * 100;
  if (pct <= 0) return '0%';
  const rounded = Math.round(pct * 100) / 100;
  return `${String(rounded).replace('.', ',')}%`;
}

export function getCountryTaxInfo(countryCode = 'id') {
  const cc = (countryCode || 'id').toLowerCase();
  const row = COUNTRY_TAX_RATES[cc] || ['VAT', 0.15, 0.01, 'Local Tax Office', 'Business Tax'];
  const vatName = row[0];
  const vatRate = row[1];
  const incomeTaxRate = row[2];
  const taxAuthority = row[3];
  const incomeTaxName = row[4];
  const vatPctText = formatTaxPct(vatRate);
  const vatLabel = vatRate > 0 ? `${vatName} ${vatPctText}` : `${vatName} (0%)`;
  return {
    vatName,
    vatRate,
    vatPctText,
    vatLabel,
    incomeTaxRate,
    incomeTaxPctText: formatTaxPct(incomeTaxRate),
    incomeTaxName,
    taxAuthority
  };
}

// Country -> Currency Metadata [code, symbol, decimals, name]
const CC_CURR_RAW = {
  id: ['IDR', 'Rp', 0, 'Rupiah'],
  sg: ['SGD', 'S$', 2, 'Dolar Singapura'],
  my: ['MYR', 'RM', 2, 'Ringgit Malaysia'],
  bn: ['BND', 'B$', 2, 'Dolar Brunei'],
  tl: ['USD', '$', 2, 'Dolar AS'],
  th: ['THB', '฿', 0, 'Baht Thailand'],
  mm: ['MMK', 'K', 0, 'Kyat Myanmar'],
  la: ['LAK', '₭', 0, 'Kip Laos'],
  kh: ['KHR', '៛', 0, 'Riel Kamboja'],
  vn: ['VND', '₫', 0, 'Dong Vietnam'],
  ph: ['PHP', '₱', 0, 'Peso Filipina'],
  bd: ['BDT', '৳', 0, 'Taka Bangladesh'],
  in: ['INR', '₹', 0, 'Rupee India'],
  pk: ['PKR', '₨', 0, 'Rupee Pakistan'],
  ir: ['IRR', '﷼', 0, 'Rial Iran'],
  iq: ['IQD', 'IQD ', 0, 'Dinar Irak'],
  kw: ['KWD', 'KD ', 2, 'Dinar Kuwait'],
  jo: ['JOD', 'JD ', 2, 'Dinar Yordania'],
  sa: ['SAR', 'SAR ', 2, 'Riyal Arab Saudi'],
  ae: ['AED', 'AED ', 2, 'Dirham UEA'],
  qa: ['QAR', 'QR ', 2, 'Riyal Qatar'],
  bh: ['BHD', 'BD ', 2, 'Dinar Bahrain'],
  om: ['OMR', 'OMR ', 2, 'Rial Oman'],
  ye: ['YER', 'YER ', 0, 'Rial Yaman'],
  cn: ['CNY', '¥', 2, 'Yuan Tiongkok'],
  hk: ['HKD', 'HK$', 2, 'Dolar Hong Kong'],
  mo: ['MOP', 'MOP$', 2, 'Pataca Makau'],
  tw: ['TWD', 'NT$', 0, 'Dolar Taiwan'],
  kr: ['KRW', '₩', 0, 'Won Korea'],
  jp: ['JPY', '¥', 0, 'Yen Jepang'],
  kz: ['KZT', '₸', 0, 'Tenge Kazakhstan'],
  kg: ['KGS', 'с', 0, 'Som Kirgizstan'],
  uz: ['UZS', 'soʻm ', 0, 'Som Uzbekistan'],
  tm: ['TMT', 'm', 2, 'Manat Turkmenistan'],
  tj: ['TJS', 'SM ', 2, 'Somoni Tajikistan'],
  af: ['AFN', 'AFN ', 0, 'Afghani'],
  np: ['NPR', 'Rs ', 0, 'Rupee Nepal'],
  bt: ['BTN', 'Nu.', 0, 'Ngultrum Bhutan'],
  lk: ['LKR', 'Rs ', 0, 'Rupee Sri Lanka'],
  mv: ['MVR', 'Rf ', 2, 'Rufiyaa Maladewa'],
  sy: ['SYP', '£S', 0, 'Pound Suriah'],
  lb: ['LBP', 'LBP ', 0, 'Pound Lebanon'],
  ps: ['ILS', '₪', 2, 'Shekel'],
  il: ['ILS', '₪', 2, 'Shekel Baru'],
  az: ['AZN', '₼', 2, 'Manat Azerbaijan'],
  ge: ['GEL', '₾', 2, 'Lari Georgia'],
  am: ['AMD', '֏', 0, 'Dram Armenia'],
  mn: ['MNT', '₮', 0, 'Tugrik Mongolia'],
  kp: ['KPW', '₩', 0, 'Won Korut'],
  cx: ['AUD', 'A$', 2, 'Dolar Australia'],
  cc: ['AUD', 'A$', 2, 'Dolar Australia'],
  tr: ['TRY', '₺', 2, 'Lira Turki'],
  // Europe (EUR & non-EUR)
  de: ['EUR', '€', 2, 'Euro'],
  fr: ['EUR', '€', 2, 'Euro'],
  it: ['EUR', '€', 2, 'Euro'],
  es: ['EUR', '€', 2, 'Euro'],
  pt: ['EUR', '€', 2, 'Euro'],
  nl: ['EUR', '€', 2, 'Euro'],
  be: ['EUR', '€', 2, 'Euro'],
  at: ['EUR', '€', 2, 'Euro'],
  ie: ['EUR', '€', 2, 'Euro'],
  fi: ['EUR', '€', 2, 'Euro'],
  gr: ['EUR', '€', 2, 'Euro'],
  cy: ['EUR', '€', 2, 'Euro'],
  sk: ['EUR', '€', 2, 'Euro'],
  si: ['EUR', '€', 2, 'Euro'],
  hr: ['EUR', '€', 2, 'Euro'],
  ee: ['EUR', '€', 2, 'Euro'],
  lv: ['EUR', '€', 2, 'Euro'],
  lt: ['EUR', '€', 2, 'Euro'],
  lu: ['EUR', '€', 2, 'Euro'],
  mt: ['EUR', '€', 2, 'Euro'],
  mc: ['EUR', '€', 2, 'Euro'],
  ad: ['EUR', '€', 2, 'Euro'],
  va: ['EUR', '€', 2, 'Euro'],
  sm: ['EUR', '€', 2, 'Euro'],
  me: ['EUR', '€', 2, 'Euro'],
  xk: ['EUR', '€', 2, 'Euro'],
  gp: ['EUR', '€', 2, 'Euro'],
  gf: ['EUR', '€', 2, 'Euro'],
  re: ['EUR', '€', 2, 'Euro'],
  gb: ['GBP', '£', 2, 'Pound Sterling'],
  gi: ['GIP', '£', 2, 'Pound Gibraltar'],
  fk: ['FKP', '£', 2, 'Pound Falkland'],
  ch: ['CHF', 'CHF ', 2, 'Franc Swiss'],
  li: ['CHF', 'CHF ', 2, 'Franc Swiss'],
  dk: ['DKK', 'kr ', 2, 'Krone Denmark'],
  fo: ['DKK', 'kr ', 2, 'Krone Denmark'],
  gl: ['DKK', 'kr ', 2, 'Krone Denmark'],
  se: ['SEK', 'kr ', 2, 'Krona Swedia'],
  no: ['NOK', 'kr ', 2, 'Krone Norwegia'],
  sj: ['NOK', 'kr ', 2, 'Krone Norwegia'],
  is: ['ISK', 'kr ', 0, 'Króna Islandia'],
  pl: ['PLN', 'zł ', 2, 'Złoty Polandia'],
  cz: ['CZK', 'Kč ', 0, 'Koruna Ceko'],
  hu: ['HUF', 'Ft ', 0, 'Forint Hungaria'],
  ro: ['RON', 'lei ', 2, 'Leu Rumania'],
  bg: ['BGN', 'лв ', 2, 'Lev Bulgaria'],
  rs: ['RSD', 'RSD ', 0, 'Dinar Serbia'],
  mk: ['MKD', 'MKD ', 0, 'Denar Makedonia'],
  al: ['ALL', 'ALL ', 0, 'Lek Albania'],
  ba: ['BAM', 'KM ', 2, 'Mark Bosnia'],
  ua: ['UAH', '₴', 2, 'Hryvnia Ukraina'],
  md: ['MDL', 'MDL ', 2, 'Leu Moldova'],
  by: ['BYN', 'Br ', 2, 'Rubel Belarus'],
  ru: ['RUB', '₽', 0, 'Rubel Rusia'],
  // Africa
  eg: ['EGP', 'E£', 2, 'Pound Mesir'],
  ma: ['MAD', 'DH ', 2, 'Dirham Maroko'],
  eh: ['MAD', 'DH ', 2, 'Dirham Maroko'],
  dz: ['DZD', 'DA ', 0, 'Dinar Aljazair'],
  tn: ['TND', 'DT ', 2, 'Dinar Tunisia'],
  ly: ['LYD', 'LD ', 2, 'Dinar Libya'],
  sd: ['SDG', 'SDG ', 0, 'Pound Sudan'],
  mr: ['MRU', 'MRU ', 2, 'Ouguiya Mauritania'],
  ng: ['NGN', '₦', 0, 'Naira Nigeria'],
  gh: ['GHS', 'GH₵', 2, 'Cedi Ghana'],
  ci: ['XOF', 'CFA ', 0, 'Franc CFA'],
  sn: ['XOF', 'CFA ', 0, 'Franc CFA'],
  ml: ['XOF', 'CFA ', 0, 'Franc CFA'],
  bf: ['XOF', 'CFA ', 0, 'Franc CFA'],
  ne: ['XOF', 'CFA ', 0, 'Franc CFA'],
  gw: ['XOF', 'CFA ', 0, 'Franc CFA'],
  tg: ['XOF', 'CFA ', 0, 'Franc CFA'],
  bj: ['XOF', 'CFA ', 0, 'Franc CFA'],
  gn: ['GNF', 'FG ', 0, 'Franc Guinea'],
  sl: ['SLE', 'Le ', 2, 'Leone'],
  lr: ['LRD', 'L$', 0, 'Dolar Liberia'],
  gm: ['GMD', 'D ', 2, 'Dalasi Gambia'],
  cv: ['CVE', 'Esc ', 0, 'Escudo'],
  ke: ['KES', 'KSh ', 0, 'Shilling Kenya'],
  tz: ['TZS', 'TSh ', 0, 'Shilling Tanzania'],
  ug: ['UGX', 'USh ', 0, 'Shilling Uganda'],
  et: ['ETB', 'Br ', 2, 'Birr Ethiopia'],
  rw: ['RWF', 'RF ', 0, 'Franc Rwanda'],
  bi: ['BIF', 'FBu ', 0, 'Franc Burundi'],
  so: ['SOS', 'SOS ', 0, 'Shilling Somalia'],
  dj: ['DJF', 'Fdj ', 0, 'Franc Djibouti'],
  er: ['ERN', 'Nfk ', 2, 'Nakfa Eritrea'],
  ss: ['SSP', 'SSP ', 0, 'Pound Sudan Selatan'],
  mg: ['MGA', 'Ar ', 0, 'Ariary Madagaskar'],
  mu: ['MUR', 'Rs ', 2, 'Rupee Mauritius'],
  km: ['KMF', 'CF ', 0, 'Franc Komoro'],
  sc: ['SCR', 'SR ', 2, 'Rupee Seychelles'],
  mw: ['MWK', 'MK ', 0, 'Kwacha Malawi'],
  mz: ['MZN', 'MT ', 2, 'Metical Mozambik'],
  zm: ['ZMW', 'ZK ', 2, 'Kwacha Zambia'],
  zw: ['USD', '$', 2, 'Dolar AS'],
  cd: ['CDF', 'FC ', 0, 'Franc Kongo'],
  cg: ['XAF', 'FCFA ', 0, 'Franc CFA'],
  cm: ['XAF', 'FCFA ', 0, 'Franc CFA'],
  ga: ['XAF', 'FCFA ', 0, 'Franc CFA'],
  gq: ['XAF', 'FCFA ', 0, 'Franc CFA'],
  td: ['XAF', 'FCFA ', 0, 'Franc CFA'],
  cf: ['XAF', 'FCFA ', 0, 'Franc CFA'],
  st: ['STN', 'Db ', 2, 'Dobra'],
  ao: ['AOA', 'Kz ', 0, 'Kwanza Angola'],
  za: ['ZAR', 'R ', 2, 'Rand Afrika Selatan'],
  na: ['NAD', 'N$', 2, 'Dolar Namibia'],
  bw: ['BWP', 'P ', 2, 'Pula Botswana'],
  sz: ['SZL', 'E ', 2, 'Lilangeni'],
  ls: ['LSL', 'L ', 2, 'Loti'],
  // Americas
  us: ['USD', '$', 2, 'Dolar AS'],
  pr: ['USD', '$', 2, 'Dolar AS'],
  sv: ['USD', '$', 2, 'Dolar AS'],
  ec: ['USD', '$', 2, 'Dolar AS'],
  as: ['USD', '$', 2, 'Dolar AS'],
  pw: ['USD', '$', 2, 'Dolar AS'],
  fm: ['USD', '$', 2, 'Dolar AS'],
  mh: ['USD', '$', 2, 'Dolar AS'],
  gu: ['USD', '$', 2, 'Dolar AS'],
  mp: ['USD', '$', 2, 'Dolar AS'],
  aq: ['USD', '$', 2, 'Dolar AS'],
  ca: ['CAD', 'C$', 2, 'Dolar Kanada'],
  mx: ['MXN', 'MX$', 2, 'Peso Meksiko'],
  gt: ['GTQ', 'Q', 2, 'Quetzal'],
  bz: ['BZD', 'BZ$', 2, 'Dolar Belize'],
  hn: ['HNL', 'L ', 2, 'Lempira'],
  ni: ['NIO', 'C$', 2, 'Córdoba'],
  cr: ['CRC', '₡', 0, 'Colón'],
  pa: ['PAB', 'B/.', 2, 'Balboa (USD)'],
  cu: ['CUP', 'CUP ', 2, 'Peso Kuba'],
  jm: ['JMD', 'J$', 0, 'Dolar Jamaika'],
  ht: ['HTG', 'G ', 0, 'Gourde'],
  do: ['DOP', 'RD$', 2, 'Peso Dominika'],
  bs: ['BSD', 'B$', 2, 'Dolar Bahama'],
  bm: ['BMD', 'BD$', 2, 'Dolar Bermuda'],
  ky: ['KYD', 'CI$', 2, 'Dolar Cayman'],
  tt: ['TTD', 'TT$', 2, 'Dolar Trinidad'],
  bb: ['BBD', 'Bds$', 2, 'Dolar Barbados'],
  lc: ['XCD', 'EC$', 2, 'Dolar Karibia Timur'],
  vc: ['XCD', 'EC$', 2, 'Dolar Karibia Timur'],
  gd: ['XCD', 'EC$', 2, 'Dolar Karibia Timur'],
  ag: ['XCD', 'EC$', 2, 'Dolar Karibia Timur'],
  dm: ['XCD', 'EC$', 2, 'Dolar Karibia Timur'],
  kn: ['XCD', 'EC$', 2, 'Dolar Karibia Timur'],
  aw: ['AWG', 'Afl ', 2, 'Florin Aruba'],
  cw: ['ANG', 'NAf ', 2, 'Gulden Curaçao'],
  co: ['COP', 'COP ', 0, 'Peso Kolombia'],
  ve: ['VES', 'Bs.', 2, 'Bolívar'],
  gy: ['GYD', 'GY$', 0, 'Dolar Guyana'],
  sr: ['SRD', 'SR$', 2, 'Dolar Suriname'],
  pe: ['PEN', 'S/', 2, 'Sol Peru'],
  br: ['BRL', 'R$', 2, 'Real Brasil'],
  bo: ['BOB', 'Bs ', 2, 'Boliviano'],
  py: ['PYG', '₲', 0, 'Guaraní'],
  cl: ['CLP', 'CLP$', 0, 'Peso Chili'],
  ar: ['ARS', 'AR$', 0, 'Peso Argentina'],
  uy: ['UYU', '$U', 2, 'Peso Uruguay'],
  // Oceania
  au: ['AUD', 'A$', 2, 'Dolar Australia'],
  tv: ['AUD', 'A$', 2, 'Dolar Australia'],
  ki: ['AUD', 'A$', 2, 'Dolar Australia'],
  nr: ['AUD', 'A$', 2, 'Dolar Australia'],
  nz: ['NZD', 'NZ$', 2, 'Dolar Selandia Baru'],
  ck: ['NZD', 'NZ$', 2, 'Dolar Selandia Baru'],
  nu: ['NZD', 'NZ$', 2, 'Dolar Selandia Baru'],
  pg: ['PGK', 'K ', 2, 'Kina'],
  fj: ['FJD', 'FJ$', 2, 'Dolar Fiji'],
  sb: ['SBD', 'SI$', 2, 'Dolar Solomon'],
  vu: ['VUV', 'VT ', 0, 'Vatu'],
  nc: ['XPF', 'CFP ', 0, 'Franc CFP'],
  pf: ['XPF', 'CFP ', 0, 'Franc CFP'],
  ws: ['WST', 'WS$', 2, 'Tala'],
  to: ['TOP', 'T$', 2, 'Paʻanga']
};

// Realistic World Dining & Living Cost-of-Living Multiplier vs Indonesia (1.0x = Rp 20.000 meal / Rp 22.000 Roujiamo Sapi)
// Calibrated to actual street-food & restaurant dining costs in 2026:
// - Indonesia: 1.0x -> Warteg Rp 20.000, Roujiamo Sapi Rp 22.000
// - Germany (Berlin ~10.5x, Munich ~12.2x): Meal €12-€15, Roujiamo Sapi €13.5-€16, Kambing €16-€20 (up to €25+!)
// - USA: 11.5x -> Meal $14.20, Roujiamo Sapi $15.60
// - Switzerland: 16.0x -> Meal CHF 17.40, Roujiamo Sapi CHF 19.10
// - UK: 11.5x -> Meal £11.10, Roujiamo Sapi £12.25
// - Singapore: 5.5x -> Meal S$8.80, Roujiamo Sapi S$9.70
// - Japan: 5.4x -> Meal ¥1.000, Roujiamo Sapi ¥1.100
// - Malaysia: 2.0x -> Meal RM 10.40, Roujiamo Sapi RM 11.40
export const REAL_COST_INDEX = {
  id: 1.0,
  // Southeast Asia
  vn: 0.90, kh: 0.95, la: 0.90, mm: 0.80, ph: 1.20, th: 1.60, my: 2.00, tl: 1.45, bn: 3.10, sg: 5.50,
  // South & Central Asia
  in: 0.85, bd: 0.80, pk: 0.78, np: 0.82, lk: 0.90, af: 0.75, mv: 2.60,
  uz: 0.95, kg: 0.90, tj: 0.85, kz: 1.50, mn: 1.35,
  // East Asia
  cn: 2.40, tw: 3.30, kr: 5.20, jp: 5.40, hk: 6.80, mo: 6.20,
  // Middle East
  ir: 1.05, iq: 1.65, tr: 2.40, jo: 3.10, lb: 2.40, sa: 4.60, om: 4.80, bh: 5.00, kw: 5.80, ae: 7.20, qa: 7.40, il: 9.80,
  // Europe
  ua: 1.30, md: 1.35, by: 1.50, ru: 2.10, al: 2.80, mk: 2.70, ba: 2.90, rs: 3.20, bg: 3.40, ro: 3.80,
  hu: 4.40, pl: 4.80, cz: 5.20, sk: 5.80, hr: 6.40, si: 6.80, lt: 5.90, lv: 6.00, ee: 6.50,
  pt: 6.80, gr: 6.90, cy: 7.40, mt: 7.50, es: 7.80, it: 8.80,
  at: 10.20, de: 10.50, be: 10.60, fr: 10.80, nl: 11.00, fi: 10.80, se: 11.20, ie: 11.60, gb: 11.50,
  dk: 12.60, lu: 12.80, no: 14.20, is: 15.00, li: 15.50, ch: 16.00, mc: 15.50,
  // Americas & Oceania
  mx: 2.80, co: 2.10, pe: 2.20, br: 2.70, ar: 2.50, cl: 3.80, uy: 4.50, cr: 3.90, pa: 4.10,
  ca: 9.80, us: 11.50, nz: 9.40, au: 10.20,
  // Africa
  eg: 0.90, ng: 1.00, ke: 1.30, gh: 1.20, ma: 2.00, za: 2.60, dz: 1.20, tn: 1.40
};

// Real 2026 Monthly Minimum Wage (UMR) in LOCAL currency (from the-driver-2 UMR_LOKAL_SERI[2026])
const UMR_2026_LOCAL = {
  sg: 1900, my: 1750, bn: 720, tl: 140, th: 10600, vn: 5200000, ph: 18500, kh: 865000, la: 2750000, mm: 205000,
  jp: 212000, kr: 2150000, cn: 2820, tw: 29500, hk: 9000, mo: 7400, mn: 840000,
  in: 19200, bd: 14500, pk: 40000, lk: 29000, np: 19500, kz: 100000, uz: 1380000,
  sa: 4400, ae: 4700, qa: 2800, kw: 275, bh: 360, om: 360, jo: 300, tr: 26000, il: 6500,
  de: 2340, fr: 1850, nl: 2260, be: 2170, at: 2120, it: 1650, es: 1430, pt: 1065, ie: 2360, fi: 2260,
  gr: 1070, pl: 4850, cz: 22000, hu: 315000, ro: 4300, bg: 1150, hr: 1030, si: 1330, sk: 860, lu: 2720,
  gb: 2197, ch: 4350, dk: 22600, se: 26600, no: 38900, is: 475000, ru: 36000, ua: 8600,
  us: 2520, ca: 3100, mx: 8900, br: 1621, ar: 385000, cl: 555000, co: 1520000, pe: 1180,
  au: 4260, nz: 4220,
  eg: 7500, ma: 3380, za: 5680, ng: 75000, ke: 17500
};

// Local Bank & Digital Payment Branding per Country
const LOCAL_FINANCE_BRAND = {
  id: { bankName: 'Bank BCA / BRI / Mandiri', ewalletName: 'DANA', ewalletIcon: '💙', cashIcon: '💵', deliveryBrands: ['Gojek', 'Grab', 'ShopeeFood'] },
  de: { bankName: 'Deutsche Bank / Sparkasse', ewalletName: 'GiroPay', ewalletIcon: '💳', cashIcon: '💶', deliveryBrands: ['Lieferando', 'Wolt', 'Uber Eats'] },
  fr: { bankName: 'BNP Paribas', ewalletName: 'Carte', ewalletIcon: '💳', cashIcon: '💶', deliveryBrands: ['Uber Eats', 'Deliveroo', 'Just Eat'] },
  nl: { bankName: 'ING / ABN AMRO', ewalletName: 'iDEAL', ewalletIcon: '💳', cashIcon: '💶', deliveryBrands: ['Thuisbezorgd', 'Uber Eats', 'Wolt'] },
  it: { bankName: 'UniCredit / Intesa', ewalletName: 'Satispay', ewalletIcon: '💳', cashIcon: '💶', deliveryBrands: ['Glovo', 'Deliveroo', 'Just Eat'] },
  es: { bankName: 'Banco Santander', ewalletName: 'Bizum', ewalletIcon: '💳', cashIcon: '💶', deliveryBrands: ['Glovo', 'Uber Eats', 'Just Eat'] },
  at: { bankName: 'Erste Bank', ewalletName: 'EPS/Card', ewalletIcon: '💳', cashIcon: '💶', deliveryBrands: ['Lieferando', 'Wolt', 'Foodora'] },
  gb: { bankName: 'Barclays / Monzo', ewalletName: 'Card/Pay', ewalletIcon: '💳', cashIcon: '💷', deliveryBrands: ['Deliveroo', 'Uber Eats', 'Just Eat'] },
  ch: { bankName: 'UBS / PostFinance', ewalletName: 'TWINT', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['Just Eat', 'Uber Eats', 'Smood'] },
  us: { bankName: 'Chase / Bank of America', ewalletName: 'ApplePay', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['DoorDash', 'Uber Eats', 'Grubhub'] },
  ca: { bankName: 'RBC / TD Bank', ewalletName: 'Interac', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['Uber Eats', 'DoorDash', 'Skip'] },
  au: { bankName: 'CommBank / ANZ', ewalletName: 'PayID', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['Uber Eats', 'DoorDash', 'Menulog'] },
  jp: { bankName: 'MUFG / SMBC', ewalletName: 'PayPay', ewalletIcon: '💳', cashIcon: '💴', deliveryBrands: ['Uber Eats', 'Demae-can', 'Wolt'] },
  kr: { bankName: 'KB Kookmin / Shinhan', ewalletName: 'KakaoPay', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['Baemin', 'Coupang Eats', 'Yogiyo'] },
  cn: { bankName: 'ICBC / Bank of China', ewalletName: 'Alipay', ewalletIcon: '💳', cashIcon: '💴', deliveryBrands: ['Meituan', 'Ele.me', 'JD Now'] },
  sg: { bankName: 'DBS / OCBC', ewalletName: 'PayNow', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['GrabFood', 'Foodpanda', 'Deliveroo'] },
  my: { bankName: 'Maybank / CIMB', ewalletName: 'TnG Pay', ewalletIcon: '💙', cashIcon: '💵', deliveryBrands: ['GrabFood', 'Foodpanda', 'ShopeeFood'] },
  th: { bankName: 'Kasikorn / SCB', ewalletName: 'PromptPay', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['GrabFood', 'LINE MAN', 'Foodpanda'] },
  sa: { bankName: 'Al Rajhi Bank', ewalletName: 'mada Pay', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['HungerStation', 'Jahez', 'Talabat'] },
  ae: { bankName: 'Emirates NBD', ewalletName: 'ApplePay', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['Talabat', 'Deliveroo', 'Careem'] }
};

export const INDONESIAN_BANKS = [
  { id: 'bca', name: 'Bank BCA', color: '#1d4ed8', desc: 'Tarik tunai DANA/ATM selalu GRATIS Rp 0 & QRIS instan' },
  { id: 'bri', name: 'Bank BRI', color: '#0369a1', desc: 'Diskon bunga KUR -2% & akses KUR Mikro longgar s.d. SLIK Kol 3' },
  { id: 'mandiri', name: 'Bank Mandiri', color: '#b45309', desc: 'Bunga Deposito tinggi (0,35%/hari) & spread Valas hemat (0,8%)' },
  { id: 'jago', name: 'Bank Jago Digital', color: '#7c3aed', desc: 'Kantong Tabungan Khusus otomatis berbunga +0,18%/hari' }
];

export const VALAS_CATALOG = [
  { code: 'USD', name: 'Dolar AS', symbol: '$', flag: '🇺🇸', baseRate: 18495, lot: 10 },
  { code: 'EUR', name: 'Euro Eropa', symbol: '€', flag: '🇪🇺', baseRate: 19655, lot: 10 },
  { code: 'SGD', name: 'Dolar Singapura', symbol: 'S$', flag: '🇸🇬', baseRate: 14219, lot: 10 },
  { code: 'JPY', name: 'Yen Jepang', symbol: '¥', flag: '🇯🇵', baseRate: 113.83, lot: 1000 },
  { code: 'SAR', name: 'Riyal Saudi', symbol: 'SAR ', flag: '🇸🇦', baseRate: 4929, lot: 50 }
];

export const SLIK_LABELS = {
  1: { kol: 1, name: 'Kol 1 (Lancar)', color: '#4ade80', desc: 'Riwayat kredit bersih — bunga KUR & limit PayLater maksimal!' },
  2: { kol: 2, name: 'Kol 2 (DPK)', color: '#fde047', desc: 'Ada tagihan menunggak ringan — segera lunasi biar kembali Kol 1' },
  3: { kol: 3, name: 'Kol 3 (Kurang Lancar)', color: '#fb923c', desc: 'Pengajuan KUR baru dibatasi sampai tagihan dibayar' },
  4: { kol: 4, name: 'Kol 4 (Diragukan)', color: '#f87171', desc: 'Limit PayLater dibekukan sementara' },
  5: { kol: 5, name: 'Kol 5 (Macet)', color: '#ef4444', desc: 'Blacklist kredit sementara — lunasi tagihan untuk pemulihan SLIK' }
};

// Expensive metro cities get an extra real-world local premium (e.g., Munich, Zurich, NYC, London, Tokyo, Paris, Dubai)
function getCityPremium(cityName = '', districtName = '') {
  const txt = `${cityName} ${districtName}`.toLowerCase();
  if (/münchen|munich|bayern|zurich|zürich|geneva|genève|manhattan|new york|san francisco|london|monaco/.test(txt)) return 1.18;
  if (/paris|tokyo|shibuya|shinjuku|dubai|singapore|hong kong|sydney|frankfurt|hamburg|amsterdam|oslo|stockholm|copenhagen|los angeles/.test(txt)) return 1.10;
  if (/jakarta|bali|badung|denpasar|surabaya|bandung/.test(txt)) return 1.05;
  return 1.0;
}

export function getCountryEconomy(countryCode = 'id', provId = 'jakarta', medan = 'kota', cityName = '', districtName = '') {
  const cc = (countryCode || 'id').toLowerCase();
  const raw = CC_CURR_RAW[cc] || ['USD', '$', 2, 'Dolar AS'];
  const code = raw[0];
  const symbol = raw[1];
  const dec = raw[2];
  const currName = raw[3];
  const fxRateIdr = FX_RATES_IDR[code] || 18495;
  const isInternational = cc !== 'id';
  const tax = getCountryTaxInfo(cc);

  let costIndex = REAL_COST_INDEX[cc];
  if (costIndex == null) {
    costIndex = isInternational ? 2.4 : 1.0;
  }
  const cityPrem = getCityPremium(cityName, districtName);
  if (cc === 'id') {
    const isMetro = provId === 'jakarta' || provId === 'bali' || medan === 'kota';
    costIndex = isMetro ? 1.0 : 0.92;
  } else {
    costIndex = Number((costIndex * cityPrem).toFixed(2));
  }

  let umr2026Idr;
  if (cc === 'id') {
    umr2026Idr = INDO_PROV_UMR_2026[provId] || 3200000;
  } else if (UMR_2026_LOCAL[cc]) {
    umr2026Idr = Math.round((UMR_2026_LOCAL[cc] * fxRateIdr) / 10000) * 10000;
  } else {
    umr2026Idr = Math.round((3800000 * costIndex * 0.65) / 10000) * 10000;
  }

  const brand = LOCAL_FINANCE_BRAND[cc] || (code === 'EUR'
    ? { bankName: 'EuroBank SEPA', ewalletName: 'SEPA/Card', ewalletIcon: '💳', cashIcon: '💶', deliveryBrands: ['Wolt', 'Uber Eats', 'Just Eat'] }
    : { bankName: 'International Bank', ewalletName: 'Card/Pay', ewalletIcon: '💳', cashIcon: '💵', deliveryBrands: ['Uber Eats', 'DoorDash', 'Foodpanda'] });

  const relocateCost = !isInternational
    ? (provId === 'jakarta' ? 150000 : 280000)
    : Math.round((3500000 + costIndex * 1400000) / 50000) * 50000;

  const branchSetupCost = !isInternational
    ? ((provId === 'jakarta' || provId === 'bali' || medan === 'kota') ? 28000000 : 18000000)
    : Math.round((45000000 + costIndex * 32000000) / 1000000) * 1000000;

  return {
    countryCode: cc,
    currencyCode: code,
    currencySymbol: symbol,
    currencyDecimals: dec,
    currencyName: currName,
    fxRateIdr,
    costIndex,
    pricePower: costIndex,
    umr2026: umr2026Idr,
    relocateCost,
    branchSetupCost,
    isInternational,
    bankName: brand.bankName,
    ewalletName: brand.ewalletName,
    ewalletIcon: brand.ewalletIcon,
    cashIcon: brand.cashIcon,
    deliveryBrands: brand.deliveryBrands,
    vatName: tax.vatName,
    vatRate: tax.vatRate,
    vatPctText: tax.vatPctText,
    vatLabel: tax.vatLabel,
    incomeTaxRate: tax.incomeTaxRate,
    incomeTaxPctText: tax.incomeTaxPctText,
    incomeTaxName: tax.incomeTaxName,
    taxAuthority: tax.taxAuthority
  };
}

export function getGeoEconomy(geo = {}) {
  return getCountryEconomy(
    geo.countryCode || 'id',
    geo.provId || 'jakarta',
    geo.medan || 'kota',
    geo.city || '',
    geo.district || ''
  );
}

// Convert internal IDR amount -> local currency number
export function idrToLocal(idrAmount, geo = {}) {
  const econ = getGeoEconomy(geo);
  if (!econ.isInternational || econ.fxRateIdr <= 1) return Math.round(Number(idrAmount) || 0);
  const raw = (Number(idrAmount) || 0) / econ.fxRateIdr;
  return econ.currencyDecimals >= 2 ? Math.round(raw * 100) / 100 : Math.round(raw);
}

// Clean full display in active country's currency (e.g., "Rp 22.000", "€14,50", "$15.50", "¥1.100", "RM 11,50")
export function formatMoney(idrAmount, geo = {}) {
  const econ = getGeoEconomy(geo);
  const nIdr = Number(idrAmount) || 0;
  const sign = nIdr < 0 ? '-' : '';
  if (!econ.isInternational) {
    const abs = Math.round(Math.abs(nIdr)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${sign}Rp ${abs}`;
  }
  const localAbs = Math.abs(nIdr) / econ.fxRateIdr;
  if (econ.currencyDecimals >= 2) {
    if (localAbs >= 1000) {
      const str = Math.round(localAbs).toLocaleString('id-ID');
      return `${sign}${econ.currencySymbol}${str}`;
    }
    const rounded = Math.round(localAbs * 100) / 100;
    const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.005;
    const str = isWhole && rounded >= 20
      ? Math.round(rounded).toLocaleString('id-ID')
      : rounded.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${sign}${econ.currencySymbol}${str}`;
  }
  const str = Math.round(localAbs).toLocaleString('id-ID');
  return `${sign}${econ.currencySymbol}${str}`;
}

// Short compact format for Shop buttons & badges (e.g., "Rp 22rb", "€14,5", "€2.3k", "¥1.1k")
export function formatMoneyShort(idrAmount, geo = {}) {
  const econ = getGeoEconomy(geo);
  const nIdr = Number(idrAmount) || 0;
  const sign = nIdr < 0 ? '-' : '';
  if (!econ.isInternational) {
    const abs = Math.round(Math.abs(nIdr));
    if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1)}M`;
    if (abs >= 1_000_000) return `${sign}Rp ${(abs / 1_000_000).toFixed(1)}jt`;
    if (abs >= 1000) return `${sign}Rp ${Math.round(abs / 1000)}rb`;
    return `${sign}Rp ${abs}`;
  }
  const absL = Math.abs(nIdr) / econ.fxRateIdr;
  const sym = econ.currencySymbol.trim();
  if (absL >= 1_000_000) return `${sign}${sym}${(absL / 1_000_000).toFixed(1)}M`;
  if (absL >= 10_000) return `${sign}${sym}${Math.round(absL / 1000)}k`;
  if (absL >= 1_000) return `${sign}${sym}${(absL / 1000).toFixed(1)}k`;
  if (econ.currencyDecimals >= 2 && absL < 100) {
    const r = Math.round(absL * 10) / 10;
    const txt = Number.isInteger(r) ? `${r}` : r.toFixed(1).replace('.', ',');
    return `${sign}${sym}${txt}`;
  }
  return `${sign}${sym}${Math.round(absL)}`;
}

// Ultra-compact HUD pill format (no "Rp" prefix in Indonesia, shows € / $ / ¥ / RM / S$ abroad!)
export function formatMoneyHud(idrAmount, geo = {}) {
  const econ = getGeoEconomy(geo);
  const nIdr = Number(idrAmount) || 0;
  const sign = nIdr < 0 ? '-' : '';
  if (!econ.isInternational) {
    const abs = Math.round(Math.abs(nIdr));
    if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(1)}M`;
    if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}jt`;
    if (abs >= 1000) return `${sign}${Math.round(abs / 1000)}rb`;
    return `${sign}${abs}`;
  }
  return formatMoneyShort(idrAmount, geo);
}

// Clean Menu +/- step increment in IDR equivalent for active country!
export function getMenuStepSpec(geo = {}) {
  const econ = getGeoEconomy(geo);
  if (!econ.isInternational) return { stepIdr: 1000, label: '1rb' };
  const fx = econ.fxRateIdr;
  // Aim for ~1 unit of major currencies (€1, $1, £1, RM 1, S$1, CHF 1, A$1) or nice rounded units (¥100, ₩1k, ฿10)
  let localStep = 1;
  if (fx >= 8000) localStep = 1;
  else if (fx >= 1800) localStep = 1;
  else if (fx >= 350) localStep = 5;
  else if (fx >= 80) localStep = 100;
  else if (fx >= 10) localStep = 500;
  else localStep = 5000;
  const sym = econ.currencySymbol.trim();
  const lbl = localStep >= 1000 ? `${sym}${localStep / 1000}k` : `${sym}${localStep}`;
  return { stepIdr: Math.round(localStep * fx), label: lbl, localStep };
}

// Clean Salary +/- step increment (~5% of local UMR, nice round local unit)
export function getSalaryStepSpec(geo = {}) {
  const econ = getGeoEconomy(geo);
  if (!econ.isInternational) return { stepIdr: 250000, label: '250rb' };
  const localUmr = econ.umr2026 / econ.fxRateIdr;
  const rawStep = localUmr * 0.05;
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(1, rawStep))));
  const localStep = Math.max(1, Math.round(rawStep / mag) * mag);
  const sym = econ.currencySymbol.trim();
  const lbl = localStep >= 1000 ? `${sym}${Math.round(localStep / 1000)}k` : `${sym}${localStep}`;
  return { stepIdr: Math.round(localStep * econ.fxRateIdr), label: lbl };
}

// Round an IDR amount to a clean local price (e.g. nearest €0.50 in DE, $0.50 in US, ¥50 in JP, Rp 1.000 in ID)
export function snapToLocalPriceIdr(idrAmount, geo = {}) {
  const econ = getGeoEconomy(geo);
  if (!econ.isInternational) {
    return Math.max(500, Math.round(idrAmount / 500) * 500);
  }
  const fx = econ.fxRateIdr;
  const local = idrAmount / fx;
  let snappedLocal;
  if (econ.currencyDecimals >= 2) {
    snappedLocal = Math.max(0.5, Math.round(local * 2) / 2); // Clean .00 or .50!
  } else if (fx >= 80) {
    snappedLocal = Math.max(50, Math.round(local / 50) * 50);
  } else {
    snappedLocal = Math.max(500, Math.round(local / 500) * 500);
  }
  return Math.round(snappedLocal * fx);
}
