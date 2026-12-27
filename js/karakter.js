// Karakter dan lemari penampilan.
import * as THREE from 'three';
import { Rakit } from './rakit.js';

const P = Math.PI;
export const KULIT = ['#fbdcc3', '#f0c19a', '#d99f72', '#b0764b', '#7c4e30'];
export const WARNA_RAMBUT = ['#2a1c18', '#5a3523', '#a5673a', '#e2b45c', '#c2455a', '#7a5bb5', '#f0eadf'];
export const WARNA_BAJU = ['#e8506e', '#f4b62c', '#3f9e76', '#3c79d6', '#8c5cc9', '#f29ac0', '#f6f1e6', '#2d3038'];
// kunci: true berarti hanya bisa didapat dengan menang
export const WARNA_BULU = ['#f2a154', '#f6efe4', '#8d8f98', '#6b4a35', '#6cc06a', '#f3a6c4', '#6fb4e8', '#35373f'];
const POSTUR = { mungil: [.86, 1.14], sedang: [1, 1], jangkung: [1.12, .88] }, TUBUH = { ramping: .86, sedang: 1, berisi: 1.24 };
export const LEMARI = {
  bentuk: { nama: 'Bentuk', isi: { orang: { nama: 'Orang' }, kucing: { nama: 'Kucing' }, kelinci: { nama: 'Kelinci' }, panda: { nama: 'Panda' }, dino: { nama: 'Dino' }, robot: { nama: 'Robot' } } },
  postur: { nama: 'Tinggi badan', isi: { mungil: { nama: 'Mungil' }, sedang: { nama: 'Sedang' }, jangkung: { nama: 'Jangkung' } } },
  tubuh: { nama: 'Bentuk tubuh', isi: { ramping: { nama: 'Ramping' }, sedang: { nama: 'Sedang' }, berisi: { nama: 'Berisi' } } },
  rambut: { nama: 'Rambut', isi: { bob: { nama: 'Bob' }, pendek: { nama: 'Pendek' }, hijab: { nama: 'Hijab' }, kuncir: { nama: 'Kuncir kuda', kunci: 1 }, sanggul: { nama: 'Sanggul', kunci: 1 }, panjang: { nama: 'Lurus panjang', kunci: 1 }, ikal: { nama: 'Ikal', kunci: 1 } } },
  baju: { nama: 'Baju', isi: { kemeja: { nama: 'Kemeja' }, kaos: { nama: 'Kaos' }, gaun: { nama: 'Gaun', kunci: 1 }, blazer: { nama: 'Blazer', kunci: 1 }, kebaya: { nama: 'Kebaya', kunci: 1 }, pesta: { nama: 'Gaun pesta', kunci: 1 } } },
  hiasan: { nama: 'Hiasan', isi: { tanpa: { nama: 'Tanpa' }, kacamata: { nama: 'Kacamata' }, pita: { nama: 'Pita', kunci: 1 }, bunga: { nama: 'Bunga', kunci: 1 }, mutiara: { nama: 'Mutiara', kunci: 1 }, mahkota: { nama: 'Mahkota', kunci: 1 }, sayap: { nama: 'Sayap peri', kunci: 1 } } },
  efek: { nama: 'Efek', isi: { tanpa: { nama: 'Tanpa' }, kilau: { nama: 'Kilau emas', kunci: 1 }, kelopak: { nama: 'Kelopak bunga', kunci: 1 } } },
};
export const AWAL = { bentuk: 'orang', postur: 'sedang', tubuh: 'sedang', warnaBulu: 0, rambut: 'bob', baju: 'kemeja', hiasan: 'tanpa', efek: 'tanpa', kulit: 1, warnaRambut: 0, warnaBaju: 0 };
export function rapikan(g) {
  const h = { ...AWAL }; g = g && typeof g === 'object' ? g : {};
  for (const k of Object.keys(LEMARI)) if (Object.hasOwn(LEMARI[k].isi, g[k])) h[k] = g[k];
  for (const [k, d] of [['kulit', KULIT], ['warnaRambut', WARNA_RAMBUT], ['warnaBaju', WARNA_BAJU], ['warnaBulu', WARNA_BULU]]) if (Number.isInteger(g[k]) && d[g[k]]) h[k] = g[k];
  return h;
}

function kepalaHewan(r, g, w) {
  const R = .22, tua = '#26242a', robot = g.bentuk === 'robot', panda = g.bentuk === 'panda', dino = g.bentuk === 'dino';
  if (robot) {
    r.kotak(.38, .32, .32, w, 0, 0, 0).kotak(.32, .2, .02, '#1c2430', 0, .01, .162).tabung(.012, .012, .1, '#aeb7bd', 0, .2, 0).bola(.032, '#ff5d5d', 0, .265, 0).tabung(.05, .05, .05, '#aeb7bd', .21, 0, 0, 0, 0, P / 2).tabung(.05, .05, .05, '#aeb7bd', -.21, 0, 0, 0, 0, P / 2);
    for (const s of [-1, 1]) r.bola(.036, '#7ff0ff', s * .08, .03, .174, 1, 1.25, .3, 14); r.cincin(.04, .008, '#7ff0ff', 0, -.03, .174, 0, 0, P, P); return;
  }
  r.bola(R, w, 0, 0, 0, 1.04, .94, .96, 26);
  for (const s of [-1, 1]) {
    if (g.bentuk === 'kucing') r.tambah(new THREE.ConeGeometry(.075, .15, 4), w, s * .13, .2, 0, 0, P / 4, s * -.3).tambah(new THREE.ConeGeometry(.045, .1, 4), '#f7b3bd', s * .128, .195, .028, 0, P / 4, s * -.3);
    if (g.bentuk === 'kelinci') r.bola(.06, w, s * .085, .32, -.02, .85, 2.7, .55).bola(.036, '#f7b3bd', s * .085, .32, .012, .8, 3.3, .3);
    if (panda) r.bola(.075, tua, s * .165, .165, -.01, 1, 1, .6).bola(.058, tua, s * .085, -.002, .165, .95, 1.25, .6);
    if (dino) r.bola(.014, tua, s * .035, -.03, .325, 1, 1, 1, 8);
    r.bola(.03, panda ? '#ffffff' : tua, s * .085, .015, dino ? .182 : .197, .8, 1.15, .5, 12).bola(panda ? .018 : .01, panda ? tua : '#ffffff', s * .085 + (panda ? 0 : .009), .03 - (panda ? .012 : 0), dino ? .197 : .212, 1, 1, .5, 8).bola(.03, '#f58f92', s * .145, -.055, .15, 1, .6, .4, 12);
    if (g.bentuk === 'kucing') for (const k of [-1, 1]) r.kotak(.1, .004, .004, '#ffffff', s * .15, -.055 + k * .014, .185, 0, s * .5, s * k * .16);
  }
  if (dino) { r.bola(.13, w, 0, -.055, .2, 1.05, .7, 1).cincin(.06, .006, tua, 0, -.075, .315, .3, 0, P, P); for (let i = 0; i < 4; i++) { const a = -.1 + i * .5; r.tambah(new THREE.ConeGeometry(.04, .09, 4), '#ffd54a', 0, Math.cos(a) * .235, -Math.sin(a) * .235, -a, 0, 0); } } else {
    r.bola(.065, panda ? '#ffffff' : '#fff6ea', 0, -.06, .175, 1.25, .8, .7).bola(.02, panda ? tua : '#e8707f', 0, -.035, .224, 1.3, .8, .7, 10).cincin(.018, .004, tua, .018, -.065, .222, .2, 0, P, P).cincin(.018, .004, tua, -.018, -.065, .222, .2, 0, P, P);
    if (g.bentuk === 'kelinci') r.kotak(.026, .026, .008, '#ffffff', 0, -.092, .216);
  }
}

function buatKepala(g, kulit, rw, bw) {
  const r = new Rakit(), R = .215;
  if (g.bentuk !== 'orang') { kepalaHewan(r, g, kulit); g = { ...g, rambut: '' }; } else {
  r.bola(R, kulit, 0, 0, 0, 1, .96, .95, 26);
  for (const s of [-1, 1]) {
    r.bola(.03, '#2b1d1a', s * .08, -.005, .188, .85, 1.35, .5, 12).bola(.01, '#ffffff', s * .08 + .009, .014, .203, 1, 1, .5, 8);
    r.bola(.032, '#f58f92', s * .13, -.06, .158, 1, .6, .4, 12);
    r.kotak(.022, .006, .006, '#2b1d1a', s * .108, .026, .184, 0, s * .4, s * .5);
    r.kotak(.045, .009, .008, g.rambut === 'hijab' ? '#3a2620' : rw, s * .082, .062, .188, -.2, s * .35, 0);
  }
  r.cincin(.026, .0055, '#b43f4c', 0, -.062, .19, .25, 0, P, P).bola(.013, kulit, 0, -.03, .206, 1, .8, 1, 8);
  }
  if (g.rambut === 'hijab') {
    r.tambah(new THREE.SphereGeometry(R * 1.13, 26, 18, 0, P * 2, .82, P - .82), bw, 0, .005, -.012, P / 2);
    r.cincin(.168, .013, bw, 0, .005, .168).tabung(.15, .27, .2, bw, 0, -.23, -.005, 0, 0, 0, 24).bola(.09, bw, .02, -.2, .13, 1.2, .8, .6);
    r.bola(.014, '#f0c54d', .1, -.19, .19, 1, 1, 1, 8);
  } else if (g.rambut) {
    r.bola(.035, kulit, .21, -.02, 0, .5, 1, .8, 10).bola(.035, kulit, -.21, -.02, 0, .5, 1, .8, 10);
    r.tambah(new THREE.SphereGeometry(R * 1.09, 26, 14, 0, P * 2, 0, 1.6), rw, 0, .012, -.012, -.42);
    for (let i = 0; i < 5; i++) { const a = -.72 + i * .36; r.bola(.062, rw, Math.sin(a) * .185, .125 - Math.abs(a) * .03, Math.cos(a) * .165, 1, .62, .55, 12); }
    if (g.rambut === 'bob') r.bola(.2, rw, 0, -.05, -.075, 1.17, 1, .85).bola(.07, rw, .19, -.09, .045, .55, 1.5, 1).bola(.07, rw, -.19, -.09, .045, .55, 1.5, 1);
    if (g.rambut === 'pendek') r.bola(.19, rw, 0, .02, -.06, 1.12, .95, .95).bola(.05, rw, .05, .225, .02, 1.6, .6, 1);
    if (g.rambut === 'kuncir') r.bola(.19, rw, 0, .02, -.055, 1.12, .95, .95).cincin(.035, .014, '#ffd54a', 0, .13, -.225, .5).bola(.075, rw, 0, .1, -.29, .9, 1, .9).bola(.07, rw, 0, -.01, -.325, .85, 1.4, .8).bola(.05, rw, 0, -.14, -.31, .8, 1.6, .7);
    if (g.rambut === 'sanggul') r.bola(.19, rw, 0, .02, -.055, 1.12, .95, .95).bola(.1, rw, 0, .235, -.075).cincin(.07, .016, '#ffd54a', 0, .175, -.06, P / 2 - .3).bola(.026, rw, .2, -.08, .07, .5, 2.6, .6, 10).bola(.026, rw, -.2, -.08, .07, .5, 2.6, .6, 10);
    if (g.rambut === 'panjang') r.bola(.2, rw, 0, -.13, -.09, 1.18, 1.65, .72).bola(.065, rw, .19, -.15, .04, .55, 2.6, .8).bola(.065, rw, -.19, -.15, .04, .55, 2.6, .8);
    if (g.rambut === 'ikal') for (let i = 0; i < 26; i++) { const a = P * .72 + (i % 9) / 8 * P * 1.56 - P * .5 - P * .22, t = Math.floor(i / 9); r.bola(.075 - t * .004, rw, Math.sin(a + P) * -.215, .05 - t * .125, -Math.abs(Math.cos(a)) * .16 - .03, 1, 1, 1, 10); }
  }
  const tutup = g.rambut === 'hijab' ? .035 : 0;
  if (g.hiasan === 'kacamata') r.cincin(.056, .007, '#3a2a2a', .08, -.003, .212, 0, .2).cincin(.056, .007, '#3a2a2a', -.08, -.003, .212, 0, -.2).kotak(.04, .008, .008, '#3a2a2a', 0, .005, .222);
  if (g.hiasan === 'pita') r.tabung(.005, .07, .11, '#ff5d8f', .185 + tutup, .2 + tutup, .03, 0, 0, P / 2 + .4).tabung(.07, .005, .11, '#ff5d8f', .08 + tutup, .245 + tutup, .03, 0, 0, P / 2 + .4).bola(.03, '#ffd1df', .133 + tutup, .223 + tutup, .04);
  if (g.hiasan === 'bunga') for (const [x, y, z, w] of [[.17, .13, .08, '#ff7aa8'], [.115, .19, .08, '#fff4e4'], [.2, .06, .05, '#ffc83d']]) { for (let i = 0; i < 5; i++) { const a = i / 5 * P * 2; r.bola(.022, w, x + tutup + Math.cos(a) * .025, y + tutup + Math.sin(a) * .025, z + tutup, 1, 1, .6, 9); } r.bola(.016, '#f5a300', x + tutup, y + tutup, z + tutup + .014, 1, 1, 1, 8); }
  if (g.hiasan === 'mahkota') { const y = .225 + tutup + (g.rambut === 'sanggul' ? .06 : 0); r.cincin(.115, .014, '#f6c93b', 0, y, .02, P / 2); for (let i = 0; i < 9; i++) { const a = i / 9 * P * 2, t = i % 2 ? .06 : .09; r.tabung(.002, .024, t, '#f6c93b', Math.sin(a) * .115, y + t / 2, .02 + Math.cos(a) * .115, 0, 0, 0, 6).bola(.012, i % 2 ? '#ff5d8f' : '#7fd8ff', Math.sin(a) * .115, y + t + .006, .02 + Math.cos(a) * .115, 1, 1, 1, 8); } }
  if (g.hiasan === 'mutiara') { for (const s of [-1, 1]) r.bola(.02, '#fffaf0', s * .225, -.07, .02, 1, 1, 1, 10); for (let i = 0; i < 11; i++) { const a = -1.1 + i * .22; r.bola(.016, '#fffaf0', Math.sin(a) * .13, -.235 - Math.cos(a) * .02, Math.cos(a) * .13 + .012, 1, 1, 1, 8); } }
  return r.mesh();
}

function buatBadan(g, kulit, bw) {
  const r = new Rakit(), putih = '#fffaf0', tua = new THREE.Color(bw).multiplyScalar(.72).getStyle(), emas = '#f0c54d';
  r.tabung(.055, .06, .08, kulit, 0, .5, 0);
  if (g.bentuk === 'kucing') r.cincin(.13, .026, kulit, 0, .12, -.27, 0, P / 2, 0, P * 1.1);
  if (g.bentuk === 'kelinci') r.bola(.07, '#ffffff', 0, .06, -.2); if (g.bentuk === 'panda') r.bola(.05, '#26242a', 0, .06, -.19);
  if (g.bentuk === 'dino') r.tabung(.09, .015, .36, kulit, 0, -.02, -.28, 1.1).tambah(new THREE.ConeGeometry(.035, .08, 4), '#ffd54a', 0, .06, -.3, -.6);
  if (g.baju === 'kemeja') { r.tabung(.13, .165, .42, bw, 0, .26, 0, 0, 0, 0, 22).tabung(.165, .168, .07, '#39404f', 0, .03, 0, 0, 0, 0, 22).kotak(.075, .05, .02, putih, .045, .455, .115, .2, 0, -.6).kotak(.075, .05, .02, putih, -.045, .455, .115, .2, 0, .6).kotak(.022, .3, .01, tua, 0, .27, .148, -.08); for (let i = 0; i < 3; i++) r.bola(.011, putih, 0, .38 - i * .09, .147 + i * .007, 1, 1, 1, 8); }
  if (g.baju === 'kaos') r.tabung(.13, .17, .44, bw, 0, .25, 0, 0, 0, 0, 22).cincin(.066, .014, tua, 0, .465, 0, P / 2).bola(.05, putih, 0, .3, .13, 1, .95, .35).bola(.02, '#f5a300', 0, .3, .15, 1, 1, .4, 8);
  if (g.baju === 'gaun') { r.tabung(.125, .125, .22, bw, 0, .36, 0, 0, 0, 0, 22).tabung(.13, .31, .4, bw, 0, .06, 0, 0, 0, 0, 28).cincin(.31, .016, putih, 0, -.14, 0, P / 2).tabung(.13, .135, .05, putih, 0, .26, 0, 0, 0, 0, 22).bola(.032, putih, 0, .26, .14, 1.6, .8, .6); for (let i = 0; i < 12; i++) r.bola(.016, putih, Math.sin(i * .524) * .24, .02 + (i % 2) * .07, Math.cos(i * .524) * (.24 - (i % 2) * .0), 1, 1, 1, 7); }
  if (g.baju === 'blazer') r.tabung(.135, .175, .46, bw, 0, .24, 0, 0, 0, 0, 22).tambah(new THREE.ConeGeometry(.075, .2, 3), putih, 0, .385, .1, P, 0, 0, 1, 1, .5).kotak(.05, .2, .015, tua, .055, .38, .135, -.08, 0, -.32).kotak(.05, .2, .015, tua, -.055, .38, .135, -.08, 0, .32).bola(.014, emas, 0, .24, .165, 1, 1, 1, 8).bola(.014, emas, 0, .17, .17, 1, 1, 1, 8).kotak(.06, .012, .012, emas, .085, .33, .14);
  if (g.baju === 'kebaya') { r.tabung(.13, .175, .46, bw, 0, .24, 0, 0, 0, 0, 22).cincin(.175, .012, emas, 0, .015, 0, P / 2).tabung(.17, .15, .42, '#6b3a24', 0, -.2, 0, 0, 0, 0, 22).tabung(.145, .15, .05, emas, 0, .27, 0, 0, 0, 0, 22).kotak(.03, .4, .012, emas, 0, .24, .155, -.09); for (let i = 0; i < 24; i++) { const a = i * P / 4 + (i % 16 > 7 ? .39 : 0); r.bola(.018, i % 3 ? '#e6b35a' : '#f7e7c4', Math.sin(a) * .16, -.07 - Math.floor(i / 8) * .11, Math.cos(a) * .16, 1, 1, 1, 7); } for (let i = 0; i < 5; i++) r.bola(.016, '#ffe9f0', .07, .4 - i * .055, .135, 1, 1, .5, 7); }
  if (g.baju === 'pesta') { r.tabung(.125, .12, .22, bw, 0, .36, 0, 0, 0, 0, 22); for (let i = 0; i < 3; i++) r.tabung(.13 + i * .07, .24 + i * .06, .19, i % 2 ? putih : bw, 0, .19 - i * .15, 0, 0, 0, 0, 30).cincin(.24 + i * .06, .012, emas, 0, .097 - i * .15, 0, P / 2); r.cincin(.122, .014, emas, 0, .27, 0, P / 2); for (let i = 0; i < 20; i++) r.bola(.012, emas, Math.sin(i * 1.3) * .127, .3 + (i % 5) * .035, Math.cos(i * 1.3) * .127, 1, 1, 1, 6); }
  if (g.hiasan === 'sayap') for (const s of [-1, 1]) r.tambah(new THREE.SphereGeometry(.2, 16, 10), '#d8f3ff', s * .22, .42, -.2, 0, s * .4, s * -.7, .6, 1.25, .06).tambah(new THREE.SphereGeometry(.14, 16, 10), '#ffd9ec', s * .19, .16, -.19, 0, s * .4, s * .6 + P, .6, 1.2, .07);
  return r.mesh();
}

export function buatKarakter(gaya) {
  const g = rapikan(gaya), hewan = g.bentuk !== 'orang', kulit = !hewan ? KULIT[g.kulit] : g.bentuk === 'panda' ? '#f8f6f0' : WARNA_BULU[g.warnaBulu], rw = WARNA_RAMBUT[g.warnaRambut], bw = WARNA_BAJU[g.warnaBaju];
  const grup = new THREE.Group(), isi = new THREE.Group(); grup.add(isi);
  const badan = new THREE.Group(); badan.position.y = .46; isi.add(badan);
  badan.add(buatBadan(g, kulit, bw));
  const [sP, sK] = POSTUR[g.postur], sT = TUBUH[g.tubuh]; isi.scale.setScalar(sP); badan.scale.set(sT, 1, sT);
  const kepala = new THREE.Group(); kepala.position.y = .7 + (sK - 1) * .2; kepala.scale.set(sK / sT, sK, sK / sT); kepala.add(buatKepala(g, kulit, rw, bw)); badan.add(kepala);
  const rok = ['gaun', 'pesta', 'kebaya'].includes(g.baju), celana = g.baju === 'blazer' ? '#2d3038' : '#39404f';
  const lengan = [], kaki = [], anggota = g.bentuk === 'panda' ? '#26242a' : kulit;
  for (const s of [-1, 1]) {
    const a = new THREE.Group(); a.position.set(s * .165, .43, 0);
    const pendek = g.baju === 'kaos' || rok && g.baju !== 'kebaya';
    const ra = new Rakit().bola(.056, bw, 0, 0, 0, 1, 1, 1, 12).tabung(.045, .04, .3, anggota, 0, -.16, 0, 0, 0, 0, 12).tabung(.054, .052, pendek ? .1 : .27, bw, 0, pendek ? -.05 : -.135, 0, 0, 0, 0, 14).bola(.047, anggota, 0, -.32, 0, 1, 1.1, 1, 12);
    if (g.baju === 'pesta' || g.baju === 'gaun') ra.bola(.075, bw, 0, -.02, 0, 1, .9, 1, 12);
    a.add(ra.mesh()); a.rotation.z = s * .16; badan.add(a); lengan.push(a);
    const k = new THREE.Group(); k.position.set(s * .075 * sT, .47, 0); k.scale.x = k.scale.z = sT;
    const rk = new Rakit().tabung(.056, .05, .38, rok ? kulit : celana, 0, -.2, 0, 0, 0, 0, 12).bola(.066, rok ? bw : '#fbfaf5', 0, -.425, .025, .85, .6, 1.35, 12);
    if (!rok) rk.kotak(.09, .018, .16, tuaSol, 0, -.457, .025);
    k.add(rk.mesh()); isi.add(k); kaki.push(k);
  }
  // Keranjang di lengan kiri
  const keranjang = new THREE.Group(); keranjang.position.set(.3, .1, .06);
  keranjang.add(new Rakit().tabung(.13, .095, .13, '#d3a15f', 0, 0, 0, 0, 0, 0, 16).cincin(.13, .014, '#a8743a', 0, .065, 0, P / 2).cincin(.12, .01, '#a8743a', 0, .06, 0).mesh());
  badan.add(keranjang);
  const isiK = [];
  // Partikel efek
  let efek = null;
  if (g.efek !== 'tanpa') {
    const n = 16, geo = g.efek === 'kilau' ? new THREE.OctahedronGeometry(.022) : new THREE.SphereGeometry(.026, 8, 5);
    efek = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: g.efek === 'kilau' ? '#ffd84d' : '#ff9dc0' }), n); efek.frustumCulled = false; grup.add(efek);
  }
  grup.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.castShadow = true; });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sk = new THREE.Vector3();
  let fase = 0, waktu = Math.random() * 9, jong = 0, raih = 0, oleng = 0;
  return {
    grup, gaya: g, keranjang, tangan: lengan[0],
    raih() { raih = 1; },
    kena() { oleng = 1; },
    isiKeranjang(warna) {
      const i = isiK.length; if (i > 22) return;
      const b = new THREE.Mesh(KUBUS, new THREE.MeshLambertMaterial({ color: warna })); const a = i * 2.4, d = i ? .03 + (i % 3) * .025 : 0;
      b.position.set(Math.cos(a) * d, .05 + Math.floor(i / 5) * .032, Math.sin(a) * d); b.rotation.set(a, a * 2, 0); keranjang.add(b); isiK.push(b);
    },
    kosongkan() { for (const b of isiK) { keranjang.remove(b); b.material.dispose(); } isiK.length = 0; },
    animasi(dt, { laju = 0, jongkok = false, menang = false, sedih = false } = {}) {
      waktu += dt; fase += dt * laju * 3.6;
      const ay = Math.min(1, laju / 2.4) * .75, s = Math.sin(fase);
      kaki[0].rotation.x = s * ay; kaki[1].rotation.x = -s * ay;
      jong += ((jongkok ? 1 : 0) - jong) * Math.min(1, dt * 12);
      badan.position.y = .46 - jong * .2 + Math.abs(Math.cos(fase)) * ay * .035 + Math.sin(waktu * 2.2) * .004;
      badan.rotation.x = jong * .35; kaki[0].scale.y = kaki[1].scale.y = 1 - jong * .42; kaki[0].position.y = kaki[1].position.y = .47 - jong * .19;
      raih = Math.max(0, raih - dt * 2.4); const u = Math.sin(raih * P);
      lengan[0].rotation.x = -s * ay * .8 - u * 1.75; lengan[1].rotation.x = s * ay * .3 - .35;
      lengan[0].rotation.z = -.16; lengan[1].rotation.z = .3; isi.position.y = 0; kepala.rotation.set(Math.sin(waktu * 1.3) * .025 - jong * .3, 0, Math.sin(waktu * .9) * .035);
      if (menang) { lengan[0].rotation.set(0, 0, -2.5 + Math.sin(waktu * 9) * .25); isi.position.y = Math.abs(Math.sin(waktu * 4.6)) * .13; }
      if (sedih) kepala.rotation.x = .28;
      oleng = Math.max(0, oleng - dt * .9); isi.rotation.set(-Math.sin(oleng * P) * .28, 0, Math.sin(oleng * 22) * .16 * oleng);
      if (efek) {
        for (let i = 0; i < 16; i++) {
          const f = (waktu * .22 + i / 16) % 1, a = i * 2.4 + waktu * .7, naik = g.efek === 'kilau';
          v.set(Math.cos(a) * (.38 + (i % 3) * .06), naik ? f * 1.5 : 1.5 - f * 1.5, Math.sin(a) * (.38 + (i % 3) * .06));
          const u2 = Math.sin(f * P); sk.set(u2, u2 * (naik ? 1.5 : .35), u2); m.compose(v, q.setFromEuler(e.set(a, a * 1.3, 0)), sk); efek.setMatrixAt(i, m);
        }
        efek.instanceMatrix.needsUpdate = true;
      }
    },
    buang() { grup.removeFromParent(); grup.traverse((o) => { if (o.isMesh && o.geometry !== KUBUS) o.geometry.dispose(); }); },
  };
}
const tuaSol = '#c9c4b6';
const KUBUS = new THREE.BoxGeometry(.055, .055, .055);
