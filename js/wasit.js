// Wasit: berjalan hanya di perangkat pembuat ruangan, supaya skor kedua layar selalu sama.
import { TIPE, WARNA, KELOMPOK, BONUS } from './barang.js';

const JUMLAH = 84, LAMA_PERINTAH = 35;
const pilih = (a) => a[Math.floor(Math.random() * a.length)];

export function cocok(p, b, titik) {
  if (!p || BONUS[b.tipe]) return false;
  const [x, y] = p.nilai;
  if (p.jenis === 'warna') return b.warna === x;
  if (p.jenis === 'tipe') return b.tipe === x;
  if (p.jenis === 'kelompok') return TIPE[b.tipe].kelompok === x;
  if (p.jenis === 'persis') return b.tipe === x && b.warna === y;
  if (p.jenis === 'kelompokWarna') return TIPE[b.tipe].kelompok === x && b.warna === y;
  if (p.jenis === 'tempat') return x === 'wadah' ? !!titik[b.spot].wadah || titik[b.spot].wadah === 0 : titik[b.spot].tempat === x;
  return false;
}
export function kalimat(p) {
  const [x, y] = p.nilai;
  return {
    warna: () => `barang warna ${x}`, tipe: () => TIPE[x].nama, kelompok: () => KELOMPOK[x],
    persis: () => `${TIPE[x].nama} ${y}`, kelompokWarna: () => `${KELOMPOK[x]} warna ${y}`,
    tempat: () => ({ lantai: 'barang di lantai', rak: 'barang di rak, lemari, atau sofa', wadah: 'barang dari laci atau kardus' })[x],
  }[p.jenis]();
}

export class Wasit {
  constructor({ titik, wadah, siar, posisi, lama }) {
    Object.assign(this, { titik, wadah, siar, posisi, lama });
    this.barang = new Map(); this.id = 0; this.nomor = 0; this.skor = [0, 0]; this.beruntun = [0, 0]; this.kunci = [0, 0]; this.terbuka = new Set();
    this.jadwal = []; this.kini = performance.now(); this.selesai = false; this.lalu = [];
    const s = titik.map((_, i) => i).sort(() => Math.random() - .5);
    for (let i = 0; i < Math.min(JUMLAH, titik.length - 12); i++) this.taruh(s[i], true);
    this.akhir = this.kini + lama * 1000 + 3500; this.bonusBerikut = this.kini + 22000;
    this.perintahBaru(true);
    this.perintah.batas += 3500;
  }
  taruh(spot, diam, tipe) {
    const b = { id: ++this.id, tipe: tipe || pilih(Object.keys(TIPE)), warna: tipe ? '' : pilih(Object.keys(WARNA)), spot };
    this.barang.set(b.id, b);
    if (!diam) this.siar({ t: 'muncul', b });
    return b;
  }
  spotKosong(bonus) {
    const isi = new Set([...this.barang.values()].map((b) => b.spot));
    return pilih(this.titik.map((_, i) => i).filter((i) => {
      const t = this.titik[i]; if (isi.has(i) || (bonus && t.wadah !== undefined)) return false;
      return !this.posisi().some((p) => p && Math.hypot(p.x - t.x, p.z - t.z) < 1.6);
    }));
  }
  perintahBaru(diam) {
    const semua = [...this.barang.values()].filter((b) => !BONUS[b.tipe]);
    const ragam = this.nomor < 2 ? ['warna', 'tipe'] : ['warna', 'warna', 'tipe', 'tipe', 'kelompok', 'kelompok', 'persis', 'kelompokWarna', 'tempat'];
    let hasil = null;
    for (let i = 0; i < 80 && !hasil; i++) {
      const jenis = pilih(ragam), w = pilih(Object.keys(WARNA)), c = pilih(semua);
      const nilai = { warna: [w], tipe: [c.tipe], kelompok: [TIPE[c.tipe].kelompok], persis: [c.tipe, c.warna], kelompokWarna: [TIPE[c.tipe].kelompok, c.warna], tempat: [pilih(['lantai', 'rak', 'wadah'])] }[jenis];
      const p = { jenis, nilai }, kunci = jenis + nilai;
      if (this.lalu.includes(kunci)) continue;
      const ada = semua.filter((b) => cocok(p, b, this.titik)).length;
      const maks = { warna: 4, tipe: 3, kelompok: 5, persis: 1, kelompokWarna: 2, tempat: 4 }[jenis];
      if (ada < (jenis === 'persis' ? 1 : 2)) continue;
      hasil = { ...p, butuh: Math.min(maks, ada) }; this.lalu = [...this.lalu.slice(-4), kunci];
    }
    if (!hasil) { this.lalu = []; const c = pilih(semua); hasil = { jenis: 'warna', nilai: [c.warna], butuh: 1 }; }
    this.perintah = { ...hasil, no: ++this.nomor, sisa: hasil.butuh, batas: performance.now() + LAMA_PERINTAH * 1000 };
    if (!diam) this.siar({ t: 'perintah', p: this.lihatPerintah() });
  }
  lihatPerintah() { const { batas, ...p } = this.perintah; return { ...p, waktu: Math.max(0, (batas - performance.now()) / 1000), penuh: LAMA_PERINTAH }; }
  keadaan() { return { t: 'mulai', barang: [...this.barang.values()], skor: this.skor, p: this.lihatPerintah(), sisa: (this.akhir - performance.now()) / 1000, lama: this.lama, buka: [...this.terbuka] }; }
  dekat(siapa, t, jauh) { const p = this.posisi()[siapa]; return p && Math.hypot(p.x - t.x, p.z - t.z) < jauh; }
  ambil(siapa, id) {
    const kini = performance.now(), b = this.barang.get(id);
    if (this.selesai || kini < this.kunci[siapa] || this.akhir - kini > this.lama * 1000) return;
    if (!b) return this.siar({ t: 'telat', siapa, id });
    const t = this.titik[b.spot];
    if (!this.dekat(siapa, t, 2.7) || (t.wadah !== undefined && !this.terbuka.has(t.wadah))) return this.siar({ t: 'jauh', siapa, id });
    if (BONUS[b.tipe]) { this.barang.delete(id); return this.siar({ t: 'bonus', siapa, id, jenis: b.tipe }); }
    if (!cocok(this.perintah, b, this.titik)) { this.kunci[siapa] = kini + 1300; this.beruntun[siapa] = 0; return this.siar({ t: 'salah', siapa, id }); }
    this.barang.delete(id); this.skor[siapa]++; this.beruntun[siapa]++; this.perintah.sisa--; this.kunci[siapa] = kini + 250;
    this.siar({ t: 'ambil', siapa, id, skor: this.skor, sisa: this.perintah.sisa, beruntun: this.beruntun[siapa] });
    this.jadwal.push(kini + 3500 + Math.random() * 3000);
    if (this.perintah.sisa <= 0) this.perintahBaru();
  }
  buka(siapa, id) {
    const w = this.wadah[id];
    if (this.selesai || !w || this.terbuka.has(id) || !this.dekat(siapa, w.pusat, 2.7)) return;
    this.terbuka.add(id); this.siar({ t: 'wadah', id, buka: true, siapa });
  }
  detak() {
    if (this.selesai) return;
    const kini = performance.now();
    if (kini >= this.akhir) { this.selesai = true; return this.siar({ t: 'selesai', skor: this.skor }); }
    if (kini > this.perintah.batas) { this.siar({ t: 'lewat' }); this.perintahBaru(); }
    while (this.jadwal.length && this.jadwal[0] < kini) {
      this.jadwal.shift(); const s = this.spotKosong(); if (s === undefined) continue;
      const w = this.titik[s].wadah;
      if (w !== undefined && this.terbuka.has(w)) { this.terbuka.delete(w); this.siar({ t: 'wadah', id: w, buka: false }); }
      this.taruh(s);
    }
    if (kini > this.bonusBerikut) {
      this.bonusBerikut = kini + 24000;
      if (![...this.barang.values()].some((b) => BONUS[b.tipe])) { const s = this.spotKosong(true); if (s !== undefined) this.taruh(s, false, pilih(Object.keys(BONUS))); }
    }
  }
}
