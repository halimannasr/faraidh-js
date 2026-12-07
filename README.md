# faraidh-js

Library JavaScript untuk menghitung pembagian waris Islam (**faraidh / ilmu mawaris**), dengan hasil berupa pecahan yang presisi. Tanpa dependensi, bisa dipakai di Node.js maupun browser.

> **[Coba demo kalkulatornya →](https://halimannasr.github.io/faraidh-js/demo)**

[English below](#english)

## Fitur

- **Hijab**: ahli waris yang terhalang (mahjub) dihitung otomatis, lengkap dengan siapa penghalangnya.
- **Furudh**: bagian pasti 1/2, 1/4, 1/8, 2/3, 1/3, dan 1/6.
- **'Asabah**: bin nafsi, bil ghair (laki-laki 2 : perempuan 1), dan ma'al ghair.
- **'Aul** dan **radd**, beserta asal masalah dan tashih.
- Kasus khusus: **'Umariyyatain (Gharrawain)** dan **Musytarakah** (opsional).
- 23 jenis ahli waris, dari suami/istri sampai anak laki-laki paman.
- Menghitung nominal rupiah jika jumlah harta diisi.
- Penjelasan dasar bagian dalam Bahasa Indonesia, dengan istilah Arab.

## Instalasi

```bash
npm install faraidh-js
```

## Cara pakai

```js
import { calculate } from 'faraidh-js';

const hasil = calculate(
  { wife: 1, son: 2, daughter: 1, mother: 1 },
  { estate: 300_000_000 }
);

for (const s of hasil.shares) {
  console.log(s.label, s.share, s.amount, '-', s.basis);
}
// Istri            1/8     37500000  - 1/8 (ada keturunan)
// Anak laki-laki   17/30  170000000  - 'Asabah bil ghair bersama anak perempuan (laki-laki 2 : perempuan 1)
// Anak perempuan   17/120  42500000  - 'Asabah bil ghair bersama anak laki-laki (laki-laki 2 : perempuan 1)
// Ibu              1/6     50000000  - 1/6 (ada keturunan)
```

### Daftar ahli waris

| Key | Ahli waris |
|---|---|
| `husband`, `wife` | Suami, istri (maks. 4) |
| `son`, `daughter` | Anak laki-laki, anak perempuan |
| `sonsSon`, `sonsDaughter` | Cucu laki-laki/perempuan dari anak laki-laki |
| `father`, `mother` | Ayah, ibu |
| `grandfather` | Kakek (ayahnya ayah) |
| `paternalGrandmother`, `maternalGrandmother` | Nenek dari pihak ayah / ibu |
| `fullBrother`, `fullSister` | Saudara kandung |
| `paternalBrother`, `paternalSister` | Saudara seayah |
| `maternalBrother`, `maternalSister` | Saudara seibu |
| `fullNephew`, `paternalNephew` | Anak laki-laki saudara laki-laki kandung / seayah |
| `fullUncle`, `paternalUncle` | Paman kandung / seayah (dari pihak ayah) |
| `fullCousin`, `paternalCousin` | Anak laki-laki paman kandung / seayah |

### Opsi

| Opsi | Default | Keterangan |
|---|---|---|
| `estate` | – | Harta bersih setelah biaya jenazah, utang, dan wasiat. |
| `musytarakah` | `false` | Terapkan Musytarakah (Maliki & Syafi'i). |
| `raddToSpouse` | `false` | Jika hanya ada suami/istri, sisa harta dikembalikan kepadanya, bukan ke Baitul Mal. |

### Hasil

`calculate()` mengembalikan `shares` (bagian tiap ahli waris: `share`, `sharePerPerson`, `percent`, `amount`, `status`, `basis`, `blockedBy`) serta `asalMasalah`, `tashih`, `aul`, `aulTo`, `radd`, `baitulMal`, dan `notes`.

## Batasan saat ini

Library ini masih versi awal. Mohon perhatikan:

- **Kakek bersama saudara** memakai pendapat Hanafi: kakek menghalangi saudara. Pendapat jumhur (muqasamah ala Zaid bin Tsabit, termasuk Akdariyyah) belum diterapkan.
- **Kompilasi Hukum Islam (KHI)** yang dipakai Pengadilan Agama di Indonesia belum didukung, misalnya ahli waris pengganti (Pasal 185).
- Cucu dari anak perempuan, **dzawil arham**, dan cicit ke bawah belum didukung.
- Kasus khusus seperti khuntsa, mafqud, janin, dan meninggal bersamaan belum didukung.

Hasil library ini untuk belajar dan perkiraan awal. Untuk keputusan pembagian, konsultasikan dengan ahli faraidh atau Pengadilan Agama.

## Menjalankan secara lokal

```bash
npm test               # menjalankan tes
npx serve .            # lalu buka http://localhost:3000/demo/
```

## Kontribusi

Kontribusi sangat diterima, terutama untuk poin-poin di bagian *Batasan*. Lihat [CONTRIBUTING.md](CONTRIBUTING.md).

## Lisensi

[MIT](LICENSE)

---

## English

**faraidh-js** is a dependency-free JavaScript library for calculating Islamic inheritance shares (faraidh). It handles blocking (hijab), fixed shares (furudh), residuaries ('asabah), proportional reduction ('aul), return of surplus (radd), and the special cases 'Umariyyatain and Musytarakah. Shares are exact fractions.

```js
import { calculate } from 'faraidh-js';
const result = calculate({ husband: 1, fullSister: 2 });
// husband 3/7, fullSister 4/7 ('aul from 6 to 7)
```

Heir labels are available in Indonesian (`label`), English (`labelEn`) and Arabic transliteration (`arabic`). See *Batasan saat ini* above for current limitations (grandfather with siblings follows the Hanafi view; KHI rules not yet supported). Contributions welcome.
