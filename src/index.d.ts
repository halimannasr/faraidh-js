export type HeirKey =
  | 'husband' | 'wife'
  | 'son' | 'daughter' | 'sonsSon' | 'sonsDaughter'
  | 'father' | 'mother' | 'grandfather' | 'paternalGrandmother' | 'maternalGrandmother'
  | 'fullBrother' | 'fullSister' | 'paternalBrother' | 'paternalSister' | 'maternalBrother' | 'maternalSister'
  | 'fullNephew' | 'paternalNephew' | 'fullUncle' | 'paternalUncle' | 'fullCousin' | 'paternalCousin';

export type Heirs = Partial<Record<HeirKey, number | boolean>>;

export interface CalculateOptions {
  /** Net estate (after funeral costs, debts and wasiat). */
  estate?: number;
  /** Apply Musytarakah (Maliki & Syafi'i). Default false. */
  musytarakah?: boolean;
  /** Give leftover to the spouse when no other heir exists. Default false (Baitul Mal). */
  raddToSpouse?: boolean;
}

export interface HeirShare {
  heir: HeirKey;
  label: string;
  labelEn: string;
  arabic: string;
  count: number;
  status: 'fard' | 'asabah' | 'fard+asabah' | 'blocked';
  basis: string;
  blockedBy: HeirKey | null;
  /** Share of the whole estate for this group, e.g. "7/12". */
  share: string;
  sharePerPerson: string;
  percent: number;
  amount?: number;
  amountPerPerson?: number;
}

export interface CalculateResult {
  shares: HeirShare[];
  asalMasalah: number | null;
  tashih: number | null;
  aul: boolean;
  aulTo: number | null;
  radd: boolean;
  musytarakah: boolean;
  baitulMal: string;
  baitulMalAmount?: number;
  notes: { code: string; message: string }[];
}

export interface HeirInfo {
  id: string;
  en: string;
  ar: string;
  max?: number;
}

export const HEIRS: Readonly<Record<HeirKey, HeirInfo>>;
export const HEIR_KEYS: readonly HeirKey[];

export class Fraction {
  constructor(n: number, d?: number);
  readonly n: number;
  readonly d: number;
  add(o: Fraction | number): Fraction;
  sub(o: Fraction | number): Fraction;
  mul(o: Fraction | number): Fraction;
  div(o: Fraction | number): Fraction;
  compare(o: Fraction | number): number;
  isZero(): boolean;
  valueOf(): number;
  toString(): string;
}

export function calculate(heirs: Heirs, options?: CalculateOptions): CalculateResult;
export default calculate;
