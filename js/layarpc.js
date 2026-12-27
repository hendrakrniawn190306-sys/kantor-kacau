// Tampilan game di layar PC. Semua keputusan ada di wasit, bagian ini hanya menggambar dan mengirim langkah.
import { TITIK_N, sisiKotak, PW, PH } from './permainan.js';
import { MODE } from './wasit.js';
const W = ['#d32f55', '#2a5fc9'], MUDA = ['#f6bccb', '#bcd1f7'];
const el = (tag, kelas, teks) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (teks !== undefined) e.textContent = teks; return e; };
const svg = (tag, a) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
export class LayarPC {
  constructor(akar, { kirim, nama, bunyi }) { this.akar = akar; this.kirim = kirim; this.nama = nama; this.bunyi = bunyi; this.game = null; akar.addEventListener('pointerdown', (e) => { this.sp = { x: e.clientX, y: e.clientY }; }); akar.addEventListener('pointermove', (e) => this.geser(e)); }
  buka(game, aku) {
    this.game = game; this.aku = aku; this.s = null; this.akar.textContent = ''; this.akar.hidden = false; this.akar.dataset.game = game; const j = el('div', 'jendela'), k = el('header');
    this.pemain = [0, 1].map((i) => { const p = el('div', 'p' + i), n = el('span', '', this.nama(i)); p.append(n, el('b', '', '0')); return p; }); const tengah = el('div', 'judul'); tengah.append(el('strong', '', MODE[game][0]), this.jam = el('time', '', '')); k.append(this.pemain[0], tengah, this.pemain[1]);
    this.info = el('p', 'info', MODE[game][1]); this.info.setAttribute('role', 'status'); this.isi = el('div', 'papan ' + game); j.append(k, this.info, this.isi); this.akar.append(j); this['siap_' + game]?.();
  }
  tutup() { this.game = null; this.akar.hidden = true; this.akar.textContent = ''; }
  terima(s) { const l = this.s; if (s.g === undefined && l?.g) s.g = l.g; this.s = s; this.batas = performance.now() + s.batas * 1000; this.pemain.forEach((p, i) => { p.lastChild.textContent = s.skor[i] + (this.game === 'wilayah' ? '%' : ''); p.classList.toggle('giliran', s.giliran === i); }); this['lukis_' + this.game](s, l); }
  akhir(teks) { this.info.textContent = teks; this.info.classList.add('selesai'); this.beku = true; }
  gambar() { if (!this.s) return; const d = Math.ceil(Math.max(0, this.batas - performance.now()) / 1000), t = d > 59 ? `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}` : d; if (this.jam.textContent !== String(t)) this.jam.textContent = t; if (this.game === 'wilayah') this.lukisKanvas(); }
  giliran(s) { this.info.textContent = s.giliran === this.aku ? 'Giliran kamu' : `Giliran ${this.nama(s.giliran)}`; }
  // Papan ketik, mengembalikan true bila dipakai
  tekan(e) {
    const g = this.game; if (!g) return false;
    if (g === 'wilayah') { const a = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 }[e.code]; if (a !== undefined) { this.kirim({ a }); return true; } }
    if (g === 'kata') { if (e.key === 'Backspace') { this.pakai.pop(); this.lukisKata(); return true; } if (/^[a-z]$/i.test(e.key)) { const i = [...this.s.huruf].findIndex((h, k) => h === e.key.toUpperCase() && !this.pakai.includes(k)); if (i >= 0) this.ketukHuruf(i); return true; } }
    if (g === 'logika' && /^[1-4]$/.test(e.key)) { this.kirim({ i: e.key - 1 }); return true; }
    if (g === 'sudoku') { if (/^[1-9]$/.test(e.key)) { this.isiAngka(+e.key); return true; } const n = this.s.n, d = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.code]; if (d) { this.pilih = ((this.pilih ?? 0) + d + n * n) % (n * n); this.lukis_sudoku(this.s); return true; } }
    return false;
  }
  geser(e) { if (this.game !== 'wilayah' || !this.sp || (e.pointerType === 'mouse' && !e.buttons)) return; const x = e.clientX - this.sp.x, y = e.clientY - this.sp.y; if (Math.max(Math.abs(x), Math.abs(y)) < 22) return; this.kirim({ a: Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0 }); this.sp = { x: e.clientX, y: e.clientY }; }

  siap_ttt() { this.sel = Array.from({ length: 9 }, (_, i) => { const b = el('button'); b.setAttribute('aria-label', `Kotak ${i + 1}`); b.onclick = () => this.kirim({ i }); this.isi.append(b); return b; }); }
  lukis_ttt(s, l) { this.sel.forEach((b, i) => { const v = s.papan[i]; b.dataset.v = v; b.textContent = v < 0 ? '' : v ? 'O' : 'X'; b.classList.toggle('menang', !!s.garis?.includes(i)); b.disabled = v >= 0 || s.giliran !== this.aku || s.jeda; }); if (s.jeda) this.info.textContent = s.garis ? `${this.nama(s.papan[s.garis[0]])} mendapat ronde ${s.ronde}` : 'Seri, papan diulang'; else this.giliran(s); if (l && l.papan.join() !== s.papan.join()) this.bunyi('ketuk'); }

  siap_titik() {
    const n = TITIK_N, a = svg('svg', { viewBox: `-0.3 -0.3 ${n + .6} ${n + .6}` }); this.isi.append(a); this.kot = []; this.gar = [];
    for (let k = 0; k < n * n; k++) { const r = svg('rect', { x: k % n + .05, y: Math.floor(k / n) + .05, width: .9, height: .9, rx: .06 }); a.append(r); this.kot.push(r); }
    for (let i = 0; i < 2 * n * (n + 1); i++) { const h = i < n * (n + 1), m = i - n * (n + 1), x = h ? i % n : m % (n + 1), y = Math.floor(h ? i / n : m / (n + 1)), g = svg('g', { class: 'garis', tabindex: 0, role: 'button', 'aria-label': `Garis ${i + 1}` }); g.append(svg('rect', { x: x - (h ? -.1 : .2), y: y - (h ? .2 : -.1), width: h ? .8 : .4, height: h ? .4 : .8, fill: 'transparent' }), svg('line', { x1: x, y1: y, x2: x + (h ? 1 : 0), y2: y + (h ? 0 : 1) })); g.onclick = () => this.kirim({ i }); g.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') this.kirim({ i }); }; a.append(g); this.gar.push(g); }
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) a.append(svg('circle', { cx: x, cy: y, r: .085 }));
  }
  lukis_titik(s, l) { this.gar.forEach((g, i) => { g.dataset.v = s.garis[i]; g.classList.toggle('baru', s.akhir === i); }); this.isi.classList.toggle('tunggu', s.giliran !== this.aku); this.kot.forEach((r, k) => r.setAttribute('fill', s.kotak[k] < 0 ? 'transparent' : MUDA[s.kotak[k]])); this.giliran(s); if (l) this.bunyi(s.skor.join() !== l.skor.join() ? 'dapat' : 'ketuk'); }

  siap_wilayah() { this.kv = el('canvas'); this.kv.width = PW * 20; this.kv.height = PH * 20; this.isi.append(this.kv); this.halus = null; this.info.textContent = matchMedia('(pointer: coarse)').matches ? 'Geser jari untuk berbelok' : 'Panah atau W A S D untuk berbelok'; }
  lukis_wilayah(s, l) { this.lama = l || s; this.tS = performance.now(); if (l && s.p[this.aku].m && !l.p[this.aku].m) this.bunyi('kalah'); if (l && s.skor[this.aku] > l.skor[this.aku]) this.bunyi('dapat'); if (s.g !== this.gL) { this.gL = s.g; const c = this.dasar ??= el('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d'); g.fillStyle = '#f3f1e7'; g.fillRect(0, 0, PW, PH); for (let i = 0; i < s.g.length; i++) if (s.g[i] !== '0') { g.fillStyle = s.g[i] === '1' ? '#e8708c' : '#6c95e4'; g.fillRect(i % PW, Math.floor(i / PW), 1, 1); } } }
  lukisKanvas() {
    const g = this.kv.getContext('2d'), s = this.s, u = Math.min(1, (performance.now() - this.tS) / 105); g.imageSmoothingEnabled = false; g.drawImage(this.dasar, 0, 0, PW * 20, PH * 20); g.strokeStyle = '#0000000d'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= PW; x++) { g.moveTo(x * 20, 0); g.lineTo(x * 20, PH * 20); } for (let y = 0; y <= PH; y++) { g.moveTo(0, y * 20); g.lineTo(PW * 20, y * 20); } g.stroke();
    s.p.forEach((p, i) => { if (p.m) return; g.globalAlpha = .55; g.fillStyle = W[i]; for (const [x, y] of p.j) g.fillRect(x * 20 + 3, y * 20 + 3, 14, 14); g.globalAlpha = 1; const l = this.lama.p[i], dekat = !l.m && Math.abs(l.x - p.x) + Math.abs(l.y - p.y) < 2, x = (dekat ? l.x + (p.x - l.x) * u : p.x) * 20 + 10, y = (dekat ? l.y + (p.y - l.y) * u : p.y) * 20 + 10; g.fillStyle = W[i]; g.beginPath(); g.roundRect(x - 13, y - 13, 26, 26, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5, y - 2, 4, 0, 7); g.arc(x + 5, y - 2, 4, 0, 7); g.fill(); if (i === this.aku) { g.strokeStyle = '#ffd21f'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 15, y - 15, 30, 30, 9); g.stroke(); } });
  }

  siap_kata() { this.pakai = []; this.petunjuk = el('p', 'petunjuk'); this.slot = el('div', 'slot'); this.ubin = el('div', 'ubin'); const b = el('button', 'hapus', 'Hapus semua'); b.onclick = () => { this.pakai = []; this.lukisKata(); }; this.isi.append(this.petunjuk, this.slot, this.ubin, b); }
  ketukHuruf(i) { if (this.s.jawab || this.pakai.includes(i)) return; this.pakai.push(i); this.bunyi('ketuk'); this.lukisKata(); if (this.pakai.length === this.s.huruf.length) this.kirim({ k: this.pakai.map((k) => this.s.huruf[k]).join('') }); }
  lukis_kata(s, l) { if (!l || l.no !== s.no || l.huruf !== s.huruf) this.pakai = []; if (l && s.salah[this.aku] > l.salah[this.aku]) { this.pakai = []; this.bunyi('salah'); this.info.textContent = 'Belum tepat, coba susunan lain'; } else if (s.jawab) { this.info.textContent = s.jawab.siapa < 0 ? 'Waktu habis' : `${this.nama(s.jawab.siapa)} menjawab lebih dulu`; if (!l?.jawab) this.bunyi(s.jawab.siapa === this.aku ? 'dapat' : 'ketuk'); } else if (!l || l.no !== s.no) this.info.textContent = `Kata ${s.no} dari ${s.total}`; this.petunjuk.textContent = `Petunjuk: ${s.petunjuk}${s.bantu ? `, diawali ${s.bantu}` : ''}`; this.lukisKata(); }
  lukisKata() { const s = this.s; this.slot.textContent = ''; this.ubin.textContent = ''; [...s.huruf].forEach((h, i) => { const k = this.pakai[i], a = el('button', s.jawab ? 'benar' : '', s.jawab ? s.jawab.kata[i] : k === undefined ? '' : s.huruf[k]); a.setAttribute('aria-label', `Tempat huruf ${i + 1}`); a.onclick = () => { if (k !== undefined && !this.s.jawab) { this.pakai.splice(i, 1); this.lukisKata(); } }; this.slot.append(a); const b = el('button', '', h); b.disabled = this.pakai.includes(i) || !!s.jawab; b.onclick = () => this.ketukHuruf(i); this.ubin.append(b); }); }

  siap_sudoku() { this.pilih = null; this.sel = null; this.kisi = el('div', 'kisi'); this.angka = el('div', 'angka'); this.isi.append(this.kisi, this.angka); }
  isiAngka(v) { if (this.pilih === null || this.s.isi[this.pilih] || v > this.s.n) return; if (performance.now() < (this.kunci || 0)) { this.info.textContent = 'Tunggu sebentar setelah salah isi'; return; } this.kirim({ i: this.pilih, v }); }
  lukis_sudoku(s, l) {
    if (!this.sel) { const n = s.n; this.kisi.style.setProperty('--n', n); this.sel = s.isi.map((_, i) => { const b = el('button'), r = Math.floor(i / n), c = i % n; if (c % s.bc === s.bc - 1 && c < n - 1) b.classList.add('kanan'); if (r % s.br === s.br - 1 && r < n - 1) b.classList.add('bawah'); b.setAttribute('aria-label', `Baris ${r + 1} kolom ${c + 1}`); b.onclick = () => { this.pilih = i; this.lukis_sudoku(this.s); }; this.kisi.append(b); return b; }); for (let v = 1; v <= n; v++) { const b = el('button', '', v); b.onclick = () => this.isiAngka(v); this.angka.append(b); } this.info.textContent = 'Pilih kotak kosong, lalu pilih angka'; }
    const a = this.pilih === null ? 0 : s.isi[this.pilih]; this.sel.forEach((b, i) => { b.textContent = s.isi[i] || ''; b.dataset.v = s.milik[i]; b.classList.toggle('pilih', i === this.pilih); b.classList.toggle('sama', !!a && s.isi[i] === a); });
    if (l) { if (s.salah[this.aku] > l.salah[this.aku]) { this.kunci = performance.now() + 3000; this.bunyi('salah'); this.info.textContent = 'Salah isi, tunggu 3 detik'; } else if (s.skor[this.aku] > l.skor[this.aku]) { this.bunyi('dapat'); this.info.textContent = 'Benar, kotak itu milikmu'; } }
  }

  siap_logika() { this.soal = el('p', 'soal'); this.pil = Array.from({ length: 4 }, (_, i) => { const b = el('button'); b.onclick = () => this.kirim({ i }); return b; }); const w = el('div', 'pilihan4'); w.append(...this.pil); this.bahas = el('p', 'bahas'); this.isi.append(this.soal, w, this.bahas); }
  lukis_logika(s, l) { this.soal.textContent = s.teks; this.bahas.textContent = s.bahas; const saya = s.tebak[this.aku]; this.pil.forEach((b, i) => { b.textContent = s.pilihan[i]; b.disabled = saya >= 0 || s.buka >= 0; b.className = i === s.buka ? 'benar' : i === saya ? 'salah' : ''; }); this.info.textContent = s.buka >= 0 ? (s.siapa < 0 ? 'Tidak ada yang menjawab benar' : `${this.nama(s.siapa)} menjawab benar`) : saya >= 0 ? 'Jawabanmu belum tepat, menunggu lawan' : `Soal ${s.no} dari ${s.total}`; if (l && s.buka >= 0 && l.buka < 0) this.bunyi(s.siapa === this.aku ? 'dapat' : 'ketuk'); else if (l && saya >= 0 && l.tebak[this.aku] < 0) this.bunyi('salah'); }
}
export { sisiKotak };
