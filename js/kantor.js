// Kantor berantakan seluas 100 meter persegi (12,5 x 8 meter).
import * as THREE from 'three';
import { Rakit, BAHAN, acakTetap } from './rakit.js';

export const PANJANG = 12.5, LEBAR = 8, TINGGI = 3;
const HX = PANJANG / 2, HZ = LEBAR / 2, P = Math.PI;
const KAYU = '#b98350', KAYU_TUA = '#7d5231', BESI = '#8d9a9c', BESI_TUA = '#6d797c', KERTAS = '#fdfbf2';
const STOFMAP = ['#e85d75', '#f2c230', '#58a868', '#4f86d9', '#ef8f3c'];

export function buatKantor() {
  const grup = new THREE.Group();
  const r = new Rakit(), acak = acakTetap(77);
  const padat = []; // kotak 3D: halangan jalan, kamera, dan pandangan
  const titik = []; // tempat barang
  const wadah = []; // laci dan kardus
  const pc = []; // tempat duduk dan layar PC
  const mejaRakit = []; // satu untuk setiap pemain

  const padatkan = (w, h, d, x, y, z, jalan = true) => {
    const b = new THREE.Box3(new THREE.Vector3(x - w / 2, y - h / 2, z - d / 2), new THREE.Vector3(x + w / 2, y + h / 2, z + d / 2)).applyMatrix4(r.dasar);
    padat.push({ min: b.min, max: b.max, jalan });
  };
  const blok = (w, h, d, warna, x, y, z, jalan) => { r.kotak(w, h, d, warna, x, y, z); padatkan(w, h, d, x, y, z, jalan); };
  const spot = (x, y, z, tempat, ekstra) => {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(r.dasar);
    titik.push({ x: v.x, y: v.y, z: v.z, tempat, ...ekstra });
    return titik.length - 1;
  };
  const kertas = (x, y, z) => r.kotak(.15, .002, .21, acak() < .8 ? KERTAS : '#ffe98a', x, y + acak() * .006, z, 0, acak() * P);
  const tumpuk = (x, y, z, n) => { for (let i = 0; i < n; i++) r.kotak(.22 + acak() * .03, .028, .3, i % 3 ? KERTAS : STOFMAP[Math.floor(acak() * 5)], x + (acak() - .5) * .03, y + .014 + i * .028, z, 0, (acak() - .5) * .5); };

  const daftarWadah = (jenis, mesh, pusat, arah, geser, titikBarang) => {
    const w = { id: wadah.length, jenis, mesh, asal: mesh.position.clone(), arah, geser, pusat, buka: false, t: 0 };
    wadah.push(w);
    w.spot = titik.length;
    titik.push({ ...titikBarang, tempat: jenis, wadah: w.id });
    grup.add(mesh);
  };
  const laci = (w, h, d, warna, x, y, z) => {
    const l = new Rakit();
    l.kotak(w, h, .022, warna, 0, 0, 0).kotak(w * .4, .018, .025, '#d9dde0', 0, h * .22, .016)
      .kotak(w * .88, .012, d, '#cdb48f', 0, -h * .4, -d / 2)
      .kotak(.012, h * .6, d, '#cdb48f', w * .43, -h * .12, -d / 2).kotak(.012, h * .6, d, '#cdb48f', -w * .43, -h * .12, -d / 2);
    const m = l.mesh();
    const pos = new THREE.Vector3(x, y, z).applyMatrix4(r.dasar);
    const putar = new THREE.Quaternion().setFromRotationMatrix(r.dasar);
    const arah = new THREE.Vector3(0, 0, 1).applyQuaternion(putar);
    m.position.copy(pos); m.quaternion.copy(putar);
    const buka = Math.min(.36, d * .85);
    const isi = pos.clone().addScaledVector(arah, buka - .17); isi.y = pos.y - h * .4 + .01;
    daftarWadah('laci', m, pos.clone(), arah, buka, { x: isi.x, y: isi.y, z: isi.z });
  };

  // Ruangan
  const lantai = document.createElement('canvas'); lantai.width = lantai.height = 256;
  const c = lantai.getContext('2d');
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    c.fillStyle = (i + j) % 2 ? '#d9cfb4' : '#c4b797'; c.fillRect(i * 64, j * 64, 64, 64);
    for (let k = 0; k < 40; k++) { c.fillStyle = ['#a99a78', '#e8e0c9', '#8f8468'][k % 3]; c.globalAlpha = .45; c.fillRect(i * 64 + acak() * 62, j * 64 + acak() * 62, 2, 2); } c.globalAlpha = 1;
    c.strokeStyle = '#a2967a'; c.strokeRect(i * 64 + .5, j * 64 + .5, 63, 63);
  }
  const tex = new THREE.CanvasTexture(lantai); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(PANJANG / 2, LEBAR / 2); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const ml = new THREE.Mesh(new THREE.PlaneGeometry(PANJANG, LEBAR), new THREE.MeshLambertMaterial({ map: tex }));
  ml.rotation.x = -P / 2; ml.receiveShadow = true; grup.add(ml);
  // Dinding hanya terlihat dari dalam, sehingga kamera atas bisa melihat ke ruangan.
  const dinding = new Rakit();
  const sisi = (w, x, z, ry) => dinding
    .tambah(new THREE.PlaneGeometry(w, 1.1), '#4f9184', x, .55, z, 0, ry)
    .tambah(new THREE.PlaneGeometry(w, .05), '#2f6157', x, 1.125, z, 0, ry)
    .tambah(new THREE.PlaneGeometry(w, TINGGI - 1.15), '#f1e7cd', x, 1.15 + (TINGGI - 1.15) / 2, z, 0, ry);
  sisi(PANJANG, 0, -HZ, 0); sisi(PANJANG, 0, HZ, P); sisi(LEBAR, -HX, 0, P / 2); sisi(LEBAR, HX, 0, -P / 2);
  const md = dinding.mesh(); md.receiveShadow = true; grup.add(md);
  const atap = new Rakit().tambah(new THREE.PlaneGeometry(PANJANG, LEBAR), '#efe9da', 0, TINGGI, 0, P / 2).mesh();
  const lampu = new THREE.Group(); lampu.add(atap); grup.add(lampu);
  const terang = new THREE.MeshBasicMaterial({ color: '#fffbe8' });
  for (const [x, z] of [[-3.2, -1], [1.2, -1], [4.6, 1], [-1.2, 2.2]]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(1.2, .05, .14), terang); t.position.set(x, TINGGI - .04, z); lampu.add(t);
  }
  const kipas = new Rakit().tabung(.02, .02, .35, BESI_TUA, 0, .2, 0).tabung(.09, .09, .1, BESI_TUA, 0, 0, 0)
    .kotak(1.3, .012, .13, '#8a5c37', 0, 0, 0).kotak(.13, .012, 1.3, '#8a5c37', 0, 0, 0).mesh();
  kipas.position.set(-.6, TINGGI - .38, 0); lampu.add(kipas);

  // Jendela dan benda dinding, disembunyikan pada sudut pandang atas
  {
  const r = new Rakit();
  const tempel = (w, h, warna, x, y, z, ry) => r.kotak(w, h, .03, warna, x, y, z, 0, ry);
  for (const x of [-4, -.4, 4.2]) {
    tempel(1.7, 1.25, '#fbf8ec', x, 1.95, HZ - .015, 0);
    tempel(1.56, 1.1, '#a9dcf0', x, 1.95, HZ - .025, 0);
    for (let i = 0; i < 5; i++) r.kotak(1.62, .035, .05, '#f6efdd', x, 2.46 - i * .08, HZ - .06, .5);
    r.kotak(.04, 1.1, .04, '#fbf8ec', x, 1.95, HZ - .035);
  }
  tempel(1.9, 1.05, '#c9ced0', .9, 1.75, -HZ + .015); tempel(1.8, .95, '#ffffff', .9, 1.75, -HZ + .025);
  for (let i = 0; i < 9; i++) tempel(.13, .13, ['#ffe36e', '#ff9dbb', '#9fe0b0'][i % 3], .2 + (i % 5) * .33, 1.98 - Math.floor(i / 5) * .3 + acak() * .08, -HZ + .035);
  tempel(.6, .02, '#2a66dd', 1.35, 1.45, -HZ + .042); tempel(.4, .02, '#e0303a', 1.25, 1.38, -HZ + .042);
  r.tabung(.2, .2, .05, '#26272c', 2.65, 2.35, -HZ + .03, P / 2, 0, 0, 28).tabung(.18, .18, .055, '#ffffff', 2.65, 2.35, -HZ + .03, P / 2, 0, 0, 28)
    .kotak(.015, .13, .01, '#26272c', 2.65, 2.4, -HZ + .065).kotak(.1, .015, .01, '#26272c', 2.69, 2.35, -HZ + .065);
  r.kotak(.03, 2.1, .95, '#8a5c37', -HX + .015, 1.05, 2.6).kotak(.05, 2.2, .08, KAYU_TUA, -HX + .02, 1.1, 2.08).kotak(.05, 2.2, .08, KAYU_TUA, -HX + .02, 1.1, 3.12).kotak(.05, .08, 1.12, KAYU_TUA, -HX + .02, 2.2, 2.6).bola(.035, '#e2c15a', -HX + .06, 1, 2.25);
  r.kotak(.02, .55, .42, '#ffffff', HX - .015, 1.9, .8).kotak(.025, .14, .42, '#e0303a', HX - .015, 2.12, .8);
  r.kotak(.02, .6, .85, KAYU_TUA, HX - .012, 1.95, -1.8).kotak(.025, .5, .75, '#8fc3a0', HX - .014, 1.95, -1.8).bola(.09, '#f7c600', HX - .02, 2.05, -1.62, .1, 1, 1);
  const mh = r.mesh(); mh.receiveShadow = true; lampu.add(mh);
  }

  // Meja kerja
  const meja = (x, z, ry, lebar = 1.5) => {
    r.letak(x, 0, z, ry);
    const h = lebar / 2;
    blok(lebar, .04, .75, KAYU, 0, .73, 0);
    blok(.04, .71, .7, KAYU_TUA, -h + .03, .355, 0);
    blok(.4, .69, .62, KAYU_TUA, h - .22, .355, -.03);
    r.kotak(lebar - .45, .42, .02, KAYU_TUA, -.18, .47, -.33);
    padatkan(lebar, .4, .75, 0, .02, 0); padat.at(-1).hanyaJalan = true;
    laci(.36, .29, .5, '#c9976a', h - .22, .53, .295); laci(.36, .3, .5, '#c9976a', h - .22, .2, .295);
    r.kotak(.52, .34, .035, '#2d3136', -.1, 1.03, -.2, -.06).kotak(.47, .29, .01, ['#3f6f8f', '#25485c', '#5c8f7f'][Math.floor(acak() * 3)], -.1, 1.03, -.178, -.06)
      .kotak(.05, .14, .04, '#2d3136', -.1, .82, -.22).kotak(.24, .015, .16, '#2d3136', -.1, .758, -.2)
      .kotak(.42, .02, .15, '#d8d8d2', -.1, .762, .1, 0, (acak() - .5) * .3);
    for (let i = 0; i < 12; i++) r.kotak(.022, .008, .022, '#a8aaa6', -.25 + (i % 6) * .058, .775, .07 + Math.floor(i / 6) * .05);
    for (let i = 0; i < 6; i++) kertas((acak() - .5) * (lebar - .3), .752, (acak() - .5) * .45);
    spot(-h + .14, .764, .17, 'meja'); spot(-h + .2, .764, -.17, 'meja'); spot(h - .42, .764, .2, 'meja'); spot(h - .16, .764, .02, 'meja'); spot(h - .38, .764, -.2, 'meja');
    spot(-.18, .005, .05, 'lantai');
    pc.push({ duduk: new THREE.Vector3(-.1, 0, .74).applyMatrix4(r.dasar), layar: new THREE.Vector3(-.1, 1.03, -.168).applyMatrix4(r.dasar), yaw: ry });
  };
  const kursi = (x, z, ry, warna, roboh) => {
    r.letak(x, 0, z, ry);
    if (roboh) {
      r.kotak(.07, .44, .44, warna, .1, .25, 0).kotak(.44, .07, .42, warna, .4, .06, 0).tabung(.025, .025, .34, BESI_TUA, -.1, .25, 0, 0, 0, P / 2).kotak(.04, .5, .06, BESI_TUA, -.27, .26, 0).kotak(.04, .06, .5, BESI_TUA, -.27, .26, 0);
      padatkan(.85, .5, .46, .15, .25, 0); return;
    }
    r.kotak(.44, .07, .44, warna, 0, .46, 0).kotak(.42, .44, .06, warna, 0, .78, .21, .1).kotak(.05, .3, .03, BESI_TUA, 0, .58, .25)
      .tabung(.025, .025, .34, BESI_TUA, 0, .27, 0).kotak(.5, .04, .06, BESI_TUA, 0, .08, 0).kotak(.06, .04, .5, BESI_TUA, 0, .08, 0);
    for (const [a, b] of [[.24, 0], [-.24, 0], [0, .24], [0, -.24]]) r.bola(.03, '#26272c', a, .035, b, 1, 1, 1, 8);
    padatkan(.42, .95, .42, 0, .5, 0);
  };
  meja(-3.25, .4, 0); meja(-1.7, .4, 0); meja(-3.25, -.4, P); meja(-1.7, -.4, P);
  meja(1.75, .4, 0, 1.6); meja(1.75, -.4, P, 1.6); meja(4.6, .7, P / 2, 1.8);
  kursi(-3.55, 1.12, .3, '#2f6fae'); kursi(-2.05, 1.05, -.2, '#2f6fae'); kursi(-1.3, -1.15, P + .4, '#c4473f'); kursi(-3.9, -1.45, .8, '#2f6fae', true);
  kursi(1.4, 1.1, .1, '#2f6fae'); kursi(2.2, -1.15, P - .3, '#c4473f'); kursi(5.35, 1, P / 2, '#26272c');

  // Rak buku
  const rak = (x, z, ry, lebar, tingkat) => {
    r.letak(x, 0, z, ry);
    const t = tingkat * .44 + .06;
    blok(.035, t, .34, KAYU_TUA, -lebar / 2, t / 2, 0); blok(.035, t, .34, KAYU_TUA, lebar / 2, t / 2, 0); blok(lebar, t, .02, '#94643d', 0, t / 2, -.17);
    padatkan(lebar, .3, .34, 0, .15, 0); padat.at(-1).hanyaJalan = true;
    for (let i = 0; i <= tingkat; i++) {
      const y = .04 + i * .44;
      blok(lebar, .03, .34, KAYU_TUA, 0, y, 0);
      const n = 3;
      for (let k = 0; k < n; k++) {
        spot((k - 1) * lebar / 3.2 + (i % 2 ? .06 : -.06), y + .018, .03, 'rak');
        if (i < tingkat && k < n - 1) for (let b = 0; b < 4; b++) r.kotak(.04, .25 + acak() * .08, .22, STOFMAP[Math.floor(acak() * 5)], (k - .5) * lebar / 3.2 - .07 + b * .045 + (i % 2 ? .06 : -.06), y + .16, -.03, 0, 0, b === 3 ? .12 : 0);
      }
    }
  };
  rak(-4.3, -3.78, 0, 1.8, 4); rak(-2.35, -3.78, 0, 1.8, 4); rak(6.03, -1.8, -P / 2, 1.6, 2);

  // Lemari arsip
  for (let i = 0; i < 3; i++) {
    r.letak(3.35 + i * .56, 0, -3.68);
    blok(.52, 1.26, .56, i === 1 ? '#7f9a92' : BESI, 0, .63, 0);
    for (let k = 0; k < 3; k++) laci(.48, .37, .48, i === 1 ? '#93ada5' : '#a5b1b3', 0, .22 + k * .4, .292);
    if (i === 1) tumpuk(0, 1.26, -.08, 7); else spot(0, 1.265, .06, 'rak');
  }
  // Mesin fotokopi
  r.letak(-5.75, 0, -1.55, P / 2);
  blok(.75, .85, .6, '#dcdcd4', 0, .425, 0); r.kotak(.78, .08, .62, '#6f777b', 0, .89, 0).kotak(.24, .015, .1, '#3f8f86', .22, .935, .22).kotak(.6, .1, .02, '#b8bab4', 0, .3, .305).kotak(.6, .1, .02, '#b8bab4', 0, .5, .305);
  for (let i = 0; i < 5; i++) kertas(-.1, .935, 0);
  spot(-.15, .945, .05, 'meja');
  // Dispenser galon
  r.letak(-5.95, 0, .35, P / 2);
  blok(.34, .95, .34, '#f4f4ef', 0, .475, 0); r.tabung(.14, .14, .3, '#7fc4ea', 0, 1.18, 0).tabung(.05, .14, .06, '#7fc4ea', 0, 1, 0).kotak(.04, .04, .05, '#2a66dd', -.06, .75, .19).kotak(.04, .04, .05, '#e0303a', .06, .75, .19);
  // Bufet
  r.letak(-3.1, 0, 3.72, P);
  blok(1.7, .8, .42, KAYU, 0, .4, 0); r.kotak(.8, .66, .02, KAYU_TUA, -.41, .4, .21).kotak(.8, .66, .02, KAYU_TUA, .41, .4, .21).bola(.02, '#e2c15a', -.06, .45, .235).bola(.02, '#e2c15a', .06, .45, .235);
  for (const x of [-.65, -.2, .22]) spot(x, .805, .04, 'rak');
  tumpuk(.66, .8, 0, 6);
  // Sofa
  r.letak(1.75, 0, 3.5, P);
  blok(1.8, .4, .8, '#b4573f', 0, .22, 0); blok(1.8, .5, .2, '#a04a34', 0, .62, -.3); blok(.18, .58, .8, '#a04a34', -.82, .32, 0); blok(.18, .58, .8, '#a04a34', .82, .32, 0);
  r.kotak(.68, .08, .56, '#c66b51', -.35, .45, .08).kotak(.68, .08, .56, '#c66b51', .35, .45, .08).kotak(.32, .3, .1, '#f2c230', .55, .62, -.1, -.3, 0, .25);
  spot(-.45, .495, .12, 'rak'); spot(.02, .495, .16, 'rak');
  // Tanaman
  r.letak(5.75, 0, 3.5); r.tabung(.2, .15, .34, '#d06f45', 0, .17, 0).tabung(.18, .18, .02, '#4b3423', 0, .335, 0); padatkan(.4, 1, .4, 0, .5, 0);
  for (let i = 0; i < 9; i++) { const a = i * .7; r.tambah(new THREE.SphereGeometry(.2, 8, 6), i % 2 ? '#3c8a4c' : '#4fa35d', Math.cos(a) * .17, .72 + (i % 3) * .16, Math.sin(a) * .17, Math.sin(a) * .7, 0, -Math.cos(a) * .7, .35, 1, .15); }
  // Keranjang sampah
  r.letak(-.15, 0, -3.65); r.tabung(.16, .12, .34, '#3d7fbf', 0, .17, 0); padatkan(.3, .34, .3, 0, .17, 0);
  for (let i = 0; i < 7; i++) r.bola(.05, KERTAS, (acak() - .5) * .22, .33 + acak() * .08, (acak() - .5) * .22, 1, .85, 1, 7);

  // Meja rakit
  for (const [x, z, w] of [[-4.75, 2.5, '#d32f55'], [4.5, -1.6, '#2a5fc9']]) {
    r.letak(x, 0, z); blok(.95, .05, .7, '#d9b27c', 0, .7, 0); r.kotak(.97, .03, .72, w, 0, .665, 0);
    for (const a of [-.42, .42]) for (const b of [-.29, .29]) r.kotak(.05, .66, .05, BESI_TUA, a, .33, b);
    padatkan(.95, .4, .7, 0, .2, 0); padat.at(-1).hanyaJalan = true; mejaRakit.push(new THREE.Vector3(x, .73, z));
  }

  // Kardus
  for (const [x, z, ry] of [[-5.65, -3.4, 0], [5.7, -3.45, 0], [3.35, 3.45, P], [-.9, 3.5, P], [-5.6, 1.45, P / 2], [5.8, 2.55, -P / 2]]) {
    r.letak(x, 0, z, ry);
    const w = .5, h = .34, d = .42, wr = '#c89a63';
    r.kotak(w, .015, d, wr, 0, .01, 0).kotak(w, h, .015, wr, 0, h / 2, d / 2).kotak(w, h, .015, wr, 0, h / 2, -d / 2).kotak(.015, h, d, wr, w / 2, h / 2, 0).kotak(.015, h, d, wr, -w / 2, h / 2, 0).kotak(.2, .08, .005, '#f6f0df', .08, .2, d / 2 + .01);
    padatkan(w, h, d, 0, h / 2, 0); padat.at(-1).tembus = true;
    const tutup = new Rakit().kotak(w + .02, .018, d + .02, '#b5854e', 0, 0, d / 2).kotak(w + .022, .02, .06, '#e8d29a', 0, .001, d / 2).mesh();
    const pos = new THREE.Vector3(0, h + .01, -d / 2).applyMatrix4(r.dasar); tutup.position.copy(pos); tutup.rotation.y = ry;
    const isi = new THREE.Vector3(0, .1, 0).applyMatrix4(r.dasar), pusat = new THREE.Vector3(0, h, 0).applyMatrix4(r.dasar);
    r.kotak(w - .04, .08, d - .04, '#efe3c4', 0, .055, 0);
    daftarWadah('kardus', tutup, pusat, new THREE.Vector3(), 0, { x: isi.x, y: isi.y, z: isi.z });
  }

  // Berantakan di lantai: tumpukan berkas, kertas, bola kertas
  r.letak();
  for (const [x, z, n] of [[-5.05, 3.75, 11], [.35, -3.75, 14], [-.25, .55, 8], [3.05, -.1, 9], [.3, 3.75, 7], [6, .1, 10], [-5.95, -.5, 6]]) { tumpuk(x, 0, z, n); padatkan(.28, n * .028, .34, x, n * .014, z); }
  const bebas = (x, z, j) => Math.abs(x) < HX - j && Math.abs(z) < HZ - j && !padat.some((p) => p.jalan && p.min.y < .5 && x > p.min.x - j && x < p.max.x + j && z > p.min.z - j && z < p.max.z + j);
  for (let i = 0; i < 110; i++) { const x = (acak() - .5) * PANJANG * .96, z = (acak() - .5) * LEBAR * .96; if (bebas(x, z, .12)) { if (i % 4) kertas(x, .002, z); else r.bola(.045, KERTAS, x, .035, z, 1, .8, 1, 7); } }
  const lt = [];
  for (let i = 0; i < 900 && lt.length < 30; i++) {
    const x = (acak() - .5) * PANJANG, z = (acak() - .5) * LEBAR;
    if (bebas(x, z, .3) && !lt.some(([a, b]) => Math.hypot(a - x, b - z) < .75)) { lt.push([x, z]); spot(x, .012, z, 'lantai'); }
  }
  const mr = r.mesh(); mr.castShadow = true; mr.receiveShadow = true; grup.add(mr);
  for (const w of wadah) { w.mesh.castShadow = true; w.mesh.receiveShadow = true; }

  const jalan = padat.filter((p) => p.jalan), halang = padat.filter((p) => !p.hanyaJalan && !p.tembus);
  // Peta jalan untuk robot latihan
  const S = .2, NX = Math.floor(PANJANG / S), NZ = Math.floor(LEBAR / S), peta = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) peta.push(bebas((i + .5) * S - HX, (j + .5) * S - HZ, .25));
  const sel = (p) => { let hasil = 0, d = 1e9; for (let k = 0; k < peta.length; k++) if (peta[k]) { const e = Math.hypot((k % NX + .5) * S - HX - p.x, (Math.floor(k / NX) + .5) * S - HZ - p.z); if (e < d) { d = e; hasil = k; } } return hasil; };
  return {
    grup, lampu, kipas, titik, wadah, pc, mejaRakit,
    jalur(a, b) {
      const dari = sel(b), ke = sel(a), asal = new Int32Array(peta.length).fill(-1), q = [dari]; asal[dari] = dari;
      for (let n = 0; n < q.length && asal[ke] < 0; n++) { const k = q[n], x = k % NX; for (const [m, ya] of [[k - 1, x > 0], [k + 1, x < NX - 1], [k - NX, true], [k + NX, true]]) if (ya && peta[m] && asal[m] < 0) { asal[m] = k; q.push(m); } }
      if (asal[ke] < 0) return null; const hasil = []; for (let k = ke; ; k = asal[k]) { hasil.push({ x: (k % NX + .5) * S - HX, z: (Math.floor(k / NX) + .5) * S - HZ }); if (k === dari) return hasil; }
    },
    // Geser pemain keluar dari halangan
    tahan(pos, jari = .23) {
      for (let u = 0; u < 3; u++) for (const p of jalan) {
        const cx = Math.max(p.min.x, Math.min(pos.x, p.max.x)), cz = Math.max(p.min.z, Math.min(pos.z, p.max.z));
        const dx = pos.x - cx, dz = pos.z - cz, d2 = dx * dx + dz * dz;
        if (d2 >= jari * jari) continue;
        if (d2 > 1e-9) { const d = Math.sqrt(d2); pos.x = cx + dx / d * jari; pos.z = cz + dz / d * jari; } else {
          const k = [pos.x - p.min.x, p.max.x - pos.x, pos.z - p.min.z, p.max.z - pos.z], m = k.indexOf(Math.min(...k));
          if (m === 0) pos.x = p.min.x - jari; else if (m === 1) pos.x = p.max.x + jari; else if (m === 2) pos.z = p.min.z - jari; else pos.z = p.max.z + jari;
        }
      }
      pos.x = Math.max(-HX + jari, Math.min(HX - jari, pos.x)); pos.z = Math.max(-HZ + jari, Math.min(HZ - jari, pos.z));
    },
    // Jarak bebas dari titik a ke arah b, 1 berarti tidak terhalang
    sinar(a, b, susut = 0) {
      let hasil = 1;
      const D = [b.x - a.x, b.y - a.y, b.z - a.z], A = [a.x, a.y, a.z];
      for (const p of halang) {
        const L = [p.min.x, p.min.y, p.min.z], U = [p.max.x, p.max.y, p.max.z];
        let t0 = 0, t1 = 1, kena = true;
        for (let i = 0; i < 3; i++) {
          const lo = L[i] + susut, hi = U[i] - susut;
          if (Math.abs(D[i]) < 1e-7) { if (A[i] < lo || A[i] > hi) { kena = false; break; } continue; }
          let s = (lo - A[i]) / D[i], e = (hi - A[i]) / D[i]; if (s > e) [s, e] = [e, s];
          t0 = Math.max(t0, s); t1 = Math.min(t1, e); if (t0 > t1) { kena = false; break; }
        }
        if (kena && t0 < hasil) hasil = t0;
      }
      return hasil;
    },
    animasi(dt) {
      kipas.rotation.y += dt * 2.2;
      for (const w of wadah) {
        const tuju = w.buka ? 1 : 0; if (w.t === tuju) continue;
        w.t = w.buka ? Math.min(1, w.t + dt * 5) : Math.max(0, w.t - dt * 4);
        const e = w.t * w.t * (3 - 2 * w.t);
        if (w.jenis === 'laci') w.mesh.position.copy(w.asal).addScaledVector(w.arah, w.geser * e); else w.mesh.rotation.set(-1.9 * e, w.mesh.rotation.y, 0, 'YXZ');
      }
    },
  };
}
