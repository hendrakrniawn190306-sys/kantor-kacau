// Aturan game di PC. Berjalan di perangkat pembuat ruangan.
// Setiap game punya: langkah(siapa, d), detak(kini) yang memberi true bila berubah, lihat(penuh), dan hasil (null, 0, 1, atau -1 untuk seri).
const pilih = (a) => a[Math.floor(Math.random() * a.length)], acak = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const kocok = (a) => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const jam = () => performance.now(), sisa = (t) => Math.max(0, (t - jam()) / 1000);
const unggul = ([a, b]) => (a > b ? 0 : b > a ? 1 : -1);
const utuh = (n, maks) => Number.isInteger(n) && n >= 0 && n < maks;

class TicTacToe {
  constructor(o) { this.robot = o.robot; this.menang = [0, 0]; this.ronde = 0; this.awal = acak(0, 1); this.hasil = null; this.baru(); }
  baru() { this.papan = Array(9).fill(-1); this.giliran = (this.awal + this.ronde++) % 2; this.garis = null; this.jeda = 0; this.waktu(); }
  waktu() { this.batas = jam() + 15000; this.pikir = jam() + 900 + Math.random() * 900; }
  menangkan(p) { for (const g of [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]) if (p[g[0]] >= 0 && p[g[0]] === p[g[1]] && p[g[1]] === p[g[2]]) return g; return null; }
  langkah(s, d) {
    if (this.jeda || this.hasil !== null || s !== this.giliran || !utuh(d.i, 9) || this.papan[d.i] >= 0) return false;
    this.papan[d.i] = s; this.garis = this.menangkan(this.papan); if (this.garis) this.menang[s]++;
    if (this.garis || !this.papan.includes(-1)) this.jeda = jam() + 1700; else { this.giliran = 1 - s; this.waktu(); } return true;
  }
  kosong() { return this.papan.flatMap((v, i) => (v < 0 ? [i] : [])); }
  detak(t) {
    if (this.hasil !== null) return false;
    if (this.jeda) { if (t < this.jeda) return false; if (Math.max(...this.menang) >= 2 || this.ronde >= 5) this.hasil = unggul(this.menang); else this.baru(); return true; }
    if (this.robot && this.giliran === 1 && t > this.pikir) { const k = this.kosong(), coba = (s) => k.find((i) => { const p = [...this.papan]; p[i] = s; return this.menangkan(p); }); return this.langkah(1, { i: coba(1) ?? (Math.random() < .8 ? coba(0) : undefined) ?? (k.includes(4) && Math.random() < .6 ? 4 : pilih(k)) }); }
    return t > this.batas && this.langkah(this.giliran, { i: pilih(this.kosong()) });
  }
  lihat() { return { papan: this.papan, giliran: this.giliran, garis: this.garis, skor: this.menang, ronde: this.ronde, batas: sisa(this.batas), jeda: !!this.jeda }; }
}

export const TITIK_N = 4;
export const sisiKotak = (k, n = TITIK_N) => { const y = Math.floor(k / n), x = k % n, h = n * (n + 1); return [y * n + x, (y + 1) * n + x, h + y * (n + 1) + x, h + y * (n + 1) + x + 1]; };
class TitikKotak {
  constructor(o) { this.robot = o.robot; this.garis = Array(2 * TITIK_N * (TITIK_N + 1)).fill(-1); this.kotak = Array(TITIK_N ** 2).fill(-1); this.skor = [0, 0]; this.giliran = acak(0, 1); this.hasil = null; this.waktu(); }
  waktu() { this.batas = jam() + 18000; this.pikir = jam() + 800 + Math.random() * 700; }
  isi(k) { return sisiKotak(k).filter((g) => this.garis[g] >= 0).length; }
  langkah(s, d) {
    if (this.hasil !== null || s !== this.giliran || !utuh(d.i, this.garis.length) || this.garis[d.i] >= 0) return false;
    this.garis[d.i] = s; this.akhir = d.i; let dapat = 0;
    this.kotak.forEach((v, k) => { if (v < 0 && this.isi(k) === 4) { this.kotak[k] = s; this.skor[s]++; dapat++; } });
    if (!dapat) this.giliran = 1 - s; this.waktu(); if (!this.kotak.includes(-1)) this.hasil = unggul(this.skor); return true;
  }
  saran() {
    const bebas = this.garis.flatMap((v, i) => (v < 0 ? [i] : [])), n = (i) => this.kotak.map((_, k) => (sisiKotak(k).includes(i) ? this.isi(k) : -1));
    return pilih(bebas.filter((i) => n(i).includes(3))) ?? pilih(bebas.filter((i) => !n(i).includes(2))) ?? pilih(bebas);
  }
  detak(t) { if (this.hasil !== null) return false; if (this.robot && this.giliran === 1 && t > this.pikir) return this.langkah(1, { i: this.saran() }); return t > this.batas && this.langkah(this.giliran, { i: this.saran() }); }
  lihat() { return { garis: this.garis, kotak: this.kotak, skor: this.skor, giliran: this.giliran, akhir: this.akhir, batas: sisa(this.batas) }; }
}

export const PW = 44, PH = 28;
class RebutWilayah {
  constructor(o) { this.robot = o.robot; this.g = new Int8Array(PW * PH).fill(-1); this.p = [{}, {}]; this.hasil = null; this.selesai = jam() + 63000; this.tik = jam() + 3000; this.ubah = true; this.lahir(0); this.lahir(1); }
  lahir(s) {
    let x, y; const l = this.p[1 - s]; for (let i = 0; i < 80; i++) { x = acak(4, PW - 5); y = acak(4, PH - 5); if ((l.x === undefined || Math.hypot(l.x - x, l.y - y) > 14) && this.g[y * PW + x] < 0) break; }
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) this.g[(y + a) * PW + x + b] = s;
    const [dx, dy] = x < PW / 2 ? [1, 0] : [-1, 0]; this.p[s] = { x, y, dx, dy, nx: dx, ny: dy, j: [], mati: 0, sisa: 3 }; this.ubah = true;
  }
  langkah(s, d) { const p = this.p[s]; const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][d.a] || []; if (dx === undefined || (dx === -p.dx && dy === -p.dy && p.j.length)) return false; p.nx = dx; p.ny = dy; return false; }
  mati(s) { const p = this.p[s]; if (p.mati) return; p.mati = jam() + 1500; p.j = []; for (let i = 0; i < this.g.length; i++) if (this.g[i] === s) this.g[i] = -1; this.ubah = true; }
  isi(s) {
    const p = this.p[s]; for (const [x, y] of p.j) this.g[y * PW + x] = s; p.j = [];
    const luar = new Uint8Array(PW * PH), a = []; const dorong = (x, y) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const i = y * PW + x; if (!luar[i] && this.g[i] !== s) { luar[i] = 1; a.push(i); } };
    for (let x = 0; x < PW; x++) { dorong(x, 0); dorong(x, PH - 1); } for (let y = 0; y < PH; y++) { dorong(0, y); dorong(PW - 1, y); }
    while (a.length) { const i = a.pop(), x = i % PW, y = (i - x) / PW; dorong(x + 1, y); dorong(x - 1, y); dorong(x, y + 1); dorong(x, y - 1); }
    for (let i = 0; i < this.g.length; i++) if (!luar[i]) this.g[i] = s; this.ubah = true;
  }
  pikirRobot() {
    const p = this.p[1]; if (p.mati) return; const di = (x, y) => (x < 0 || y < 0 || x >= PW || y >= PH ? -9 : this.g[y * PW + x]), jejak = (x, y) => p.j.some(([a, b]) => a === x && b === y);
    if (--p.sisa <= 0) { p.sisa = acak(3, 8); const k = p.putar ??= pilih([1, -1]); if (p.j.length || Math.random() < .5) { p.nx = -p.dy * k; p.ny = p.dx * k; } if (!p.j.length) p.putar = pilih([1, -1]); }
    if (di(p.x + p.nx, p.y + p.ny) === -9 || jejak(p.x + p.nx, p.y + p.ny)) for (const [x, y] of kocok([[1, 0], [-1, 0], [0, 1], [0, -1]])) if ((x !== -p.dx || y !== -p.dy) && di(p.x + x, p.y + y) !== -9 && !jejak(p.x + x, p.y + y)) { p.nx = x; p.ny = y; break; }
  }
  detak(t) {
    if (this.hasil !== null) return false; if (t > this.selesai) { this.hasil = unggul(this.luas()); return true; }
    if (t < this.tik) return false; this.tik = Math.max(this.tik + 105, t - 100); if (this.robot) this.pikirRobot();
    for (const s of [0, 1]) {
      const p = this.p[s]; if (p.mati) { if (t > p.mati) this.lahir(s); continue; }
      p.dx = p.nx; p.dy = p.ny; const luar = (x, y) => x < 0 || y < 0 || x >= PW || y >= PH;
      if (luar(p.x + p.dx, p.y + p.dy)) { let [a, b] = [-p.dy, p.dx]; if (luar(p.x + a, p.y + b)) { a = -a; b = -b; } p.dx = p.nx = a; p.dy = p.ny = b; }
      p.x += p.dx; p.y += p.dy;
      for (const l of [0, 1]) if (this.p[l].j.some(([x, y]) => x === p.x && y === p.y)) this.mati(l);
      if (p.mati) continue; if (this.g[p.y * PW + p.x] === s) { if (p.j.length) this.isi(s); } else p.j.push([p.x, p.y]);
    }
    const [a, b] = this.p; if (!a.mati && !b.mati && a.x === b.x && a.y === b.y) { const di = this.g[a.y * PW + a.x]; if (di !== 0) this.mati(0); if (di !== 1) this.mati(1); }
    for (const s of [0, 1]) if (!this.p[s].mati && !this.g.includes(s)) this.mati(s);
    return true;
  }
  luas() { const n = [0, 0]; for (const v of this.g) if (v >= 0) n[v]++; return n; }
  lihat(penuh) { const n = this.luas().map((x) => Math.round(x / PW / PH * 100)); const o = { p: this.p.map((p) => ({ x: p.x, y: p.y, j: p.j, m: p.mati ? 1 : 0 })), skor: n, batas: sisa(this.selesai) }; if (this.ubah || penuh) { o.g = [...this.g].map((v) => v + 1).join(''); if (!penuh) this.ubah = false; } return o; }
}

const KATA = `KUCING hewan peliharaan|GAJAH hewan berbelalai|KELINCI hewan bertelinga panjang|BERUANG hewan besar berbulu|JERAPAH hewan berleher panjang|KUPU hewan bersayap indah|SEMUT serangga kecil pekerja|CICAK hewan di dinding|PISANG buah|MANGGA buah|SEMANGKA buah|RAMBUTAN buah berambut|DURIAN buah berduri|NANAS buah bermata banyak|PEPAYA buah|KOMPUTER ada di kantor|PRINTER ada di kantor|LEMARI perabot|KURSI perabot|JENDELA bagian rumah|KALENDER penunjuk tanggal|GUNTING alat memotong|PENSIL alat tulis|PENGGARIS alat ukur|DOKTER pekerjaan|PETANI pekerjaan|NELAYAN pekerjaan|PILOT pekerjaan|GURU orang yang mengajar|POLISI pekerjaan|RENDANG makanan|SOTO makanan berkuah|BAKSO makanan bulat berkuah|GADOGADO makanan sayur berbumbu kacang|MARTABAK jajanan malam|KERUPUK pelengkap makan yang renyah|SAMBAL rasanya pedas|SEPEDA kendaraan|PESAWAT kendaraan|KERETA kendaraan di rel|KAPAL kendaraan di laut|MOTOR kendaraan|PELANGI muncul setelah hujan|MATAHARI benda langit|BINTANG benda langit|GUNUNG alam|SUNGAI alam|PANTAI alam|HUTAN alam|JAKARTA kota|MAKASSAR kota di Sulawesi|BANDUNG kota|SURABAYA kota|MEDAN kota|SENYUM ekspresi wajah|MIMPI terjadi saat tidur|SAHABAT teman dekat|KELUARGA orang terdekat|LIBURAN waktu bersantai|ULANGTAHUN dirayakan setiap tahun|LAYANGAN permainan anak|KELERENG permainan anak|CONGKLAK permainan tradisional|SEPATU dipakai di kaki|PAYUNG dipakai saat hujan|KACAMATA membantu melihat|LAMPU menerangi ruangan|KULKAS mendinginkan makanan|BANTAL dipakai saat tidur|CERMIN memantulkan bayangan`.split('|').map((s) => { const i = s.indexOf(' '); return [s.slice(0, i), s.slice(i + 1)]; });
class SusunKata {
  constructor(o) { this.robot = o.robot; this.soal = kocok(KATA).slice(0, 5); this.no = -1; this.skor = [0, 0]; this.hasil = null; this.salah = [0, 0]; this.lanjut(); }
  lanjut() { if (++this.no >= this.soal.length) { this.hasil = unggul(this.skor); return; } const [k] = this.soal[this.no]; do this.huruf = kocok(k).join(''); while (this.huruf === k); this.jawab = null; this.jeda = 0; this.bantu = 0; this.batas = jam() + 45000; this.kunci = [0, 0]; this.pikir = jam() + 16000 + Math.random() * 22000; }
  langkah(s, d) {
    if (this.hasil !== null || this.jeda || jam() < this.kunci[s] || typeof d.k !== 'string') return false;
    if (d.k.toUpperCase() !== this.soal[this.no][0]) { this.kunci[s] = jam() + 1200; this.salah[s]++; return true; }
    this.skor[s]++; this.tutup(s); return true;
  }
  tutup(s) { this.jawab = { siapa: s, kata: this.soal[this.no][0] }; this.jeda = jam() + 2600; }
  detak(t) {
    if (this.hasil !== null) return false; if (this.jeda) { if (t < this.jeda) return false; this.lanjut(); return true; }
    if (t > this.batas) { this.tutup(-1); return true; } if (this.robot && t > this.pikir) return this.langkah(1, { k: this.soal[this.no][0] });
    const b = t > this.batas - 13000 ? 2 : t > this.batas - 25000 ? 1 : 0; if (b !== this.bantu) { this.bantu = b; return true; } return false;
  }
  lihat() { const [k, p] = this.soal[Math.min(this.no, 4)]; return { huruf: this.huruf, petunjuk: p, bantu: k.slice(0, this.bantu), no: this.no + 1, total: 5, skor: this.skor, salah: this.salah, jawab: this.jawab, batas: sisa(this.batas) }; }
}

function sudokuBaru(n, lubang) {
  const br = n === 9 ? 3 : 2, bc = 3, deret = [...Array(n).keys()];
  const kel = (u) => kocok([...Array(n / u).keys()]).flatMap((k) => kocok([...Array(u).keys()]).map((i) => k * u + i));
  const R = kel(br), C = kel(bc), V = kocok(deret), jawab = R.flatMap((r) => C.map((c) => V[(bc * (r % br) + Math.floor(r / br) + c) % n] + 1)), soal = [...jawab];
  const boleh = (g, i, v) => { const r = Math.floor(i / n), c = i % n, r0 = r - r % br, c0 = c - c % bc; for (let k = 0; k < n; k++) if (g[r * n + k] === v || g[k * n + c] === v || g[(r0 + Math.floor(k / bc)) * n + c0 + k % bc] === v) return false; return true; };
  let langkah = 0; const hitung = (g, maks) => { if (++langkah > 20000) return 2; let b = -1, bv = null; for (let i = 0; i < n * n; i++) if (!g[i]) { const v = deret.map((x) => x + 1).filter((x) => boleh(g, i, x)); if (!v.length) return 0; if (!bv || v.length < bv.length) { b = i; bv = v; if (v.length === 1) break; } } if (b < 0) return 1; let j = 0; for (const v of bv) { g[b] = v; j += hitung(g, maks - j); g[b] = 0; if (j >= maks) break; } return j; };
  for (const i of kocok([...jawab.keys()])) { if (!lubang) break; const v = soal[i]; soal[i] = 0; langkah = 0; if (hitung([...soal], 2) !== 1) soal[i] = v; else lubang--; }
  return { br, bc, jawab, soal };
}
class Sudoku {
  constructor(o) { this.robot = o.robot; this.n = o.besar ? 9 : 6; const s = sudokuBaru(this.n, o.besar ? 44 : 20); Object.assign(this, s); this.isi = [...s.soal]; this.milik = s.soal.map(() => -1); this.skor = [0, 0]; this.salah = [0, 0]; this.kunci = [0, 0]; this.hasil = null; this.batas = jam() + (o.besar ? 480000 : 180000); this.pikir = jam() + 9000; }
  langkah(s, d) {
    if (this.hasil !== null || jam() < this.kunci[s] || !utuh(d.i, this.isi.length) || this.isi[d.i]) return false;
    if (d.v !== this.jawab[d.i]) { this.kunci[s] = jam() + 3000; this.salah[s]++; return true; }
    this.isi[d.i] = d.v; this.milik[d.i] = s; this.skor[s]++; if (!this.isi.includes(0)) this.hasil = unggul(this.skor); return true;
  }
  detak(t) { if (this.hasil !== null) return false; if (t > this.batas) { this.hasil = unggul(this.skor); return true; } if (this.robot && t > this.pikir) { this.pikir = t + 7000 + Math.random() * 6000; const i = pilih(this.isi.flatMap((v, k) => (v ? [] : [k]))); return this.langkah(1, { i, v: this.jawab[i] }); } return false; }
  lihat() { return { n: this.n, br: this.br, bc: this.bc, isi: this.isi, milik: this.milik, skor: this.skor, salah: this.salah, batas: sisa(this.batas) }; }
}

// Soal penalaran dibuat dari rumus, sehingga jawabannya selalu pasti.
const angka = (benar, dekat) => { const s = new Set([benar]); for (const d of dekat) if (s.size < 4 && d > 0 && Number.isInteger(d)) s.add(d); for (let i = 1; s.size < 4; i++) s.add(benar + i); return [...s]; };
const ORANG = ['Ani', 'Budi', 'Cici', 'Dedi', 'Eka', 'Fajar', 'Gita', 'Hadi'];
export const SOAL = [
  () => { const a = acak(1, 9), d = acak(2, 5), u = [a]; for (let i = 1; i < 6; i++) u.push(u[i - 1] + d * i); const j = u.pop(); return [`Lanjutkan pola: ${u.join(', ')}, ...`, angka(j, [j - d, j + d, j + 2]), `Selisihnya bertambah ${d} setiap langkah, jadi ${u[4]} + ${d * 5} = ${j}.`]; },
  () => { const k = acak(2, 3), c = acak(1, 4), u = [acak(1, 4)]; for (let i = 0; i < 4; i++) u.push(u[i] * k + c); const j = u.pop(); return [`Lanjutkan pola: ${u.join(', ')}, ...`, angka(j, [u[3] * k, j + c, j - k]), `Setiap angka dikali ${k} lalu ditambah ${c}.`]; },
  () => { const b = acak(5, 14), m = acak(2, 4), n = acak(3, 9), [p, q] = kocok(ORANG); return [`Umur ${p} sekarang ${m} kali umur ${q}. ${n} tahun lagi jumlah umur mereka ${b * (m + 1) + 2 * n} tahun. Berapa umur ${q} sekarang?`, angka(b, [b + n, b * m, b - 2]), `Jumlah umur sekarang ${b * (m + 1)} tahun, dibagi ${m + 1} bagian menjadi ${b} tahun.`]; },
  () => { const x = acak(4, 12), y = acak(2, 9); return [`2 mug dan 3 pulpen seharga ${2 * x + 3 * y} ribu. 1 mug dan 1 pulpen seharga ${x + y} ribu. Berapa ribu harga 1 mug?`, angka(x, [y, x + y, x + 2, x - 1]), `2 mug dan 2 pulpen berharga ${2 * (x + y)} ribu, jadi 1 pulpen ${y} ribu dan 1 mug ${x} ribu.`]; },
  () => { const a = acak(3, 8), t = acak(4, 9), b = a * acak(3, 9); return [`${a} mesin membuat ${a} kipas dalam ${t} menit. Berapa menit yang dibutuhkan ${b} mesin untuk membuat ${b} kipas?`, angka(t, [b, b / a * t, b / a]), `Satu mesin membuat satu kipas dalam ${t} menit, berapa pun jumlah mesinnya.`]; },
  () => { const a = acak(4, 7) * 10, b = acak(4, 7) * 10, j = acak(2, 5); return [`Dua mobil berjarak ${(a + b) * j} km dan saling mendekat dengan kecepatan ${a} km/jam dan ${b} km/jam. Setelah berapa jam mereka bertemu?`, angka(j, [j + 1, j + 2, j - 1]), `Jaraknya berkurang ${a + b} km setiap jam.`]; },
  () => { const a = acak(5, 14), k = acak(4, 12); return [`Di kandang ada ayam dan kambing. Jumlah kepalanya ${a + k} dan kakinya ${2 * a + 4 * k}. Berapa ekor kambingnya?`, angka(k, [a, k + 2, k - 2, k + 1]), `Bila semuanya ayam, kakinya ${2 * (a + k)}. Kelebihan ${2 * k} kaki dibagi 2 adalah ${k} kambing.`]; },
  () => { const o = kocok(ORANG).slice(0, 4), f = kocok([0, 1, 2]).map((i) => `${o[i]} lebih tinggi dari ${o[i + 1]}`), t = acak(0, 2); return [`${f.join('. ')}. Siapa yang ${['paling tinggi', 'tertinggi kedua', 'paling pendek'][t]}?`, [o[[0, 1, 3][t]], ...o.filter((_, i) => i !== [0, 1, 3][t])], `Urutan dari yang tertinggi: ${o.join(', ')}.`]; },
  () => { const h = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'], i = acak(0, 6), n = acak(20, 95), j = (i + n) % 7; return [`Hari ini ${h[i]}. Hari apa ${n} hari lagi?`, [h[j], h[(j + 1) % 7], h[(j + 6) % 7], h[(j + 3) % 7]], `${n} dibagi 7 bersisa ${n % 7}, jadi maju ${n % 7} hari dari ${h[i]}.`]; },
  () => { const r = acak(1, 2), q = acak(1, 4), dari = acak(20, 60); let x = dari + 1; while (x % 3 !== r || x % 5 !== q) x++; return [`Bilangan terkecil di atas ${dari} yang dibagi 3 bersisa ${r} dan dibagi 5 bersisa ${q}?`, angka(x, [x + 3, x + 5, x - 3, x + 1]), `${x} = 3 x ${(x - r) / 3} + ${r} dan ${x} = 5 x ${(x - q) / 5} + ${q}.`]; },
  () => { const n = acak(5, 12); return [`${n} orang di sebuah rapat saling berjabat tangan tepat satu kali. Berapa jabat tangan yang terjadi?`, angka(n * (n - 1) / 2, [n * (n - 1), n * (n + 1) / 2, n * 2]), `Setiap orang menjabat ${n - 1} orang, lalu dibagi 2 karena satu jabat tangan dihitung dua kali: ${n * (n - 1) / 2}.`]; },
];
class Logika {
  constructor(o) { this.robot = o.robot; this.soal = kocok(SOAL).slice(0, 5); this.no = -1; this.skor = [0, 0]; this.hasil = null; this.lanjut(); }
  lanjut() { if (++this.no >= 5) { this.hasil = unggul(this.skor); return; } const [teks, p, bahas] = this.soal[this.no](); Object.assign(this, { teks, bahas, pilihan: kocok(p), jeda: 0, tebak: [-1, -1], buka: -1, siapa: -1, batas: jam() + 45000, pikir: jam() + 15000 + Math.random() * 20000 }); this.benar = this.pilihan.indexOf(p[0]); }
  langkah(s, d) { if (this.hasil !== null || this.jeda || this.tebak[s] >= 0 || !utuh(d.i, 4)) return false; this.tebak[s] = d.i; if (d.i === this.benar) { this.skor[s]++; this.siapa = s; this.tutup(); } else if (this.tebak[1 - s] >= 0) this.tutup(); return true; }
  tutup() { this.buka = this.benar; this.jeda = jam() + 5000; }
  detak(t) { if (this.hasil !== null) return false; if (this.jeda) { if (t < this.jeda) return false; this.lanjut(); return true; } if (t > this.batas) { this.tutup(); return true; } if (this.robot && t > this.pikir && this.tebak[1] < 0) return this.langkah(1, { i: Math.random() < .65 ? this.benar : acak(0, 3) }); return false; }
  lihat() { return { teks: this.teks, pilihan: this.pilihan, no: Math.min(this.no, 4) + 1, total: 5, skor: this.skor, tebak: this.tebak, buka: this.buka, siapa: this.siapa, bahas: this.buka >= 0 ? this.bahas : '', batas: sisa(this.batas) }; }
}

export const PUTARAN = 3;
class Mobil {
  constructor() { this.sirkuit = acak(0, 2); this.mulai = jam() + 4000; this.akhir = this.mulai + 150000; this.maju = [0, 0]; this.hasil = null; }
  langkah(s, d) { if (this.hasil !== null || !Number.isFinite(d.p) || jam() < this.mulai) return false; this.maju[s] = Math.min(PUTARAN, Math.max(0, d.p)); if (this.maju[s] >= PUTARAN) { this.hasil = s; return true; } return false; }
  detak(t) { if (this.hasil === null && t > this.akhir) { this.hasil = unggul(this.maju); return true; } return false; }
  lihat() { return { sirkuit: this.sirkuit, tunggu: sisa(this.mulai), batas: sisa(this.akhir), skor: [0, 0] }; }
}
const DAFTAR = { ttt: TicTacToe, titik: TitikKotak, wilayah: RebutWilayah, kata: SusunKata, sudoku: Sudoku, logika: Logika, mobil: Mobil };
export const GAME_PC = Object.keys(DAFTAR);
export const buatPermainan = (g, o) => new DAFTAR[g](o);
