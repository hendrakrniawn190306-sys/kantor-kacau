// Benda yang bisa dirakit. Setiap bagian digambar pada posisi terpasangnya.
import * as THREE from 'three';
import { Rakit } from './rakit.js';
const P = Math.PI, B = '#aeb7bd', G = '#2b2e34', K = '#f2b91f', M = '#d9343f', BR = '#2d6fd6';
const roda = (r, x) => { r.cincin(.17, .045, G, x, .215, 0).cincin(.125, .012, B, x, .215, 0).tabung(.035, .035, .1, B, x, .215, 0, P / 2); for (let i = 0; i < 4; i++) r.kotak(.25, .014, .014, B, x, .215, 0, 0, 0, i * P / 4); };
const lengan = (r, s) => r.bola(.07, K, s * .25, .6, 0).tabung(.035, .035, .24, B, s * .29, .47, 0, 0, 0, s * .2).bola(.055, G, s * .32, .34, 0);

export const RAKITAN = {
  motor: { nama: 'motor', bagian: [
    ['rangka', (r) => r.kotak(.62, .045, .06, M, .02, .4, 0, 0, 0, -.06).kotak(.05, .3, .05, M, -.14, .3, 0, 0, 0, .3).kotak(.4, .04, .05, M, .1, .22, 0).tabung(.02, .02, .42, B, .38, .4, 0, 0, 0, .35).kotak(.3, .03, .12, M, -.36, .46, 0, 0, 0, .15)],
    ['mesin', (r) => { r.kotak(.2, .15, .16, B, .05, .29, 0).tabung(.06, .06, .15, G, .1, .39, 0, 0, 0, -.5); for (let i = 0; i < 4; i++) r.kotak(.17, .01, .2, '#808a91', .05, .24 + i * .035, 0); }],
    ['roda depan', (r) => roda(r, .45)], ['roda belakang', (r) => roda(r, -.42)],
    ['tangki bensin', (r) => r.bola(.14, M, .1, .5, 0, 1.25, .62, .75).tabung(.025, .025, .03, B, .14, .59, 0)],
    ['jok', (r) => r.kotak(.36, .06, .15, G, -.2, .5, 0).bola(.08, G, -.37, .52, 0, .8, .6, .95)],
    ['setang', (r) => r.tabung(.014, .014, .4, B, .28, .66, 0, P / 2).tabung(.022, .022, .1, G, .28, .66, .19, P / 2).tabung(.022, .022, .1, G, .28, .66, -.19, P / 2).bola(.06, '#fff3b0', .36, .58, 0).kotak(.03, .14, .03, B, .31, .59, 0)]] },
  komputer: { nama: 'komputer', bagian: [
    ['casing', (r) => r.kotak(.24, .02, .46, G, -.3, .02, 0).kotak(.24, .02, .46, G, -.3, .56, 0).kotak(.24, .56, .02, G, -.3, .29, -.23).kotak(.02, .56, .46, G, -.42, .29, 0)],
    ['papan induk', (r) => { r.kotak(.02, .4, .36, '#2f8f55', -.4, .33, -.01); for (let i = 0; i < 7; i++) r.kotak(.03, .03, .06, i % 2 ? G : K, -.385, .18 + i * .05, .1); }],
    ['kipas prosesor', (r) => { r.kotak(.06, .13, .13, B, -.36, .41, -.06).cincin(.055, .008, G, -.325, .41, -.06, 0, P / 2); for (let i = 0; i < 4; i++) r.kotak(.008, .1, .02, BR, -.325, .41, -.06, i * P / 4); }],
    ['kartu grafis', (r) => r.kotak(.14, .05, .3, M, -.31, .26, .02).tabung(.05, .05, .012, G, -.31, .23, .09).tabung(.05, .05, .012, G, -.31, .23, -.05)],
    ['catu daya', (r) => r.kotak(.2, .12, .18, '#6b737b', -.31, .09, -.11).tabung(.05, .05, .01, G, -.31, .155, -.11).kotak(.02, .1, .02, K, -.28, .19, 0)],
    ['layar', (r) => r.kotak(.56, .36, .03, G, .2, .36, 0).kotak(.51, .31, .01, '#52b6e8', .2, .36, .018).kotak(.05, .16, .04, G, .2, .12, -.01).kotak(.26, .02, .18, G, .2, .04, 0)]] },
  kipas: { nama: 'kipas angin', bagian: [
    ['alas', (r) => r.tabung(.2, .23, .04, BR, 0, .02, 0).tabung(.05, .07, .05, BR, 0, .06, 0)],
    ['tiang', (r) => r.tabung(.024, .024, .36, B, 0, .25, 0)],
    ['dinamo', (r) => r.tabung(.075, .06, .17, BR, 0, .5, -.06, P / 2).kotak(.05, .08, .05, BR, 0, .43, -.05)],
    ['baling-baling', (r) => { for (let i = 0; i < 4; i++) { const a = i * P / 2; r.bola(.1, '#7fd0ee', Math.cos(a) * .1, .5 + Math.sin(a) * .1, .08, 1, 1, .12); } r.bola(.035, M, 0, .5, .1); }],
    ['pelindung', (r) => { r.cincin(.22, .012, B, 0, .5, .09).cincin(.13, .006, B, 0, .5, .13).cincin(.05, .01, B, 0, .5, .14); for (let i = 0; i < 8; i++) r.kotak(.43, .006, .006, B, 0, .5, .12, 0, 0, i * P / 8); }],
    ['tombol', (r) => { for (let i = 0; i < 4; i++) r.tabung(.02, .02, .03, i ? '#ffffff' : M, -.075 + i * .05, .055, .15, .3); }]] },
  mesin: { nama: 'mesin genset', bagian: [
    ['blok mesin', (r) => { r.kotak(.34, .26, .26, M, -.05, .19, 0); for (let i = 0; i < 5; i++) r.kotak(.36, .014, .28, '#a81f2a', -.05, .1 + i * .045, 0); }],
    ['piston', (r) => r.tabung(.075, .075, .13, B, -.12, .4, 0).tabung(.08, .08, .015, G, -.12, .42, 0).tabung(.08, .08, .015, G, -.12, .38, 0)],
    ['busi', (r) => r.tabung(.02, .02, .08, '#ffffff', .03, .37, 0).tabung(.028, .028, .025, B, .03, .34, 0).tabung(.01, .01, .05, K, .03, .43, 0)],
    ['roda gila', (r) => { r.tabung(.15, .15, .04, G, .16, .2, 0, 0, 0, P / 2, 24).tabung(.05, .05, .06, K, .17, .2, 0, 0, 0, P / 2); for (let i = 0; i < 4; i++) r.kotak(.05, .24, .02, B, .175, .2, 0, i * P / 4); }],
    ['knalpot', (r) => r.tabung(.025, .025, .2, B, -.28, .3, .05, 0, 0, P / 2 - .3).tabung(.05, .05, .2, '#777f86', -.4, .4, .05).tabung(.03, .03, .04, G, -.4, .52, .05)],
    ['tangki bahan bakar', (r) => r.kotak(.24, .13, .24, K, .06, .53, 0).tabung(.035, .035, .03, G, .1, .61, 0).kotak(.02, .12, .02, G, -.03, .44, .09).kotak(.02, .12, .02, G, .15, .44, .09)]] },
  robot: { nama: 'robot', bagian: [
    ['roda rantai', (r) => { for (const s of [-1, 1]) { r.kotak(.09, .12, .36, G, s * .13, .08, 0); for (let i = 0; i < 3; i++) r.tabung(.045, .045, .1, B, s * .135, .08, -.12 + i * .12, 0, 0, P / 2); } }],
    ['badan', (r) => { r.kotak(.36, .36, .24, '#59b7a8', 0, .36, 0).kotak(.24, .16, .01, G, 0, .4, .125); for (let i = 0; i < 3; i++) r.bola(.02, [M, K, '#58c26a'][i], -.06 + i * .06, .26, .125); }],
    ['kepala', (r) => r.kotak(.26, .19, .2, B, 0, .68, 0).kotak(.22, .08, .01, G, 0, .7, .103).bola(.024, '#7ff0ff', .05, .7, .108).bola(.024, '#7ff0ff', -.05, .7, .108)],
    ['tangan kiri', (r) => lengan(r, -1)], ['tangan kanan', (r) => lengan(r, 1)],
    ['antena', (r) => r.tabung(.008, .008, .13, G, 0, .83, 0).bola(.03, M, 0, .91, 0)]] },
};
const simpan = new Map();
export function geometriBagian(apa, i, lepas) {
  const k = `${apa}|${i}|${lepas}`;
  if (!simpan.has(k)) {
    const r = new Rakit(); RAKITAN[apa].bagian[i][1](r); const g = r.geometri();
    if (lepas) { g.computeBoundingBox(); const b = g.boundingBox, u = b.getSize(new THREE.Vector3()), s = .3 / Math.max(u.x, u.y, u.z); g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(s, s, s); }
    g.computeBoundingBox(); g.computeBoundingSphere(); simpan.set(k, g);
  }
  return simpan.get(k);
}
