// Lawan untuk latihan sendiri: berjalan mencari barang, melempar, merakit, dan duduk di PC.
import { cocok } from './wasit.js';
export class Robot {
  constructor(wasit, kantor, dia, saya) { Object.assign(this, { w: wasit, k: kantor, dia, saya, jalur: null, tuju: null, tunda: 0 }); }
  ke(p, tujuan) { this.jalur = this.k.jalur({ x: this.dia.tx, z: this.dia.tz }, p); this.tujuan = tujuan; this.mulai = performance.now(); if (!this.jalur) this.tunda = performance.now() + 600; }
  detak(dt) {
    const { w, dia } = this, t = performance.now(), b = w.babak; if (this.no !== w.no) { this.no = w.no; this.jalur = null; this.tunda = t + 1200; } if (!w.aktif() || t < w.kunci[1]) { dia.laju = 0; return; }
    if (this.jalur) {
      const p = this.jalur[0]; if (!p || t - this.mulai > 14000) { this.jalur = null; dia.laju = 0; if (p) return; this.sampai(); return; }
      const dx = p.x - dia.tx, dz = p.z - dia.tz, d = Math.hypot(dx, dz), v = (b.jenis === 'cari' ? 1.35 : 1.9) * dt; if (d <= v) this.jalur.shift(); else { dia.tx += dx / d * v; dia.tz += dz / d * v; dia.tyaw = Math.atan2(-dx, -dz); } dia.laju = 1.8;
      if (b.jenis === 'serang') this.coba(t); return;
    }
    dia.laju = 0; if (t < this.tunda) return;
    if (b.jenis === 'pc') { if (b.tahap === 'jalan' && !b.duduk[1]) { const s = this.k.pc[b.pc[1]].duduk; if (w.dekat(1, s, .9)) w.duduk(1); else this.ke(s); } return; }
    if (b.jenis === 'serang' && b.tas[1].length) { this.coba(t); const a = this.saya; this.ke({ x: a.x + (Math.random() - .5) * 4, z: a.z + (Math.random() - .5) * 4 }); return; }
    if (b.jenis === 'rakit' && (b.tas[1].length >= 2 || (b.tas[1].length && b.tas[1].length + b.pasang[1].length >= this.bagian(b)))) { this.ke(this.k.mejaRakit[1], 'meja'); return; }
    const L = [...w.barang.values()].filter((x) => w.titik[x.spot].wadah === undefined || b.jenis === 'rakit').filter((x) => (b.jenis === 'rakit' ? x.tipe === 'suku' && !b.tas[1].includes(x.i) && !b.pasang[1].includes(x.i) : cocok(w.perintah, x, w.titik)));
    const x = L[Math.floor(Math.random() * L.length)]; if (x) this.ke(w.titik[x.spot], x.id); else this.tunda = t + 700;
  }
  bagian(b) { return new Set([...this.w.barang.values()].filter((x) => x.tipe === 'suku').map((x) => x.i).concat(b.tas[1], b.pasang[1])).size; }
  sampai() { const w = this.w, b = w.babak; this.tunda = performance.now() + (b.jenis === 'cari' ? 1500 + Math.random() * 1500 : 700); if (this.tujuan === 'meja') w.pasang(1); else if (b.jenis === 'pc') w.duduk(1); else if (w.barang.has(this.tujuan)) { const s = w.titik[w.barang.get(this.tujuan).spot].wadah; if (s !== undefined) w.buka(1, s); w.ambil(1, this.tujuan); } }
  coba(t) {
    if (t < (this.tembak || 0) || !this.w.babak.tas[1].length) return; const a = this.saya, d = this.dia, j = Math.hypot(a.x - d.tx, a.z - d.tz), y = a.jongkok ? .6 : 1;
    if (j > 5.5 || this.k.sinar({ x: d.tx, y: 1.2, z: d.tz }, { x: a.x, y, z: a.z }) < 1) return; this.tembak = t + 1800 + Math.random() * 1500; d.tyaw = Math.atan2(d.tx - a.x, d.tz - a.z); this.w.lempar(1, { yaw: d.tyaw + (Math.random() - .5) * .22, pitch: Math.atan2(y - 1.2 + 2.5 * (j / 9.5) ** 2, j) });
  }
}
