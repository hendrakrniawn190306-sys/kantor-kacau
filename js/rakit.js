// Perakit bentuk: banyak bentuk dasar digabung menjadi satu geometri berwarna.
import * as THREE from 'three';

const _w = new THREE.Color();
export const BAHAN = new THREE.MeshLambertMaterial({ vertexColors: true });

export class Rakit {
  constructor() { this.bagian = []; this.dasar = new THREE.Matrix4(); }
  letak(x = 0, y = 0, z = 0, ry = 0) {
    this.dasar.makeRotationY(ry).setPosition(x, y, z);
    return this;
  }
  tambah(geo, warna, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(sx, sy, sz),
    ).premultiply(this.dasar);
    g.applyMatrix4(m);
    this.bagian.push([g, warna]);
    return this;
  }
  kotak(w, h, d, warna, x, y, z, rx, ry, rz) { return this.tambah(new THREE.BoxGeometry(w, h, d), warna, x, y, z, rx, ry, rz); }
  tabung(ra, rb, h, warna, x, y, z, rx, ry, rz, seg = 16) { return this.tambah(new THREE.CylinderGeometry(ra, rb, h, seg), warna, x, y, z, rx, ry, rz); }
  bola(r, warna, x, y, z, sx, sy, sz, seg = 18) { return this.tambah(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7)), warna, x, y, z, 0, 0, 0, sx, sy, sz); }
  cincin(r, t, warna, x, y, z, rx, ry, rz, busur = Math.PI * 2) { return this.tambah(new THREE.TorusGeometry(r, t, 8, 22, busur), warna, x, y, z, rx, ry, rz); }
  geometri() {
    let n = 0;
    for (const [g] of this.bagian) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let o = 0;
    for (const [g, warna] of this.bagian) {
      const c = g.attributes.position.count;
      pos.set(g.attributes.position.array, o * 3);
      nor.set(g.attributes.normal.array, o * 3);
      _w.set(warna);
      for (let i = 0; i < c; i++) { col[(o + i) * 3] = _w.r; col[(o + i) * 3 + 1] = _w.g; col[(o + i) * 3 + 2] = _w.b; }
      o += c;
      g.dispose();
    }
    const h = new THREE.BufferGeometry();
    h.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    h.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    h.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return h;
  }
  mesh() { return new THREE.Mesh(this.geometri(), BAHAN); }
}

export function acakTetap(benih) {
  let a = benih >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
