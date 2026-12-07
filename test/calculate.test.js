import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate } from '../src/index.js';

// Helper: map heir -> share string
const shares = (heirs, opts) => {
  const r = calculate(heirs, opts);
  return Object.fromEntries(r.shares.map((s) => [s.heir, s.share]));
};

test('husband + son', () => {
  assert.deepEqual(shares({ husband: 1, son: 1 }), { husband: '1/4', son: '3/4' });
});

test('wife + son + daughter (2:1)', () => {
  assert.deepEqual(shares({ wife: 1, son: 1, daughter: 1 }), {
    wife: '1/8',
    son: '7/12',
    daughter: '7/24',
  });
});

test("'aul: husband + 2 full sisters (6 -> 7)", () => {
  const r = calculate({ husband: 1, fullSister: 2 });
  assert.equal(r.aul, true);
  assert.equal(r.asalMasalah, 6);
  assert.equal(r.aulTo, 7);
  const s = Object.fromEntries(r.shares.map((x) => [x.heir, x.share]));
  assert.deepEqual(s, { husband: '3/7', fullSister: '4/7' });
});

test("Minbariyyah: wife, 2 daughters, father, mother (24 -> 27)", () => {
  const r = calculate({ wife: 1, daughter: 2, father: 1, mother: 1 });
  assert.equal(r.asalMasalah, 24);
  assert.equal(r.aulTo, 27);
  const s = Object.fromEntries(r.shares.map((x) => [x.heir, x.share]));
  assert.deepEqual(s, { wife: '1/9', daughter: '16/27', father: '4/27', mother: '4/27' });
});

test("'Umariyyatain with husband", () => {
  assert.deepEqual(shares({ husband: 1, father: 1, mother: 1 }), {
    husband: '1/2',
    father: '1/3',
    mother: '1/6',
  });
});

test("'Umariyyatain with wife", () => {
  assert.deepEqual(shares({ wife: 1, father: 1, mother: 1 }), {
    wife: '1/4',
    father: '1/2',
    mother: '1/4',
  });
});

test("daughter + son's daughter + full sister (asabah ma'al ghair)", () => {
  const r = calculate({ daughter: 1, sonsDaughter: 1, fullSister: 1 });
  const s = Object.fromEntries(r.shares.map((x) => [x.heir, x.share]));
  assert.deepEqual(s, { daughter: '1/2', sonsDaughter: '1/6', fullSister: '1/3' });
  assert.equal(r.shares.find((x) => x.heir === 'fullSister').status, 'asabah');
});

test('radd: mother + daughter', () => {
  const r = calculate({ mother: 1, daughter: 1 });
  assert.equal(r.radd, true);
  const s = Object.fromEntries(r.shares.map((x) => [x.heir, x.share]));
  assert.deepEqual(s, { mother: '1/4', daughter: '3/4' });
});

test('radd excludes spouse: wife + daughter', () => {
  assert.deepEqual(shares({ wife: 1, daughter: 1 }), { wife: '1/8', daughter: '7/8' });
});

test('only husband: remainder to Baitul Mal by default', () => {
  const r = calculate({ husband: 1 });
  assert.equal(r.shares[0].share, '1/2');
  assert.equal(r.baitulMal, '1/2');
});

test('only husband with raddToSpouse', () => {
  const r = calculate({ husband: 1 }, { raddToSpouse: true });
  assert.equal(r.shares[0].share, '1');
  assert.equal(r.baitulMal, '0');
});

test('no heirs: everything to Baitul Mal', () => {
  const r = calculate({});
  assert.equal(r.baitulMal, '1');
});

test('father blocks brothers; siblings still reduce mother to 1/6', () => {
  const r = calculate({ father: 1, mother: 1, fullBrother: 2 });
  const s = Object.fromEntries(r.shares.map((x) => [x.heir, x.share]));
  assert.deepEqual(s, { father: '5/6', mother: '1/6', fullBrother: '0' });
  assert.equal(r.shares.find((x) => x.heir === 'fullBrother').blockedBy, 'father');
});

test("two daughters block son's daughter", () => {
  const r = calculate({ daughter: 2, sonsDaughter: 1, fullUncle: 1 });
  const s = Object.fromEntries(r.shares.map((x) => [x.heir, x.share]));
  assert.deepEqual(s, { daughter: '2/3', sonsDaughter: '0', fullUncle: '1/3' });
});

test("son's son lets son's daughter inherit despite two daughters", () => {
  assert.deepEqual(shares({ daughter: 2, sonsSon: 1, sonsDaughter: 1 }), {
    daughter: '2/3',
    sonsSon: '2/9',
    sonsDaughter: '1/9',
  });
});

test('maternal siblings share 1/3 equally', () => {
  assert.deepEqual(shares({ mother: 1, maternalBrother: 1, maternalSister: 1, fullBrother: 1 }), {
    mother: '1/6',
    fullBrother: '1/2',
    maternalBrother: '1/6',
    maternalSister: '1/6',
  });
});

test('Musytarakah off by default (Hanafi/Hanbali)', () => {
  assert.deepEqual(shares({ husband: 1, mother: 1, maternalBrother: 2, fullBrother: 1 }), {
    husband: '1/2',
    mother: '1/6',
    fullBrother: '0',
    maternalBrother: '1/3',
  });
});

test('Musytarakah on (Maliki/Syafii)', () => {
  const r = calculate({ husband: 1, mother: 1, maternalBrother: 2, fullBrother: 1 }, { musytarakah: true });
  assert.equal(r.musytarakah, true);
  const s = Object.fromEntries(r.shares.map((x) => [x.heir, x.share]));
  assert.deepEqual(s, { husband: '1/2', mother: '1/6', fullBrother: '1/9', maternalBrother: '2/9' });
});

test('father with a daughter: 1/6 + residue', () => {
  const r = calculate({ father: 1, daughter: 1 });
  const father = r.shares.find((x) => x.heir === 'father');
  assert.equal(father.share, '1/2');
  assert.equal(father.status, 'fard+asabah');
});

test('uncle inherits the residue', () => {
  assert.deepEqual(shares({ wife: 1, fullUncle: 1 }), { wife: '1/4', fullUncle: '3/4' });
});

test('two grandmothers share 1/6', () => {
  assert.deepEqual(shares({ paternalGrandmother: 1, maternalGrandmother: 1, son: 1 }), {
    son: '5/6',
    paternalGrandmother: '1/12',
    maternalGrandmother: '1/12',
  });
});

test('paternal sister completes 2/3 with one full sister, then radd', () => {
  assert.deepEqual(shares({ fullSister: 1, paternalSister: 1 }), {
    fullSister: '3/4',
    paternalSister: '1/4',
  });
});

test('estate amounts', () => {
  const r = calculate({ husband: 1, son: 2 }, { estate: 120_000_000 });
  const son = r.shares.find((x) => x.heir === 'son');
  assert.equal(r.shares[0].amount, 30_000_000);
  assert.equal(son.amount, 90_000_000);
  assert.equal(son.amountPerPerson, 45_000_000);
});

test('tashih gives a whole-number base for every person', () => {
  const r = calculate({ wife: 1, son: 1, daughter: 1 });
  assert.equal(r.tashih, 24);
});

test('grandfather replaces father and blocks siblings', () => {
  assert.deepEqual(shares({ grandfather: 1, mother: 1, fullBrother: 1 }), {
    grandfather: '2/3',
    mother: '1/3',
    fullBrother: '0',
  });
});

test('validation', () => {
  assert.throws(() => calculate({ husband: 1, wife: 1 }), /both a husband and a wife/);
  assert.throws(() => calculate({ wife: 5 }), /more than 4/);
  assert.throws(() => calculate({ cousin: 1 }), /Unknown heir/);
  assert.throws(() => calculate({ son: -1 }), /non-negative integer/);
  assert.throws(() => calculate({ son: 1 }, { estate: -5 }), /estate/);
});
