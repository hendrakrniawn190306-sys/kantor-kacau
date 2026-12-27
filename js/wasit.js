// Wasit: berjalan hanya di perangkat pembuat ruangan, supaya skor kedua layar selalu sama.
import { TIPE, WARNA, KELOMPOK, BONUS } from './barang.js';
import { RAKITAN } from './rakitan.js';
import { GAME_PC, buatPermainan } from './permainan.js';

const JUMLAH = 84, INTRO = 5000, SELA = 4500;
export const TAS = 3; // paling banyak suku cadang atau amunisi yang dibawa
const pilih = (a) => a[Math.floor(Math.random() * a.length)];
const kocok = (a) => a.map((x) => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

export const MODE = {
  campuran: ['Campuran', 'Semua tantangan bergantian'],
  cari: ['Cari barang', 'Kumpulkan barang yang sesuai perintah. Salah ambil kena jeda.'],
  serang: ['Perang lempar', 'Ambil barang yang disebut, lalu lemparkan ke lawan. Jongkok atau sembunyi untuk menghindar.'],
  rakit: ['Merakit', 'Cari suku cadangnya di ruangan, lalu pasang di meja rakit warnamu.'],
  titik: ['Titik dan kotak', 'Tarik garis bergantian. Yang menutup kotak mendapat kotak itu dan jalan lagi.'],
  wilayah: ['Rebut wilayah', 'Keluar, buat garis, lalu kembali ke wilayahmu. Potong garis lawan untuk mengalahkannya.'],
  ttt: ['Tic tac toe', 'Susun tiga tanda sejajar. Yang lebih dulu menang dua kali unggul.'],
  kata: ['Susun kata', 'Susun huruf acak menjadi kata. Yang tercepat mendapat angka.'],
  sudoku: ['Sudoku', 'Isi papan yang sama. Setiap kotak yang benar menjadi milikmu. Salah isi kena jeda.'],
  logika: ['Teka-teki logika', 'Jawab lebih dulu. Setiap soal hanya boleh dijawab satu kali.'],
  mobil: ['Balap mobil', 'Tiga putaran. Lewati panah kuning untuk melaju kencang.'],
};

const biasa = (b) => !!TIPE[b.tipe];
export function cocok(p, b, titik) {
  if (!p || !biasa(b)) return false;
  const [x, y] = p.nilai;
  if (p.jenis === 'warna') return b.warna === x;
  if (p.jenis === 'tipe') return b.tipe === x;
  if (p.jenis === 'kelompok') return TIPE[b.tipe].kelompok === x;
  if (p.jenis === 'persis') return b.tipe === x && b.warna === y;
  if (p.jenis === 'kelompokWarna') return TIPE[b.tipe].kelompok === x && b.warna === y;
  if (p.jenis === 'tempat') return x === 'wadah' ? titik[b.spot].wadah !== undefined : titik[b.spot].tempat === x;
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

function susunRencana(mode, panjang) {
  if (mode === 'cari') return [{ jenis: 'cari', lama: [120, 180, 300][panjang] }];
  const satu = (m) => (m === 'cari' ? { jenis: 'cari', lama: 45 } : m === 'serang' ? { jenis: 'serang', lama: 60 } : m === 'rakit' ? { jenis: 'rakit', lama: 170 } : { jenis: 'pc', game: m, lama: 35 });
  if (mode !== 'campuran') return Array.from({ length: [1, 3, 5][panjang] }, () => satu(mode));
  const g = kocok(GAME_PC.filter((x) => x !== 'mobil')), pola = [['cari', 'pc', 'serang', 'mobil'], ['cari', 'pc', 'serang', 'pc', 'rakit', 'pc', 'mobil'], ['cari', 'pc', 'serang', 'pc', 'rakit', 'mobil', 'pc', 'cari', 'pc', 'serang', 'pc', 'rakit', 'pc', 'mobil']][panjang];
  return pola.map((x) => satu(x === 'pc' ? g.shift() || 'ttt' : x));
}

export class Wasit {
  constructor({ titik, wadah, pc, meja, siar, posisi, mode = 'cari', panjang = 1, latihan = false, rapat }) {
    Object.assign(this, { titik, wadah, pc, meja, siar, posisi, mode, panjang, latihan, rapat });
    this.barang = new Map(); this.id = 0; this.nomor = 0; this.skor = [0, 0]; this.beruntun = [0, 0]; this.kunci = [0, 0]; this.terbuka = new Set();
    this.jadwal = []; this.selesai = false; this.lalu = []; this.peluru = []; this.lampau = [];
    const s = kocok(titik.map((_, i) => i)); for (let i = 0; i < Math.min(JUMLAH, titik.length - 30); i++) this.taruh(s[i], true);
    this.rencana = susunRencana(mode, panjang); this.no = -1; this.babakBaru(true);
  }

  // ----- Babak -----
  babakBaru(diam) {
    const r = this.rencana[++this.no]; if (!r) { this.selesai = true; this.siar({ t: 'selesai', skor: this.skor }); return; }
    const kini = performance.now(), b = this.babak = { ...r, tahap: 'main', mulai: kini + INTRO }; b.akhir = b.mulai + b.lama * 1000;
    this.kunci = [0, 0]; this.beruntun = [0, 0]; this.perintah = null; this.bonusBerikut = b.mulai + 18000; this.main = null; this.peluru = []; this.bersihkan(diam);
    if (b.jenis === 'cari') this.perintahBaru(true);
    if (b.jenis === 'serang') { b.tas = [[], []]; b.kebal = [0, 0]; this.perintahBaru(true); }
    if (b.jenis === 'rakit') {
      const ada = Object.keys(RAKITAN).filter((x) => !this.lampau.includes(x)); b.apa = pilih(ada.length ? ada : Object.keys(RAKITAN)); this.lampau.push(b.apa);
      b.tas = [[], []]; b.pasang = [[], []]; for (let i = 0; i < RAKITAN[b.apa].bagian.length; i++) for (let k = 0; k < 2; k++) { const s = this.spotKosong(); if (s !== undefined) this.taruh(s, diam, 'suku', { apa: b.apa, i }); }
    }
    if (b.jenis === 'pc') {
      b.duduk = [false, false]; b.tahap = 'jalan'; b.pc = kocok(this.pc.map((_, i) => i)).slice(0, 2);
      // Babak berikutnya dari game yang sama langsung dimulai di PC
      if (this.mode !== 'campuran' && this.no > 0) { b.langsung = true; b.akhir = b.mulai; }
    }
    if (!diam) this.siar({ t: 'babak', b: this.lihatBabak() });
  }
  bersihkan(diam) { const id = [...this.barang.values()].filter((b) => !biasa(b)).map((b) => b.id); for (const i of id) this.barang.delete(i); if (id.length && !diam) this.siar({ t: 'hapus', id }); }
  lihatBabak() {
    const b = this.babak, kini = performance.now(), { jenis, game, lama, tahap, apa, tas, pasang, duduk, pc, langsung } = b;
    return { no: this.no + 1, total: this.rencana.length, jenis, game, lama, tahap, apa, tas, pasang, duduk, pc, langsung, sisa: (b.akhir - kini) / 1000, p: this.perintah && this.lihatPerintah(), s: this.main?.lihat(true) };
  }
  usai(menang, tambah, teks) {
    const b = this.babak; if (b.tahap === 'usai') return; b.tahap = 'usai'; b.lanjut = performance.now() + SELA;
    if (menang >= 0) this.skor[menang] += tambah; else if (menang === -1 && tambah) { this.skor[0]++; this.skor[1]++; }
    this.siar({ t: 'usai', menang, tambah, skor: this.skor, teks });
  }
  keadaan() { return { t: 'mulai', barang: [...this.barang.values()], skor: this.skor, buka: [...this.terbuka], b: this.lihatBabak() }; }
  aktif() { const k = performance.now(), b = this.babak; return !this.selesai && k >= b.mulai && b.tahap !== 'usai'; }

  // ----- Barang dan perintah -----
  taruh(spot, diam, tipe, ekstra) {
    const b = { id: ++this.id, tipe: tipe || pilih(Object.keys(TIPE)), warna: tipe ? '' : pilih(Object.keys(WARNA)), spot, ...ekstra }; this.barang.set(b.id, b);
    const w = this.titik[spot].wadah; if (!diam && w !== undefined && this.terbuka.has(w)) { this.terbuka.delete(w); this.siar({ t: 'wadah', id: w, buka: false }); }
    if (!diam) this.siar({ t: 'muncul', b }); return b;
  }
  spotKosong(bonus) {
    const isi = new Set([...this.barang.values()].map((b) => b.spot));
    return pilih(this.titik.map((_, i) => i).filter((i) => { const t = this.titik[i]; if (isi.has(i) || (bonus && t.wadah !== undefined)) return false; return !this.posisi().some((p) => p && Math.hypot(p.x - t.x, p.z - t.z) < 1.6); }));
  }
  perintahBaru(diam) {
    const serang = this.babak.jenis === 'serang', semua = [...this.barang.values()].filter(biasa);
    const ragam = serang ? ['warna', 'warna', 'kelompok', 'tipe'] : this.nomor < 2 ? ['warna', 'tipe'] : ['warna', 'warna', 'tipe', 'tipe', 'kelompok', 'kelompok', 'persis', 'kelompokWarna', 'tempat'];
    let hasil = null;
    for (let i = 0; i < 80 && !hasil; i++) {
      const jenis = pilih(ragam), w = pilih(Object.keys(WARNA)), c = pilih(semua);
      const nilai = { warna: [w], tipe: [c.tipe], kelompok: [TIPE[c.tipe].kelompok], persis: [c.tipe, c.warna], kelompokWarna: [TIPE[c.tipe].kelompok, c.warna], tempat: [pilih(['lantai', 'rak', 'wadah'])] }[jenis];
      const p = { jenis, nilai }, kunci = jenis + nilai; if (this.lalu.includes(kunci)) continue;
      const ada = semua.filter((b) => cocok(p, b, this.titik)).length, maks = { warna: 4, tipe: 3, kelompok: 5, persis: 1, kelompokWarna: 2, tempat: 4 }[jenis];
      if (ada < (jenis === 'persis' ? 1 : serang ? 4 : 2)) continue; hasil = { ...p, butuh: Math.min(maks, ada) }; this.lalu = [...this.lalu.slice(-4), kunci];
    }
    if (!hasil) { this.lalu = []; const c = pilih(semua); hasil = { jenis: 'warna', nilai: [c.warna], butuh: 1 }; }
    const lama = serang ? 15 : 35, mulai = Math.max(performance.now(), this.babak.mulai);
    this.perintah = { ...hasil, no: ++this.nomor, sisa: hasil.butuh, penuh: lama, batas: mulai + lama * 1000 }; if (!diam) this.siar({ t: 'perintah', p: this.lihatPerintah() });
  }
  lihatPerintah() { const { batas, ...p } = this.perintah; return { ...p, waktu: Math.max(0, (batas - performance.now()) / 1000) }; }
  dekat(siapa, t, jauh) { const p = this.posisi()[siapa]; return p && Math.hypot(p.x - t.x, p.z - t.z) < jauh; }

  // ----- Aksi pemain -----
  ambil(siapa, id) {
    const kini = performance.now(), b = this.barang.get(id), k = this.babak; if (!this.aktif() || kini < this.kunci[siapa] || k.jenis === 'pc') return;
    if (!b) return this.siar({ t: 'telat', siapa, id });
    const t = this.titik[b.spot]; if (!this.dekat(siapa, t, 2.7) || (t.wadah !== undefined && !this.terbuka.has(t.wadah))) return this.siar({ t: 'jauh', siapa, id });
    if (BONUS[b.tipe]) { this.barang.delete(id); return this.siar({ t: 'bonus', siapa, id, jenis: b.tipe }); }
    if (k.jenis === 'rakit' ? b.tipe !== 'suku' : !cocok(this.perintah, b, this.titik)) { this.kunci[siapa] = kini + 1300; this.beruntun[siapa] = 0; return this.siar({ t: 'salah', siapa, id }); }
    if (k.tas && k.tas[siapa].length >= TAS) return this.siar({ t: 'pesan', siapa, teks: k.jenis === 'rakit' ? 'Tanganmu penuh. Pasang dulu di meja rakit.' : 'Tanganmu penuh. Lempar dulu.' });
    if (k.jenis === 'rakit' && (k.tas[siapa].includes(b.i) || k.pasang[siapa].includes(b.i))) return this.siar({ t: 'pesan', siapa, teks: `Kamu sudah punya ${RAKITAN[b.apa].bagian[b.i][0]}.` });
    this.barang.delete(id); this.kunci[siapa] = kini + 250;
    if (k.jenis === 'cari') {
      this.skor[siapa]++; this.beruntun[siapa]++; this.perintah.sisa--; this.siar({ t: 'ambil', siapa, id, skor: this.skor, sisa: this.perintah.sisa, beruntun: this.beruntun[siapa] });
      this.jadwal.push(kini + 3500 + Math.random() * 3000); if (this.perintah.sisa <= 0) this.perintahBaru(); return;
    }
    k.tas[siapa].push(k.jenis === 'rakit' ? b.i : { tipe: b.tipe, warna: b.warna }); if (k.jenis === 'serang') this.jadwal.push(kini + 2500);
    this.siar({ t: 'bawa', siapa, id, tas: k.tas });
  }
  buka(siapa, id) { const w = this.wadah[id]; if (!this.aktif() || !w || this.terbuka.has(id) || !this.dekat(siapa, w.pusat, 2.7)) return; this.terbuka.add(id); this.siar({ t: 'wadah', id, buka: true, siapa }); }
  pasang(siapa) {
    const k = this.babak; if (!this.aktif() || k.jenis !== 'rakit' || !k.tas[siapa].length || !this.dekat(siapa, this.meja[siapa], 2.7)) return;
    const n = k.tas[siapa].length; k.pasang[siapa].push(...k.tas[siapa]); k.tas[siapa] = []; this.skor[siapa] += n; this.siar({ t: 'pasang', siapa, tas: k.tas, pasang: k.pasang, skor: this.skor });
    if (k.pasang[siapa].length >= RAKITAN[k.apa].bagian.length) this.usai(siapa, 3, 'lebih dulu selesai merakit');
  }
  lempar(siapa, d) {
    const k = this.babak, kini = performance.now(), p = this.posisi()[siapa]; if (!this.aktif() || k.jenis !== 'serang' || !k.tas[siapa].length || kini < this.kunci[siapa] || ![d.yaw, d.pitch].every(Number.isFinite) || !p) return;
    const b = k.tas[siapa].pop(); this.kunci[siapa] = kini + 350; const c = Math.cos(d.pitch), V = 9.5;
    const l = { siapa, b, x: p.x, y: p.jongkok ? .75 : 1.2, z: p.z, vx: -Math.sin(d.yaw) * c * V, vy: Math.sin(d.pitch) * V, vz: -Math.cos(d.yaw) * c * V }; this.peluru.push({ ...l, umur: 0 }); this.siar({ t: 'lempar', ...l, tas: k.tas });
  }
  duduk(siapa) {
    const k = this.babak; if (!this.aktif() || k.jenis !== 'pc' || k.tahap !== 'jalan' || k.duduk[siapa] || !this.dekat(siapa, this.pc[k.pc[siapa]].duduk, 2.7)) return;
    k.duduk[siapa] = true; const cepat = !k.duduk[1 - siapa] && this.mode === 'campuran'; if (cepat) this.skor[siapa]++; this.siar({ t: 'duduk', siapa, cepat, skor: this.skor });
  }
  langkah(siapa, d) { if (this.main && this.babak.tahap === 'main' && d && typeof d === 'object' && this.main.langkah(siapa, d)) this.kabarPc(); }
  kabarPc() { this.siar({ t: 'pc', s: this.main.lihat() }); if (this.main.hasil !== null) this.usai(this.main.hasil, 3, this.main.hasil < 0 ? 'seri' : 'menang'); }

  gerakPeluru(dt) {
    const k = this.babak, kini = performance.now(), pos = this.posisi();
    this.peluru = this.peluru.filter((l) => {
      for (let n = Math.ceil(dt / .02), h = dt / n; n--;) {
        const a = { x: l.x, y: l.y, z: l.z }; l.x += l.vx * h; l.y += l.vy * h; l.z += l.vz * h; l.vy -= 5 * h; l.umur += h;
        const s = 1 - l.siapa, m = pos[s]; if (m && kini > k.kebal[s] && l.y < (m.jongkok ? 1 : 1.62) && l.y > 0 && Math.hypot(m.x - l.x, m.z - l.z) < .36) { k.kebal[s] = kini + 2200; this.kunci[s] = kini + 1200; this.skor[l.siapa]++; this.siar({ t: 'kena', siapa: l.siapa, korban: s, skor: this.skor }); return false; }
        if (l.y < 0 || l.umur > 3 || this.rapat(a, l) < 1) return false;
      }
      return true;
    });
  }
  detak() {
    if (this.selesai) return; const kini = performance.now(), b = this.babak, dt = Math.min(.25, (kini - (this.dulu || kini)) / 1000); this.dulu = kini;
    if (b.tahap === 'usai') { if (kini > b.lanjut) this.babakBaru(); return; } if (kini < b.mulai) return;
    if (b.jenis === 'pc') {
      if (b.tahap === 'jalan') { if (kini > b.akhir || (b.duduk[0] && b.duduk[1])) { b.tahap = 'main'; this.main = buatPermainan(b.game, { robot: this.latihan, besar: this.mode === 'sudoku' && this.panjang === 2 }); this.siar({ t: 'pcMulai', game: b.game, s: this.main.lihat(true) }); } return; }
      if (this.main.detak(kini)) this.kabarPc(); return;
    }
    if (b.jenis === 'serang') this.gerakPeluru(dt); if (b.tahap === 'usai') return;
    if (kini >= b.akhir) {
      if (this.rencana.length === 1 && b.jenis === 'cari') { this.selesai = true; return this.siar({ t: 'selesai', skor: this.skor }); }
      if (b.jenis === 'rakit') { const [x, y] = b.pasang.map((p) => p.length); return this.usai(x > y ? 0 : y > x ? 1 : -1, 0, 'waktu habis'); } return this.usai(-2, 0, 'waktu habis');
    }
    if (this.perintah && kini > this.perintah.batas) { if (b.jenis === 'cari') this.siar({ t: 'lewat' }); this.perintahBaru(); }
    while (this.jadwal.length && this.jadwal[0] < kini) { this.jadwal.shift(); const s = this.spotKosong(); if (s !== undefined) this.taruh(s); }
    if (kini > this.bonusBerikut && b.jenis !== 'serang') { this.bonusBerikut = kini + 24000; if (![...this.barang.values()].some((x) => BONUS[x.tipe])) { const s = this.spotKosong(true); if (s !== undefined) this.taruh(s, false, b.jenis === 'rakit' ? 'kopi' : pilih(Object.keys(BONUS))); } }
  }
}
