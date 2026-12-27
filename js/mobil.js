// Balap mobil 3D. Setiap perangkat menghitung mobilnya sendiri dan saling mengirim posisi.
import * as THREE from 'three';
import { Rakit, acakTetap } from './rakit.js';
import { buatKarakter } from './karakter.js';
import { PUTARAN } from './permainan.js';

const P = Math.PI, LB = 5.6, N = 480;
const SIRKUIT = [
  [[0, -44], [34, -46], [58, -30], [46, -8], [62, 14], [50, 40], [18, 34], [4, 14], [-14, 26], [-40, 42], [-60, 24], [-48, 0], [-58, -28], [-32, -44]],
  [[0, -36], [40, -40], [66, -18], [60, 14], [36, 18], [22, 0], [2, 4], [6, 30], [-14, 48], [-46, 40], [-40, 14], [-62, -4], [-54, -34], [-26, -32]],
  [[0, -50], [44, -48], [52, -20], [26, -14], [24, 10], [54, 18], [50, 46], [14, 50], [-6, 30], [-30, 44], [-60, 36], [-54, 6], [-30, -4], [-46, -34]],
];
function modelMobil(warna, gaya) {
  const g = new THREE.Group(), r = new Rakit(), G = '#24262c';
  r.kotak(1.7, .42, 3.5, warna, 0, .55, 0).kotak(1.5, .2, 1, warna, 0, .84, 1.15, .1).kotak(1.6, .3, .9, warna, 0, .88, -1.25).kotak(1.35, .1, 1.3, G, 0, .8, -.15).kotak(1.42, .38, .05, '#a9e2f2', 0, 1.08, .62, -.45)
    .kotak(1.6, .06, .4, G, 0, 1.42, -1.6).kotak(.07, .35, .2, G, .6, 1.2, -1.6).kotak(.07, .35, .2, G, -.6, 1.2, -1.6).kotak(1.76, .16, .2, G, 0, .42, 1.76).kotak(1.76, .16, .2, G, 0, .42, -1.76).kotak(.26, .02, 1.1, '#ffffff', 0, .95, 1.1, .1);
  for (const s of [-1, 1]) r.bola(.14, '#fff6c2', s * .58, .66, 1.72, 1, 1, .5).kotak(.3, .12, .05, '#ff3b3b', s * .58, .68, -1.76);
  const b = r.mesh(); b.castShadow = true; g.add(b); const roda = [];
  for (const [x, z] of [[.85, 1.1], [-.85, 1.1], [.85, -1.1], [-.85, -1.1]]) { const p = new THREE.Group(), w = new Rakit().tabung(.37, .37, .3, G, 0, 0, 0, 0, 0, P / 2, 20).tabung(.2, .2, .32, '#cfd6da', 0, 0, 0, 0, 0, P / 2, 8).mesh(); w.castShadow = true; p.add(w); p.position.set(x, .37, z); g.add(p); roda.push([p, w]); }
  const k = buatKarakter(gaya); k.keranjang.visible = false; k.grup.scale.setScalar(1.15); k.grup.position.set(0, .22, -.35); g.add(k.grup);
  return { g, roda, k };
}
export class Balap {
  constructor({ sirkuit, tunggu, aku, gaya, robot }) {
    this.aku = aku; this.robot = robot; this.mulai = performance.now() + tunggu * 1000; const s = this.adegan = new THREE.Scene(); s.background = new THREE.Color('#9ad8ee'); s.fog = new THREE.Fog('#9ad8ee', 70, 190);
    s.add(new THREE.HemisphereLight('#ffffff', '#8fae78', 2.2)); this.surya = new THREE.DirectionalLight('#fff0d0', 1.7); this.surya.castShadow = true; this.surya.shadow.mapSize.setScalar(1024); Object.assign(this.surya.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); this.surya.shadow.normalBias = .05; s.add(this.surya, this.surya.target);
    const kurva = new THREE.CatmullRomCurve3((SIRKUIT[sirkuit] || SIRKUIT[0]).map(([x, z]) => new THREE.Vector3(x * 1.25, 0, z * 1.25)), true, 'catmullrom', .5); const t = this.titik = kurva.getSpacedPoints(N).slice(0, N);
    this.arah = t.map((a, i) => t[(i + 1) % N].clone().sub(t[(i + N - 1) % N]).normalize()); this.panjang = kurva.getLength();
    const pita = (dalam, luar, y, warna) => { const pos = [], col = [], c = new THREE.Color(); for (let i = 0; i < N; i++) { const j = (i + 1) % N, q = (k, o) => [t[k].x - this.arah[k].z * o, y, t[k].z + this.arah[k].x * o], a = q(i, dalam), b = q(i, luar), d = q(j, dalam), e = q(j, luar); const w = warna(i); if (!w) continue; pos.push(...a, ...b, ...d, ...b, ...e, ...d); c.set(w); for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; s.add(m); };
    const tanah = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshLambertMaterial({ color: '#79bd5c' })); tanah.rotation.x = -P / 2; tanah.position.y = -.06; tanah.receiveShadow = true; s.add(tanah);
    pita(-LB, LB, .02, () => '#5b6068'); pita(LB - .5, LB + .4, .05, (i) => (i % 6 < 3 ? '#e2353f' : '#ffffff')); pita(-LB - .4, -LB + .5, .05, (i) => (i % 6 < 3 ? '#e2353f' : '#ffffff')); pita(-.12, .12, .045, (i) => (i % 10 < 5 ? '#ffffff' : null));
    const r = new Rakit(), acak = acakTetap(31 + sirkuit), taruh = (i, x = 0) => r.letak(t[i].x - this.arah[i].z * x, 0, t[i].z + this.arah[i].x * x, Math.atan2(this.arah[i].x, this.arah[i].z));
    taruh(0); for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) r.kotak(.8, .02, .8, (i + j) % 2 ? '#ffffff' : '#222222', -5.2 + i * .8, .06, j * .8);
    for (const x of [-6.6, 6.6]) r.kotak(.4, 6, .4, '#3a4150', x, 3, 0); r.kotak(13.6, 1.3, .3, '#d32f55', 0, 5.6, 0); for (let i = 0; i < 16; i++) r.kotak(.8, .3, .32, i % 2 ? '#ffffff' : '#222222', -6 + i * .8, 4.8, 0);
    this.panah = [70, 165, 260, 350, 430].map((i, n) => { const x = [-2, 2, 0, 2.4, -2.4][n]; taruh(i, x); for (let k = 0; k < 3; k++) for (const a of [-1, 1]) r.kotak(1.3, .03, .4, '#ffd21f', a * .5, .08, k * 1 - 1, 0, a * .7); return { x: t[i].x - this.arah[i].z * x, z: t[i].z + this.arah[i].x * x }; });
    r.letak(); const jauh = (x, z) => Math.min(...t.map((a) => (a.x - x) ** 2 + (a.z - z) ** 2)) > 130;
    for (let i = 0; i < 420; i++) { const x = (acak() - .5) * 230, z = (acak() - .5) * 190; if (!jauh(x, z)) continue; const b = 1 + acak() * .9; if (i % 9 === 0) { const h = 5 + acak() * 9; r.kotak(7, h, 7, ['#f2c9a1', '#e58f7b', '#a9c6df', '#f3e2b3'][i % 4], x, h / 2, z); for (let k = 1; k < h / 2.2; k++) r.kotak(7.05, .7, 5, '#5d7f96', x, k * 2.2, z).kotak(5, .7, 7.05, '#5d7f96', x, k * 2.2, z); r.kotak(7.4, .4, 7.4, '#ffffff', x, h, z); } else r.tabung(.25 * b, .32 * b, 1.7 * b, '#7b5434', x, .8 * b, z, 0, 0, 0, 7).bola(1.5 * b, i % 2 ? '#3f9148' : '#5aa84e', x, 2.7 * b, z, 1, 1.15, 1, 9); }
    const m = r.mesh(); m.castShadow = true; m.receiveShadow = true; s.add(m);
    this.mobil = [0, 1].map((n) => { const v = modelMobil(['#d32f55', '#2a5fc9'][n], gaya[n]); s.add(v.g); const i = N - 5, x = n ? 2.2 : -2.2; return { ...v, x: t[i].x - this.arah[i].z * x, z: t[i].z + this.arah[i].x * x, r: Math.atan2(this.arah[i].x, this.arah[i].z), vx: 0, vz: 0, i, maju: -5, p: 0, laju: 0, belok: 0, dorong: 0 }; });
    this.tuju = null; this.kam = new THREE.Vector3(); this.kamera = new THREE.PerspectiveCamera(64, 1, .2, 320); this.baru = true;
  }
  lawan(d) { if ([d.x, d.z, d.r, d.v, d.p].every(Number.isFinite)) this.tuju = d; }
  kirim() { const m = this.mobil[this.aku]; return { t: 'm', x: +m.x.toFixed(2), z: +m.z.toFixed(2), r: +m.r.toFixed(3), v: +m.laju.toFixed(1), p: +(m.maju / N).toFixed(4) }; }
  lacak(m) { // titik lintasan terdekat hanya dicari di sekitar posisi terakhir, jadi memotong jalan tidak dihitung
    let b = 0, d = 1e9; for (let k = -10; k <= 14; k++) { const a = this.titik[(m.i + k + N) % N], e = (a.x - m.x) ** 2 + (a.z - m.z) ** 2; if (e < d) { d = e; b = k; } } m.i = (m.i + b + N) % N; m.maju += b; m.jarak = Math.sqrt(d);
  }
  fisika(m, gas, belok, rem, dt) {
    const sx = Math.sin(m.r), cz = Math.cos(m.r); let v = m.vx * sx + m.vz * cz, l = m.vx * cz - m.vz * sx; const luar = m.jarak > LB + .8;
    m.dorong = Math.max(0, m.dorong - dt); const maks = luar ? 11 : m.dorong ? 40 : 28; v += gas * (m.dorong ? 34 : 15) * dt; if (rem) v -= (v > 0 ? 30 : 9) * dt; if (!gas && !rem) v -= v * .6 * dt; if (v > maks) v -= (v - maks) * 3 * dt; v = Math.max(-7, v);
    m.belok += (belok - m.belok) * Math.min(1, dt * 9); m.r += m.belok * 1.95 * Math.max(-1, Math.min(1, v / 9)) * (v > 20 ? 20 / v * .3 + .7 : 1) * dt; l *= Math.exp(-dt * 6);
    const s2 = Math.sin(m.r), c2 = Math.cos(m.r); const nl = l + v * (sx * c2 - cz * s2) * .75; m.vx = s2 * v + c2 * nl; m.vz = c2 * v - s2 * nl; m.x += m.vx * dt; m.z += m.vz * dt; m.laju = v; this.lacak(m);
    for (const a of this.panah) if (Math.hypot(a.x - m.x, a.z - m.z) < 2.1 && m.dorong < .9) { m.dorong = 1.3; if (m === this.mobil[this.aku]) this.on?.('panah'); }
    m.sesat = m.jarak > 17 ? (m.sesat || 0) + dt : 0; if (m.sesat > 1) { const a = this.titik[m.i], d = this.arah[m.i]; Object.assign(m, { x: a.x, z: a.z, r: Math.atan2(d.x, d.z), vx: 0, vz: 0, sesat: 0 }); }
  }
  langkah(dt, inp) {
    const t = performance.now(), jalan = t > this.mulai && !this.berhenti, saya = this.mobil[this.aku], dia = this.mobil[1 - this.aku];
    if (jalan) this.fisika(saya, inp.gas, inp.belok, inp.rem, dt); else if (this.berhenti) this.fisika(saya, 0, 0, saya.laju > 1, dt);
    if (this.robot) { if (jalan) { const n = this.titik[(dia.i + 11) % N], a = Math.atan2(n.x - dia.x, n.z - dia.z) - dia.r, b = Math.atan2(Math.sin(a), Math.cos(a)); this.fisika(dia, dia.laju < 21 - Math.abs(b) * 9 ? .8 : 0, Math.max(-1, Math.min(1, b * 2.6)), false, dt); } } else if (this.tuju) {
      const d = this.tuju, h = Math.min(1, dt * 11); dia.laju = d.v; dia.x += (d.x - dia.x) * h + Math.sin(d.r) * d.v * dt * .55; dia.z += (d.z - dia.z) * h + Math.cos(d.r) * d.v * dt * .55; dia.r += Math.atan2(Math.sin(d.r - dia.r), Math.cos(d.r - dia.r)) * h; dia.maju = d.p * N;
    }
    const dx = saya.x - dia.x, dz = saya.z - dia.z, j = Math.hypot(dx, dz); if (j < 2.5 && j > .01) { const k = (2.5 - j); saya.x += dx / j * k; saya.z += dz / j * k; saya.vx += dx / j * 4; saya.vz += dz / j * 4; if (this.robot) { dia.vx -= dx / j * 3; dia.vz -= dz / j * 3; } if (!this.tumbuk || t - this.tumbuk > 500) { this.tumbuk = t; this.on?.('tumbuk'); } }
    for (const m of this.mobil) { m.g.position.set(m.x, 0, m.z); m.g.rotation.set(0, m.r, -m.belok * Math.min(1, m.laju / 20) * .05); m.roda.forEach(([p, w], i) => { if (i < 2) p.rotation.y = m.belok * .45; w.rotation.x += m.laju * dt / .37; }); m.k.animasi(dt, { jongkok: false }); }
    const s = Math.sin(saya.r), c = Math.cos(saya.r), jk = 7.4 + Math.max(0, saya.laju) * .05, tx = saya.x - s * jk, tz = saya.z - c * jk, h = this.baru ? 1 : Math.min(1, dt * 7); this.baru = false; this.kam.x += (tx - this.kam.x) * h; this.kam.z += (tz - this.kam.z) * h; this.kam.y = 3.9;
    this.kamera.position.copy(this.kam); this.kamera.lookAt(saya.x + s * 5, 1.1, saya.z + c * 5); const f = 62 + Math.max(0, saya.laju) * .35 + (innerWidth < innerHeight ? 14 : 0); this.kamera.fov += (f - this.kamera.fov) * Math.min(1, dt * 4);
    this.surya.position.set(saya.x + 14, 34, saya.z + 18); this.surya.target.position.set(saya.x, 0, saya.z);
  }
  info() { const m = this.mobil[this.aku], l = this.mobil[1 - this.aku]; return { putaran: Math.min(PUTARAN, Math.max(1, Math.floor(m.maju / N) + 1)), posisi: m.maju >= l.maju ? 1 : 2, laju: Math.round(Math.max(0, m.laju) * 5), salah: m.laju > 3 && Math.sin(m.r) * this.arah[m.i].x + Math.cos(m.r) * this.arah[m.i].z < -.4 }; }
  gambar(g) { this.kamera.aspect = innerWidth / innerHeight; this.kamera.updateProjectionMatrix(); g.render(this.adegan, this.kamera); }
  buang() { for (const m of this.mobil) m.k.buang(); this.adegan.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); this.surya.shadow.dispose(); }
}
