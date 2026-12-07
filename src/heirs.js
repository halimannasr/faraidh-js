/**
 * Supported heirs (ahli waris). Keys are used as input to `calculate()`.
 * `max` limits how many of that heir can exist.
 */
export const HEIRS = Object.freeze({
  husband: { id: 'Suami', en: 'Husband', ar: 'Zauj', max: 1 },
  wife: { id: 'Istri', en: 'Wife', ar: 'Zaujah', max: 4 },

  son: { id: 'Anak laki-laki', en: 'Son', ar: 'Ibn' },
  daughter: { id: 'Anak perempuan', en: 'Daughter', ar: 'Bint' },
  sonsSon: { id: 'Cucu laki-laki (dari anak laki-laki)', en: "Son's son", ar: 'Ibnul ibn' },
  sonsDaughter: { id: 'Cucu perempuan (dari anak laki-laki)', en: "Son's daughter", ar: 'Bintul ibn' },

  father: { id: 'Ayah', en: 'Father', ar: 'Ab', max: 1 },
  mother: { id: 'Ibu', en: 'Mother', ar: 'Umm', max: 1 },
  grandfather: { id: 'Kakek (ayahnya ayah)', en: 'Paternal grandfather', ar: 'Jadd', max: 1 },
  paternalGrandmother: { id: 'Nenek (ibunya ayah)', en: 'Paternal grandmother', ar: 'Jaddah li ab', max: 1 },
  maternalGrandmother: { id: 'Nenek (ibunya ibu)', en: 'Maternal grandmother', ar: 'Jaddah li umm', max: 1 },

  fullBrother: { id: 'Saudara laki-laki kandung', en: 'Full brother', ar: 'Akh syaqiq' },
  fullSister: { id: 'Saudara perempuan kandung', en: 'Full sister', ar: 'Ukht syaqiqah' },
  paternalBrother: { id: 'Saudara laki-laki seayah', en: 'Paternal half-brother', ar: 'Akh li ab' },
  paternalSister: { id: 'Saudara perempuan seayah', en: 'Paternal half-sister', ar: 'Ukht li ab' },
  maternalBrother: { id: 'Saudara laki-laki seibu', en: 'Maternal half-brother', ar: 'Akh li umm' },
  maternalSister: { id: 'Saudara perempuan seibu', en: 'Maternal half-sister', ar: 'Ukht li umm' },

  fullNephew: { id: 'Anak laki-laki saudara laki-laki kandung', en: "Full brother's son", ar: 'Ibnul akh syaqiq' },
  paternalNephew: { id: 'Anak laki-laki saudara laki-laki seayah', en: "Paternal brother's son", ar: 'Ibnul akh li ab' },
  fullUncle: { id: 'Paman kandung (saudara kandung ayah)', en: 'Full paternal uncle', ar: "'Amm syaqiq" },
  paternalUncle: { id: 'Paman seayah (saudara seayah ayah)', en: 'Paternal half-uncle', ar: "'Amm li ab" },
  fullCousin: { id: 'Anak laki-laki paman kandung', en: "Full uncle's son", ar: "Ibnul 'amm syaqiq" },
  paternalCousin: { id: 'Anak laki-laki paman seayah', en: "Half-uncle's son", ar: "Ibnul 'amm li ab" },
});

export const HEIR_KEYS = Object.freeze(Object.keys(HEIRS));
