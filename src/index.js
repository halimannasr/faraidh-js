import { Fraction, lcm, sum } from './fraction.js';
import { HEIRS, HEIR_KEYS } from './heirs.js';

export { HEIRS, HEIR_KEYS, Fraction };

const F = (n, d = 1) => new Fraction(n, d);
const ZERO = F(0);
const ONE = F(1);

const SIBLINGS = [
  'fullBrother', 'fullSister',
  'paternalBrother', 'paternalSister',
  'maternalBrother', 'maternalSister',
];
const DISTANT_AGNATES = [
  'fullNephew', 'paternalNephew',
  'fullUncle', 'paternalUncle',
  'fullCousin', 'paternalCousin',
];

// Order of residuary heirs ('asabah), strongest first. [male, female partner]
const ASABAH_RANKS = [
  ['son', 'daughter'],
  ['sonsSon', 'sonsDaughter'],
  ['father'],
  ['grandfather'],
  ['fullBrother', 'fullSister'],
  ['paternalBrother', 'paternalSister'],
  ...DISTANT_AGNATES.map((k) => [k]),
];

function normalize(input) {
  if (input == null || typeof input !== 'object' || Array.isArray(input)) {
    throw new TypeError('heirs must be an object, e.g. { husband: 1, son: 2 }');
  }
  const c = Object.fromEntries(HEIR_KEYS.map((k) => [k, 0]));
  for (const [key, raw] of Object.entries(input)) {
    if (!(key in HEIRS)) {
      throw new Error(`Unknown heir "${key}". Valid heirs: ${HEIR_KEYS.join(', ')}`);
    }
    const n = raw === true ? 1 : raw === false || raw == null ? 0 : raw;
    if (!Number.isInteger(n) || n < 0) {
      throw new Error(`Count for "${key}" must be a non-negative integer`);
    }
    const { max } = HEIRS[key];
    if (max !== undefined && n > max) {
      throw new Error(`"${key}" cannot be more than ${max}`);
    }
    c[key] = n;
  }
  if (c.husband && c.wife) {
    throw new Error('The deceased cannot have both a husband and a wife');
  }
  return c;
}

/**
 * Calculate Islamic inheritance shares (faraidh).
 *
 * @param {Record<string, number>} heirs  e.g. { wife: 1, son: 2, daughter: 1 }
 * @param {object} [options]
 * @param {number} [options.estate]        Net estate to divide (after debts, funeral costs and wasiat).
 * @param {boolean} [options.musytarakah]  Apply the Musytarakah/Himariyyah ruling (Maliki & Syafi'i). Default false.
 * @param {boolean} [options.raddToSpouse] Return the leftover to the spouse when no other heir exists. Default false (goes to Baitul Mal).
 */
export function calculate(heirs, options = {}) {
  const opts = { musytarakah: false, raddToSpouse: false, ...options };
  const { estate } = opts;
  if (estate !== undefined && !(typeof estate === 'number' && Number.isFinite(estate) && estate >= 0)) {
    throw new Error('estate must be a non-negative number');
  }

  const c = normalize(heirs);
  const notes = [];
  const blockedBy = {};
  const has = (k) => c[k] > 0;
  const active = (k) => has(k) && !blockedBy[k];
  const block = (k, ...by) => {
    if (!has(k) || blockedBy[k]) return;
    const b = by.find(active);
    if (b) blockedBy[k] = b;
  };

  // ---- 1. Hijab (blocking) ----
  block('sonsSon', 'son');
  block('sonsDaughter', 'son');
  if (active('sonsDaughter') && c.daughter >= 2 && !active('sonsSon')) blockedBy.sonsDaughter = 'daughter';
  block('grandfather', 'father');
  block('paternalGrandmother', 'mother', 'father');
  block('maternalGrandmother', 'mother');

  const maleDesc = active('son') || active('sonsSon');
  const femaleDesc = active('daughter') || active('sonsDaughter');
  const anyDesc = maleDesc || femaleDesc;

  // Grandfather blocks siblings (Hanafi view; see README).
  for (const k of ['fullBrother', 'fullSister']) block(k, 'son', 'sonsSon', 'father', 'grandfather');
  for (const k of ['maternalBrother', 'maternalSister']) {
    block(k, 'son', 'sonsSon', 'daughter', 'sonsDaughter', 'father', 'grandfather');
  }

  const fullSisterMaalGhair = active('fullSister') && !active('fullBrother') && femaleDesc;
  for (const k of ['paternalBrother', 'paternalSister']) {
    block(k, 'son', 'sonsSon', 'father', 'grandfather', 'fullBrother');
    if (fullSisterMaalGhair && active(k)) blockedBy[k] = 'fullSister';
  }
  if (active('paternalSister') && !active('paternalBrother') && active('fullSister') && c.fullSister >= 2) {
    blockedBy.paternalSister = 'fullSister';
  }
  const paternalSisterMaalGhair = active('paternalSister') && !active('paternalBrother') && femaleDesc;

  const chain = ['son', 'sonsSon', 'father', 'grandfather', 'fullBrother', 'paternalBrother'];
  for (const k of DISTANT_AGNATES) {
    block(k, ...chain);
    if (active(k) && fullSisterMaalGhair) blockedBy[k] = 'fullSister';
    if (active(k) && paternalSisterMaalGhair) blockedBy[k] = 'paternalSister';
    chain.push(k);
  }

  // ---- 2. Furudh (fixed shares) ----
  const fard = {};
  const basis = {};
  const setFard = (k, f, b) => {
    fard[k] = f;
    basis[k] = b;
  };
  const halfOrTwoThirds = (k) =>
    c[k] === 1 ? setFard(k, F(1, 2), '1/2 (sendirian)') : setFard(k, F(2, 3), '2/3 (dua orang atau lebih)');

  const spouseKey = active('husband') ? 'husband' : active('wife') ? 'wife' : null;
  if (active('husband')) {
    setFard('husband', anyDesc ? F(1, 4) : F(1, 2), anyDesc ? '1/4 (ada keturunan)' : '1/2 (tidak ada keturunan)');
  }
  if (active('wife')) {
    setFard('wife', anyDesc ? F(1, 8) : F(1, 4), anyDesc ? '1/8 (ada keturunan)' : '1/4 (tidak ada keturunan)');
  }

  const siblingCount = SIBLINGS.reduce((s, k) => s + c[k], 0);
  if (active('mother')) {
    if (anyDesc) setFard('mother', F(1, 6), '1/6 (ada keturunan)');
    else if (siblingCount >= 2) setFard('mother', F(1, 6), '1/6 (ada dua saudara atau lebih)');
    else setFard('mother', F(1, 3), '1/3');
  }

  for (const k of ['father', 'grandfather']) {
    if (!active(k) || !anyDesc) continue;
    setFard(k, F(1, 6), maleDesc ? '1/6 (ada keturunan laki-laki)' : '1/6 + sisa (ada keturunan perempuan)');
  }

  const grandmothers = ['paternalGrandmother', 'maternalGrandmother'].filter(active);
  for (const k of grandmothers) {
    setFard(k, F(1, 6 * grandmothers.length), grandmothers.length > 1 ? '1/6 dibagi bersama nenek lain' : '1/6');
  }

  if (active('daughter') && !active('son')) halfOrTwoThirds('daughter');

  if (active('sonsDaughter') && !active('sonsSon')) {
    if (active('daughter')) setFard('sonsDaughter', F(1, 6), '1/6 (penyempurna 2/3 bersama satu anak perempuan)');
    else halfOrTwoThirds('sonsDaughter');
  }

  if (active('fullSister') && !active('fullBrother') && !femaleDesc) halfOrTwoThirds('fullSister');

  if (active('paternalSister') && !active('paternalBrother') && !femaleDesc) {
    if (active('fullSister')) setFard('paternalSister', F(1, 6), '1/6 (penyempurna 2/3 bersama satu saudari kandung)');
    else halfOrTwoThirds('paternalSister');
  }

  const maternal = ['maternalBrother', 'maternalSister'].filter(active);
  const maternalCount = maternal.reduce((s, k) => s + c[k], 0);
  if (maternalCount) {
    const total = maternalCount === 1 ? F(1, 6) : F(1, 3);
    const label = maternalCount === 1 ? '1/6 (sendirian)' : '1/3 dibagi rata laki-laki dan perempuan';
    for (const k of maternal) setFard(k, total.mul(F(c[k], maternalCount)), label);
  }

  // 'Umariyyatain / Gharrawain: spouse + father + mother only.
  const activeKeys = HEIR_KEYS.filter(active);
  if (spouseKey && active('father') && active('mother') && activeKeys.length === 3 && siblingCount < 2) {
    setFard('mother', ONE.sub(fard[spouseKey]).mul(F(1, 3)), "1/3 dari sisa setelah bagian pasangan ('Umariyyatain)");
    notes.push({
      code: 'umariyyatain',
      message: "Kasus 'Umariyyatain: ibu mendapat 1/3 dari sisa setelah bagian suami/istri, bukan 1/3 dari seluruh harta.",
    });
  }

  // ---- 3. 'Asabah (residuary) ----
  let asabah = null;
  for (const [male, female] of ASABAH_RANKS) {
    if (active(male)) {
      const withFemale = female && active(female);
      asabah = {
        type: withFemale ? 'bilGhair' : 'binNafsi',
        members: withFemale ? [[male, 2], [female, 1]] : [[male, 1]],
      };
      break;
    }
    if (male === 'fullBrother' && fullSisterMaalGhair) {
      asabah = { type: 'maalGhair', members: [['fullSister', 1]] };
      break;
    }
    if (male === 'paternalBrother' && paternalSisterMaalGhair) {
      asabah = { type: 'maalGhair', members: [['paternalSister', 1]] };
      break;
    }
  }

  let sumFard = sum(Object.values(fard));

  // Musytarakah: husband + mother/grandmother + 2+ maternal siblings + full brother(s).
  let musytarakah = false;
  if (
    opts.musytarakah &&
    active('husband') &&
    (active('mother') || grandmothers.length) &&
    maternalCount >= 2 &&
    asabah?.members[0][0] === 'fullBrother' &&
    sumFard.compare(ONE) >= 0
  ) {
    musytarakah = true;
    const sharers = [...maternal, ...asabah.members.map(([k]) => k)];
    const heads = sharers.reduce((s, k) => s + c[k], 0);
    for (const k of sharers) {
      setFard(k, F(1, 3).mul(F(c[k], heads)), "1/3 dibagi rata bersama saudara seibu (Musytarakah)");
    }
    asabah = null;
    sumFard = sum(Object.values(fard));
    notes.push({
      code: 'musytarakah',
      message: 'Kasus Musytarakah: saudara kandung ikut berbagi 1/3 bersama saudara seibu secara rata (pendapat Maliki dan Syafi\'i).',
    });
  }

  // ---- 4. Distribution: 'aul, radd, residue ----
  const denoms = Object.values(fard).map((f) => f.d);
  const asalMasalah = denoms.length ? denoms.reduce(lcm, 1) : null;
  const final = { ...fard };
  const residue = ONE.sub(sumFard);
  let aul = false;
  let aulTo = null;
  let radd = false;
  let baitulMal = ZERO;

  if (residue.compare(0) < 0) {
    aul = true;
    aulTo = sumFard.mul(asalMasalah).valueOf();
    for (const k of Object.keys(fard)) final[k] = fard[k].div(sumFard);
    notes.push({
      code: 'aul',
      message: `Terjadi 'aul: jumlah bagian melebihi harta, asal masalah ${asalMasalah} dinaikkan menjadi ${aulTo}. Semua bagian dikurangi secara proporsional.`,
    });
    if (asabah) {
      notes.push({ code: 'asabah-empty', message: "Ahli waris 'asabah tidak mendapat sisa karena harta habis dibagi." });
    }
  } else if (residue.compare(0) > 0) {
    if (asabah) {
      const weight = asabah.members.reduce((s, [k, w]) => s + c[k] * w, 0);
      for (const [k, w] of asabah.members) {
        final[k] = (final[k] || ZERO).add(residue.mul(F(c[k] * w, weight)));
      }
    } else {
      const others = Object.keys(fard).filter((k) => k !== 'husband' && k !== 'wife');
      if (others.length) {
        radd = true;
        const spouseShare = spouseKey ? fard[spouseKey] : ZERO;
        const sumOthers = sum(others.map((k) => fard[k]));
        for (const k of others) final[k] = fard[k].div(sumOthers).mul(ONE.sub(spouseShare));
        notes.push({
          code: 'radd',
          message: 'Terjadi radd: sisa harta dikembalikan kepada ahli waris dzawil furudh (selain suami/istri) sesuai perbandingan bagiannya.',
        });
      } else if (spouseKey && opts.raddToSpouse) {
        radd = true;
        final[spouseKey] = ONE;
        notes.push({ code: 'radd-spouse', message: 'Sisa harta dikembalikan kepada suami/istri karena tidak ada ahli waris lain.' });
      } else {
        baitulMal = residue;
        notes.push({
          code: 'baitul-mal',
          message: spouseKey
            ? 'Sisa harta diserahkan ke Baitul Mal karena tidak ada ahli waris lain (atau aktifkan opsi raddToSpouse).'
            : 'Tidak ada ahli waris yang berhak; seluruh harta diserahkan ke Baitul Mal.',
        });
      }
    }
  } else if (asabah) {
    notes.push({ code: 'asabah-empty', message: "Ahli waris 'asabah tidak mendapat sisa karena harta habis dibagi." });
  }

  // ---- 5. Output ----
  const asabahBasis = (k) => {
    if (asabah.type === 'maalGhair') return "'Asabah ma'al ghair (bersama anak/cucu perempuan)";
    if (asabah.type === 'bilGhair') {
      const partner = asabah.members.find(([m]) => m !== k)[0];
      return `'Asabah bil ghair bersama ${HEIRS[partner].id.toLowerCase()} (laki-laki 2 : perempuan 1)`;
    }
    return "'Asabah bin nafsi (sisa harta)";
  };

  const amountOf = (f) => (estate === undefined ? undefined : (estate * f.n) / f.d);
  const shares = [];
  for (const k of HEIR_KEYS) {
    if (!has(k)) continue;
    const isAsabah = !!asabah?.members.some(([m]) => m === k);
    const share = final[k] || ZERO;
    const perPerson = share.div(c[k]);
    let status;
    let b;
    if (blockedBy[k]) {
      status = 'blocked';
      b = `Terhalang (mahjub) oleh ${HEIRS[blockedBy[k]].id.toLowerCase()}`;
    } else if (fard[k] && isAsabah) {
      status = 'fard+asabah';
      b = basis[k];
    } else if (isAsabah) {
      status = 'asabah';
      b = asabahBasis(k);
    } else {
      status = 'fard';
      b = basis[k];
    }
    shares.push({
      heir: k,
      label: HEIRS[k].id,
      labelEn: HEIRS[k].en,
      arabic: HEIRS[k].ar,
      count: c[k],
      status,
      basis: b,
      blockedBy: blockedBy[k] || null,
      share: share.toString(),
      sharePerPerson: perPerson.toString(),
      percent: Math.round(share.valueOf() * 10000) / 100,
      amount: amountOf(share),
      amountPerPerson: amountOf(perPerson),
    });
  }

  const parts = [
    ...shares.filter((s) => s.share !== '0').map((s) => F(...s.sharePerPerson.split('/').map(Number))),
    ...(baitulMal.isZero() ? [] : [baitulMal]),
  ];
  const tashih = parts.length ? parts.map((f) => f.d).reduce(lcm, 1) : null;

  return {
    shares,
    asalMasalah,
    tashih,
    aul,
    aulTo,
    radd,
    musytarakah,
    baitulMal: baitulMal.toString(),
    baitulMalAmount: amountOf(baitulMal),
    notes,
  };
}

export default calculate;
