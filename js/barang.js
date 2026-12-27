// Daftar barang, warna, dan kelompoknya.
import { Rakit } from './rakit.js';
import { RAKITAN, geometriBagian } from './rakitan.js';

export const WARNA = {
  merah: '#e0303a', kuning: '#f7c600', hijau: '#2f9e4f', biru: '#2a66dd',
  ungu: '#8545cc', 'merah muda': '#f884b4', putih: '#f7f6f0', hitam: '#26272c',
};
const P = Math.PI, gelap = '#34363c', logam = '#b9c0c6', terang = '#e9e6da';
const kontras = (w) => (w === WARNA.hitam ? '#6a6d75' : w === WARNA.putih ? '#9aa0a5' : gelap);

export const KELOMPOK = {
  tulis: 'alat tulis', elektronik: 'barang elektronik', minum: 'tempat minum',
  meja: 'perlengkapan meja', dokumen: 'barang dari kertas', mainan: 'mainan',
};

export const TIPE = {
  mug: { nama: 'mug', kelompok: 'minum', buat: (r, w) => r.tabung(.05, .045, .11, w, 0, .055, 0).tabung(.042, .042, .004, '#5b3a22', 0, .111, 0).cincin(.032, .009, w, .055, .057, 0) },
  botol: { nama: 'botol minum', kelompok: 'minum', buat: (r, w) => r.tabung(.045, .045, .19, w, 0, .095, 0).tabung(.028, .045, .03, w, 0, .205, 0).tabung(.03, .03, .04, kontras(w), 0, .235, 0) },
  pulpen: { nama: 'pulpen', kelompok: 'tulis', buat: (r, w) => r.tabung(.013, .013, .17, w, 0, .014, 0, 0, 0, P / 2).tabung(.013, .002, .03, logam, .1, .014, 0, 0, 0, P / 2).kotak(.06, .006, .006, logam, -.05, .03, 0).tabung(.007, .007, .02, logam, -.095, .014, 0, 0, 0, P / 2) },
  spidol: { nama: 'spidol', kelompok: 'tulis', buat: (r, w) => r.tabung(.02, .02, .1, '#fbfaf5', -.03, .021, 0, 0, 0, P / 2).tabung(.023, .023, .075, w, .055, .023, 0, 0, 0, P / 2).tabung(.021, .021, .015, w, -.085, .021, 0, 0, 0, P / 2) },
  penghapus: { nama: 'penghapus', kelompok: 'tulis', buat: (r, w) => r.kotak(.07, .035, .05, w, .015, .018, 0).kotak(.035, .032, .046, terang, -.035, .018, 0) },
  buku: { nama: 'buku', kelompok: 'dokumen', buat: (r, w) => r.kotak(.16, .006, .21, w, 0, .004, 0).kotak(.15, .03, .2, '#fbf7e8', .003, .021, 0).kotak(.16, .006, .21, w, 0, .039, 0).kotak(.008, .04, .21, w, -.078, .021, 0).kotak(.08, .002, .04, terang, 0, .043, -.03) },
  map: { nama: 'map', kelompok: 'dokumen', buat: (r, w) => r.kotak(.2, .008, .26, w, 0, .005, 0).kotak(.18, .006, .245, '#fffdf4', .006, .012, 0).kotak(.2, .006, .25, w, 0, .018, .005).kotak(.06, .006, .02, w, .05, .018, -.135) },
  amplop: { nama: 'amplop', kelompok: 'dokumen', buat: (r, w) => r.kotak(.21, .012, .13, w, 0, .007, 0).kotak(.12, .003, .012, kontras(w), 0, .014, -.02, 0, .5).kotak(.12, .003, .012, kontras(w), 0, .014, -.02, 0, -.5) },
  gunting: { nama: 'gunting', kelompok: 'meja', buat: (r, w) => r.cincin(.03, .009, w, -.075, .012, .034, P / 2).cincin(.03, .009, w, -.075, .012, -.034, P / 2).kotak(.15, .006, .018, logam, .03, .012, .004, 0, .17).kotak(.15, .006, .018, logam, .03, .016, -.004, 0, -.17).tabung(.008, .008, .02, gelap, -.02, .014, 0) },
  stapler: { nama: 'stapler', kelompok: 'meja', buat: (r, w) => r.kotak(.17, .014, .04, gelap, 0, .008, 0).kotak(.15, .012, .03, logam, 0, .034, 0, 0, 0, .07).kotak(.16, .028, .038, w, -.004, .056, 0, 0, 0, .09).kotak(.03, .045, .038, w, -.07, .03, 0) },
  lakban: { nama: 'lakban', kelompok: 'meja', buat: (r, w) => r.tabung(.065, .065, .045, w, 0, .023, 0, 0, 0, 0, 24).tabung(.043, .043, .047, '#c79b62', 0, .023, 0, 0, 0, 0, 20).tabung(.037, .037, .049, '#7b5a33', 0, .023, 0, 0, 0, 0, 20) },
  kalkulator: { nama: 'kalkulator', kelompok: 'elektronik', buat: (r, w) => {
    r.kotak(.11, .022, .16, w, 0, .012, 0).kotak(.09, .004, .035, '#b9cbb0', 0, .025, -.05);
    for (let i = 0; i < 12; i++) r.kotak(.02, .008, .018, i % 4 === 3 ? '#ff8f2b' : terang, -.036 + (i % 4) * .024, .026, -.012 + Math.floor(i / 4) * .028);
    return r;
  } },
  telepon: { nama: 'telepon', kelompok: 'elektronik', buat: (r, w) => {
    r.kotak(.17, .045, .16, w, 0, .024, 0).kotak(.2, .03, .045, w, 0, .085, -.045).kotak(.045, .04, .05, w, -.078, .07, -.045).kotak(.045, .04, .05, w, .078, .07, -.045);
    for (let i = 0; i < 9; i++) r.kotak(.02, .008, .016, terang, -.03 + (i % 3) * .03, .049, .004 + Math.floor(i / 3) * .024);
    return r;
  } },
  mouse: { nama: 'mouse', kelompok: 'elektronik', buat: (r, w) => r.bola(.05, w, 0, .02, 0, .75, .55, 1.15).kotak(.01, .008, .025, kontras(w), 0, .047, -.025).tabung(.004, .004, .07, gelap, 0, .012, -.085, P / 2) },
  headphone: { nama: 'headphone', kelompok: 'elektronik', buat: (r, w) => r.cincin(.08, .011, w, 0, .055, 0, 0, 0, 0, P).tabung(.04, .04, .032, w, -.08, .045, 0, 0, 0, P / 2).tabung(.04, .04, .032, w, .08, .045, 0, 0, 0, P / 2).tabung(.033, .033, .018, kontras(w), -.062, .045, 0, 0, 0, P / 2).tabung(.033, .033, .018, kontras(w), .062, .045, 0, 0, 0, P / 2) },
  bebek: { nama: 'bebek karet', kelompok: 'mainan', buat: (r, w) => r.bola(.06, w, 0, .045, 0, .9, .75, 1.15).bola(.042, w, 0, .112, .035).tabung(.004, .02, .032, '#ff8a1f', 0, .106, .085, P / 2).bola(.007, '#17181b', .02, .124, .068).bola(.007, '#17181b', -.02, .124, .068).bola(.028, w, 0, .07, -.07, .8, .9, .8) },
  yoyo: { nama: 'yoyo', kelompok: 'mainan', buat: (r, w) => r.tabung(.055, .045, .022, w, -.018, .056, 0, 0, 0, P / 2, 22).tabung(.045, .055, .022, w, .018, .056, 0, 0, 0, P / 2, 22).tabung(.018, .018, .06, terang, 0, .056, 0, 0, 0, P / 2).cincin(.022, .004, terang, .0, .008, .085, P / 2) },
  balok: { nama: 'balok susun', kelompok: 'mainan', buat: (r, w) => {
    r.kotak(.13, .05, .07, w, 0, .025, 0);
    for (let i = 0; i < 6; i++) r.tabung(.014, .014, .016, w, -.043 + (i % 3) * .043, .058, i < 3 ? -.018 : .018);
    return r;
  } },
};

export const BONUS = {
  kopi: { nama: 'kopi susu', kata: 'Lari cepat 7 detik', buat: (r) => r.tabung(.05, .036, .13, '#c98f5a', 0, .065, 0).tabung(.053, .053, .014, '#fbfaf5', 0, .137, 0).tabung(.046, .041, .05, '#fbfaf5', 0, .07, 0).tabung(.006, .006, .12, '#e0303a', .012, .18, 0, 0, 0, -.2) },
  kaca: { nama: 'kaca pembesar', kata: 'Barang yang benar menyala 6 detik', buat: (r) => r.cincin(.055, .01, '#e8a916', 0, .13, 0).tabung(.052, .052, .005, '#c6ecf5', 0, .13, 0, P / 2, 0, 0, 22).tabung(.012, .014, .09, '#7a4a25', 0, .034, 0) },
};

const simpanan = new Map();
export function geometriBarang(b) {
  if (b.tipe === 'suku') return geometriBagian(b.apa, b.i, true);
  const kunci = b.tipe + '|' + b.warna;
  if (!simpanan.has(kunci)) {
    const r = new Rakit();
    r.dasar.makeScale(1.25, 1.25, 1.25);
    (BONUS[b.tipe] || TIPE[b.tipe]).buat(r, WARNA[b.warna]);
    const g = r.geometri();
    g.computeBoundingBox(); g.computeBoundingSphere();
    simpanan.set(kunci, g);
  }
  return simpanan.get(kunci);
}
export const namaBarang = (b) => (b.tipe === 'suku' ? RAKITAN[b.apa].bagian[b.i][0] : BONUS[b.tipe] ? BONUS[b.tipe].nama : `${TIPE[b.tipe].nama} ${b.warna}`);
