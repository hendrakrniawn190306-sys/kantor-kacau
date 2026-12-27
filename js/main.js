import * as THREE from 'three';
import { BAHAN } from './rakit.js';
import { WARNA, BONUS, geometriBarang, namaBarang } from './barang.js';
import { buatKantor, PANJANG, LEBAR } from './kantor.js';
import { buatKarakter, rapikan, LEMARI, KULIT, WARNA_RAMBUT, WARNA_BAJU, WARNA_BULU } from './karakter.js';
import { Wasit, cocok, kalimat, MODE, TAS } from './wasit.js';
import { RAKITAN, geometriBagian } from './rakitan.js';
import { LayarPC } from './layarpc.js';
import { Balap } from './mobil.js';
import { Robot } from './robot.js';
import { Jaringan, kodeBaru, rapikanKode } from './jaringan.js';
import { aktifkan, aturBunyi, bunyi } from './suara.js';

const $ = (id) => document.getElementById(id);
const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const sentuh = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('sentuh', sentuh);

// ---------- Simpanan di perangkat ini ----------
const KUNCI = 'kantor-kacau';
const simpan = { nama: '', gaya: {}, punya: [], hadiah: 0, kode: '', tanda: '', pasangan: '', peka: 1, bunyi: true, pov: 0, mode: 'campuran' };
try { Object.assign(simpan, JSON.parse(localStorage.getItem(KUNCI) || '{}')); } catch { /* simpanan rusak diabaikan */ }
const catat = () => { try { localStorage.setItem(KUNCI, JSON.stringify(simpan)); } catch { /* mode privat */ } };
if (!Array.isArray(simpan.punya)) simpan.punya = []; if (!Object.hasOwn(MODE, simpan.mode)) simpan.mode = 'campuran';
if (!simpan.gaya?.rambut && !simpan.gaya?.bentuk) { const n = (k) => Math.floor(Math.random() * k); simpan.gaya = { rambut: ['bob', 'pendek', 'hijab'][n(3)], baju: ['kemeja', 'kaos'][n(2)], kulit: n(4), warnaRambut: n(4), warnaBaju: n(7) }; }
simpan.gaya = rapikan(simpan.gaya); simpan.kode = rapikanKode(simpan.kode) || kodeBaru(); simpan.tanda ||= kodeBaru(24); catat();
aturBunyi(simpan.bunyi);
const bersihNama = (n) => String(n ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 14);

// ---------- Tampilan 3D ----------
const gambar = new THREE.WebGLRenderer({ canvas: $('kanvas'), antialias: true, powerPreference: 'high-performance' });
gambar.setPixelRatio(Math.min(devicePixelRatio, sentuh ? 1.5 : 2));
gambar.shadowMap.enabled = true; gambar.shadowMap.type = THREE.PCFSoftShadowMap;
const cahaya = (adegan, luas) => {
  adegan.add(new THREE.HemisphereLight('#fffaf0', '#b3a78e', 2.25));
  const m = new THREE.DirectionalLight('#ffedcc', 1.65); m.position.set(3.5, 7.5, 5.5); m.castShadow = true;
  m.shadow.mapSize.setScalar(sentuh ? 1024 : 2048); m.shadow.bias = -.0006; m.shadow.normalBias = .02;
  Object.assign(m.shadow.camera, { left: -luas, right: luas, top: luas, bottom: -luas, near: .5, far: 20 }); adegan.add(m);
};
const dunia = new THREE.Scene(); dunia.background = new THREE.Color('#2b3f3a'); cahaya(dunia, 7.5);
const kantor = buatKantor(); dunia.add(kantor.grup);
const kamera = new THREE.PerspectiveCamera(70, 1, .05, 40); kamera.rotation.order = 'YXZ'; dunia.add(kamera);

const panggung = new THREE.Scene(); panggung.background = new THREE.Color('#79b3a5'); cahaya(panggung, 3);
{
  const alas = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.55, .12, 48), new THREE.MeshLambertMaterial({ color: '#ffe36e' })); alas.position.y = -.06; alas.receiveShadow = true; panggung.add(alas);
  const lt = new THREE.Mesh(new THREE.CircleGeometry(14, 40), new THREE.MeshLambertMaterial({ color: '#79b3a5' })); lt.rotation.x = -Math.PI / 2; lt.position.y = -.12; lt.receiveShadow = true; panggung.add(lt);
}
const kamP = new THREE.PerspectiveCamera(32, 1, .1, 40);
const kertasRia = new THREE.InstancedMesh(new THREE.PlaneGeometry(.05, .08), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 110); kertasRia.frustumCulled = false; kertasRia.visible = false; panggung.add(kertasRia);
{ const p = Object.values(WARNA).slice(0, 6); for (let i = 0; i < 110; i++) kertasRia.setColorAt(i, new THREE.Color(p[i % 6])); }

function ukur() {
  const w = innerWidth, h = innerHeight; gambar.setSize(w, h, false);
  kamera.aspect = kamP.aspect = w / h; kamera.updateProjectionMatrix();
  if (w / h > 1) kamP.setViewOffset(w, h, Math.min(430, w * .48) / 2, 0, w, h); else kamP.setViewOffset(w, h, 0, h * .31, w, h);
  kamP.updateProjectionMatrix();
}
addEventListener('resize', ukur); ukur();

// ---------- Keadaan ----------
let layar = 'beranda', asalLemari = 'beranda', jar = null, tuan = true, latihan = false, wasit = null, pewaktu = 0;
let aku = 0; // nomor pemain: 0 pembuat ruangan, 1 tamu
let lawan = null; // { nama, gaya, siap }
let lawanSiap = false, hasilAkhir = null;
const saya = { x: 0, z: 0, yaw: 0, pitch: -.2, jongkok: false, laju: 0, hadap: 0 };
const dia = { x: 0, z: 0, yaw: 0, laju: 0, jongkok: false, tx: 0, tz: 0, tyaw: 0 };
let tokoh = [null, null], tokohP = [];
const main = { barang: new Map(), perintah: null, akhir: 0, lama: 180, skor: [0, 0], beku: 0, cepat: 0, sorot: 0, sasaran: null, detikLalu: 0 };
const namaPemain = (i) => (i === aku ? simpan.nama || 'Kamu' : lawan?.nama || 'Lawan');

function ke(l) { layar = l; document.body.dataset.layar = l; if (l !== 'main') { document.exitPointerLock?.(); if ($('menu').open) $('menu').close(); } susunPanggung(); }

function susunPanggung() {
  if (layar === 'main') return;
  for (const t of tokohP) t.k.buang(); tokohP = []; kertasRia.visible = false;
  const tambah = (gaya, x, no) => { const k = buatKarakter(gaya); k.keranjang.visible = false; k.grup.position.x = x; panggung.add(k.grup); tokohP.push({ k, no }); };
  const berdua = lawan && (layar === 'lobi' || layar === 'hasil');
  const sisi = aku ? .48 : -.48; tambah(simpan.gaya, berdua ? sisi : 0, aku); if (berdua) tambah(lawan.gaya, -sisi, 1 - aku);
  if (layar === 'hasil' && hasilAkhir && hasilAkhir[aku] > hasilAkhir[1 - aku]) kertasRia.visible = true;
}

// ---------- Beranda dan lobi ----------
$('nama').value = simpan.nama;
$('nama').oninput = () => { simpan.nama = bersihNama($('nama').value); catat(); };
const kodeTautan = rapikanKode(new URLSearchParams(location.hash.slice(1)).get('r'));
if (kodeTautan && kodeTautan !== simpan.kode) { $('b-masuk').hidden = false; $('b-buat').classList.remove('utama'); $('kode').value = kodeTautan; }
const adaNama = () => { if (simpan.nama) return true; $('nama').focus(); $('nama').placeholder = 'Isi nama dulu, ya'; return false; };
addEventListener('pointerdown', aktifkan); addEventListener('keydown', aktifkan);

const status = (t) => { $('lobi-status').textContent = t; };
function segarLobi() {
  $('b-mulai').hidden = $('lama').hidden = $('pilih-mode').hidden = !tuan; $('undang').hidden = !tuan || !!lawan; $('b-ganti').hidden = !tuan || latihan || !simpan.pasangan;
  $('lobi-judul').textContent = latihan ? 'Latihan' : tuan ? 'Ruangan kamu' : 'Ruangan teman';
  $('b-mulai').disabled = $('b-lagi').disabled = !(lawan && lawanSiap);
  if (layar === 'hasil') { $('hasil-status').textContent = latihan ? '' : !lawan ? 'Teman kamu terputus. Menunggu tersambung lagi.' : tuan ? (lawanSiap ? '' : `${lawan.nama} masih memilih hadiah.`) : `Menunggu ${lawan.nama} memulai ronde baru.`; $('b-lagi').hidden = !tuan; }
  if (latihan) status('Lawanmu robot. Menang di latihan tidak memberi hadiah.'); else if (lawan) status(tuan ? `${lawan.nama} sudah tersambung.${lawanSiap ? ' Siap dimulai.' : ''}` : `Tersambung dengan ${lawan.nama}. Tunggu permainan dimulai.`);
}
const profil = () => ({ nama: simpan.nama, gaya: simpan.gaya, siap: !simpan.hadiah && layar !== 'lemari' });
const kabariProfil = () => { jar?.kirim({ t: 'profil', ...profil() }); segarLobi(); };
function terimaProfil(d) {
  lawan = { nama: bersihNama(d.nama) || 'Teman', gaya: rapikan(d.gaya) }; lawanSiap = !!d.siap;
  if (layar === 'main') { pasangTokoh(1 - aku, lawan.gaya); papan(); } else susunPanggung();
  segarLobi();
}
const alasan = { siap: 'Bagikan tautan atau kode ini ke satu perangkat lain.', menghubungi: 'Menghubungi ruangan.', 'belum-ada': 'Ruangan belum dibuka. Minta temanmu menekan Buat ruangan. Mencoba lagi otomatis.', dipakai: 'Ruangan ini masih terbuka di tab atau perangkat lain. Tutup dulu, lalu tunggu sebentar.', gagal: 'Belum bisa tersambung. Periksa internet. Mencoba lagi otomatis.' };
const peristiwa = {
  status: (s) => { if (!lawan) status(alasan[s] || ''); },
  masuk: (d) => {
    if (tuan) { if (!simpan.pasangan) { simpan.pasangan = d.tanda; catat(); } jar.kirim({ t: 'profil', ...profil() }); }
    terimaProfil(d); if (wasit && !wasit.selesai) jar.kirim(wasit.keadaan());
  },
  putus: () => { const n = lawan?.nama || 'Teman'; lawan = null; lawanSiap = false; if (layar === 'main') kabar(`${n} terputus. Menyambung lagi.`); else susunPanggung(); status(`${n} terputus. Menunggu tersambung lagi.`); segarLobi(); },
  pesan: terima,
};
const AKSI = ['ambil', 'buka', 'pasang', 'lempar', 'duduk', 'langkah'];
function terima(d) {
  if (d.t === 'm') { balap?.lawan(d); return; }
  if (d.t === 'profil') return terimaProfil(d);
  if (d.t === 'tolak' && !tuan) { jar.tutup(); return status({ penuh: 'Ruangan ini sudah berisi dua perangkat.', terkunci: 'Ruangan ini terkunci untuk perangkat lain. Minta pemiliknya menekan Ganti perangkat pasangan.' }[d.alasan] || 'Tidak bisa masuk.'); }
  if (d.t === 'p') { if (![d.x, d.z, d.y, d.l].every(Number.isFinite)) return; dia.tx = jepit(d.x, -PANJANG / 2, PANJANG / 2); dia.tz = jepit(d.z, -LEBAR / 2, LEBAR / 2); dia.tyaw = d.y; dia.laju = jepit(d.l, 0, 6); dia.jongkok = !!d.j; return; }
  if (tuan) { if (!wasit) return; const n = String(d.t).slice(0, -1); if (AKSI.includes(n) && d.t.endsWith('?')) wasit[n](1, n === 'lempar' || n === 'langkah' ? d.d || {} : d.d); } else terapkan(d);
}
function bukaRuangan() {
  tuan = true; latihan = false; aku = 0; lawan = null; lawanSiap = false; ke('lobi'); status('Menyiapkan ruangan.');
  $('lobi-kode').textContent = simpan.kode.replace(/(.{4})(.+)/, '$1 $2');
  const q = window.qrcode(0, 'M'); q.addData(tautan()); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
  jar = new Jaringan(peristiwa);
  jar.buat(simpan.kode, (d, penuh) => (penuh ? 'penuh' : simpan.pasangan && simpan.pasangan !== d.tanda ? 'terkunci' : ''));
  segarLobi();
}
const tautan = () => `${location.origin}${location.pathname}#r=${simpan.kode}`;
function gabung(kode) {
  if (!adaNama()) return; if (kode.length < 8) { $('kode').focus(); return; }
  tuan = false; latihan = false; aku = 1; lawan = null; ke('lobi'); status('Menghubungi ruangan.'); jar = new Jaringan(peristiwa); jar.gabung(kode, () => ({ tanda: simpan.tanda, ...profil() })); segarLobi();
}
function keluar() { jar?.tutup(); jar = null; clearInterval(pewaktu); wasit = null; robot = null; tutupPc(); lawan = null; latihan = false; aku = 0; tuan = true; ke('beranda'); }
$('b-buat').onclick = () => adaNama() && bukaRuangan();
$('b-masuk').onclick = () => gabung(kodeTautan);
$('f-kode').onsubmit = (e) => { e.preventDefault(); gabung(rapikanKode($('kode').value)); };
$('b-latihan').onclick = () => { tuan = true; latihan = true; aku = 0; lawan = { nama: 'Robot', gaya: rapikan(ROBOT) }; lawanSiap = true; ke('lobi'); segarLobi(); };
for (const [k, [n]] of Object.entries(MODE)) { const b = document.createElement('button'); b.textContent = n; b.dataset.k = k; b.onclick = () => { simpan.mode = k; catat(); lukisMode(); }; $('mode').append(b); }
function lukisMode() { for (const b of $('mode').children) b.setAttribute('aria-pressed', b.dataset.k === simpan.mode); $('mode-info').textContent = `${MODE[simpan.mode][1]}${/\.$/.test(MODE[simpan.mode][1]) ? '' : '.'}`; }
lukisMode();
$('b-keluar').onclick = keluar; $('b-mulai').onclick = $('b-lagi').onclick = () => mulaiRonde();
$('b-lobi').onclick = () => { ke('lobi'); kabariProfil(); };
$('b-ganti').onclick = () => { if (!confirm('Lepaskan perangkat pasangan dan buat kode baru? Tautan lama tidak berlaku lagi.')) return; simpan.pasangan = ''; simpan.kode = kodeBaru(); catat(); jar.tutup(); bukaRuangan(); };
$('b-salin').onclick = async () => {
  const b = $('b-salin');
  try { if (sentuh && navigator.share) await navigator.share({ title: 'Kantor Kacau', url: tautan() }); else { await navigator.clipboard.writeText(tautan()); b.textContent = 'Tautan disalin'; setTimeout(() => { b.textContent = 'Bagikan tautan'; }, 1800); } } catch (e) { if (e.name !== 'AbortError') prompt('Salin tautan ini', tautan()); }
};

// ---------- Lemari dan hadiah ----------
const kunciBarang = (j, k) => `${j}.${k}`;
function lukisLemari() {
  const w = $('isi-lemari'); w.textContent = '';
  const blok = (judul) => { const d = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('div'); h.textContent = judul; p.className = 'pilihan'; d.append(h, p); w.append(d); return p; };
  const ganti = (k, v) => { simpan.gaya[k] = v; catat(); lukisLemari(); susunPanggung(); };
  const tombol = (p, aktif, f) => { const b = document.createElement('button'); b.setAttribute('aria-pressed', aktif); b.onclick = f; p.append(b); return b; };
  const palet = (judul, k, d) => { const p = blok(judul); d.forEach((c, i) => { const b = tombol(p, simpan.gaya[k] === i, () => ganti(k, i)); b.className = 'cat'; b.style.background = c; b.setAttribute('aria-label', `${judul} ${i + 1}`); }); };
  for (const [j, l] of Object.entries(LEMARI)) {
    if (j === 'rambut' && simpan.gaya.bentuk !== 'orang') { if (simpan.gaya.bentuk !== 'panda') palet('Warna badan', 'warnaBulu', WARNA_BULU); continue; }
    const p = blok(l.nama);
    for (const [k, v] of Object.entries(l.isi)) {
      const terkunci = v.kunci && !simpan.punya.includes(kunciBarang(j, k));
      const b = tombol(p, simpan.gaya[j] === k, () => ganti(j, k)); b.textContent = v.nama; if (terkunci) { b.className = 'kunci'; b.disabled = true; b.title = 'Menangkan permainan untuk membuka'; }
    }
    if (j === 'rambut') palet('Warna rambut', 'warnaRambut', WARNA_RAMBUT); if (j === 'baju') palet('Warna baju dan hijab', 'warnaBaju', WARNA_BAJU);
  }
  if (simpan.gaya.bentuk === 'orang') palet('Warna kulit', 'kulit', KULIT);
  const c = document.createElement('p'); c.textContent = 'Pilihan bergaris putus terbuka saat kamu menang melawan teman.'; w.append(c);
}
const bukaLemari = () => { asalLemari = layar; lukisLemari(); ke('lemari'); kabariProfil(); };
$('b-lemari').onclick = $('b-lemari2').onclick = bukaLemari;
$('b-selesai').onclick = () => { ke(asalLemari); kabariProfil(); };

let pilihanHadiah = null, gayaLama = null;
function tampilHadiah() {
  const sisa = Object.entries(LEMARI).flatMap(([j, l]) => Object.entries(l.isi).filter(([k, v]) => v.kunci && !simpan.punya.includes(kunciBarang(j, k))).map(([k, v]) => ({ j, k, jenis: l.nama, nama: v.nama })));
  if (!sisa.length) simpan.hadiah = 0;
  const ada = simpan.hadiah > 0; $('hadiah').hidden = !ada; $('b-lagi').style.display = $('b-lobi').style.display = ada ? 'none' : ''; if (!ada) return;
  pilihanHadiah = null; gayaLama = { ...simpan.gaya }; $('b-ambil-hadiah').disabled = true; $('kartu').textContent = '';
  // Tiga pilihan dari jenis yang berbeda bila memungkinkan
  const acak = sisa.sort(() => Math.random() - .5), tiga = []; for (const h of acak) if (tiga.length < 3 && !tiga.some((t) => t.j === h.j)) tiga.push(h); for (const h of acak) if (tiga.length < 3 && !tiga.includes(h)) tiga.push(h);
  for (const h of tiga) {
    const b = document.createElement('button'), s = document.createElement('small'); s.textContent = h.jenis; b.append(s, h.nama); b.setAttribute('aria-pressed', false);
    b.onclick = () => { for (const x of $('kartu').children) x.setAttribute('aria-pressed', x === b); pilihanHadiah = h; simpan.gaya = { ...gayaLama, [h.j]: h.k }; susunPanggung(); $('b-ambil-hadiah').disabled = false; };
    $('kartu').append(b);
  }
}
$('b-ambil-hadiah').onclick = () => { if (!pilihanHadiah) return; simpan.punya.push(kunciBarang(pilihanHadiah.j, pilihanHadiah.k)); simpan.hadiah--; catat(); bunyi.bonus(); tampilHadiah(); kabariProfil(); };

// ---------- Ronde dan babak ----------
const ROBOT = { bentuk: 'robot', warnaBulu: 6, baju: 'kaos', warnaBaju: 3 };
let robot = null, balap = null;
const pcLayar = new LayarPC($('pc'), { kirim: (d) => aksi('langkah', d), nama: (i) => namaPemain(i), bunyi: (n) => bunyi[n]?.() });
// Semua aksi lewat wasit: langsung bila di perangkat tuan ruangan, lewat jaringan bila tamu
function aksi(nama, isi) { if (tuan) wasit?.[nama](0, isi); else jar?.kirim({ t: nama + '?', d: isi }); }
function mulaiRonde() {
  if (!lawan) return;
  clearInterval(pewaktu);
  Object.assign(saya, { x: 0, z: -2.3 }); Object.assign(dia, { tx: .2, tz: 2.3, jongkok: false });
  wasit = new Wasit({ titik: kantor.titik, wadah: kantor.wadah, pc: kantor.pc, meja: kantor.mejaRakit, latihan, mode: simpan.mode, panjang: +document.querySelector('[name=lama]:checked').value,
    posisi: () => [saya, { x: dia.tx, z: dia.tz, jongkok: dia.jongkok }], siar: (d) => { jar?.kirim(d); terapkan(d); },
    rapat: (a, b) => (Math.abs(b.x) > PANJANG / 2 || Math.abs(b.z) > LEBAR / 2 || b.y > 3 ? 0 : kantor.sinar(a, b)) });
  robot = latihan ? new Robot(wasit, kantor, dia, saya) : null;
  wasit.siar(wasit.keadaan()); pewaktu = setInterval(() => wasit?.detak(), 45);
}
const kini = () => performance.now();
function pasangTokoh(i, gaya) {
  tokoh[i]?.buang(); tokoh[i] = buatKarakter(gaya); dunia.add(tokoh[i].grup);
  if (i !== aku) { const p = papanNama(namaPemain(i), i); p.position.y = 1.86; tokoh[i].grup.add(p); }
}
function papanNama(teks, i) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.font = '700 34px Bricolage, sans-serif'; const w = Math.min(250, g.measureText(teks).width + 32);
  g.fillStyle = WP[i]; g.beginPath(); g.roundRect(128 - w / 2, 6, w, 52, 12); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(teks, 128, 33, 230);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.set(.9, .225, 1); return s;
}
const WP = ['#d32f55', '#2a5fc9'];
const garis = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide })); garis.visible = false; garis.matrixAutoUpdate = false; dunia.add(garis);
const bahanSorot = new THREE.MeshBasicMaterial({ color: '#ffd400', depthTest: false, transparent: true, opacity: .75 });
// Penanda PC dan meja rakit milik setiap pemain
const tanda = WP.map((w) => {
  const g = new THREE.Group(), p = new THREE.Mesh(new THREE.ConeGeometry(.13, .26, 4), new THREE.MeshBasicMaterial({ color: w, depthTest: false, transparent: true })); p.rotation.x = Math.PI; p.renderOrder = 6;
  const l = new THREE.Mesh(new THREE.PlaneGeometry(.47, .29), new THREE.MeshBasicMaterial({ color: w })); g.add(p, l); g.visible = false; dunia.add(g); return { g, p, l };
});
const rakitan = [0, 1].map((i) => { const g = new THREE.Group(); g.position.copy(kantor.mejaRakit[i]); g.scale.setScalar(.8); g.visible = false; dunia.add(g); return g; });
const bahanBayang = new THREE.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: .28, depthWrite: false });
function susunRakitan(b) {
  rakitan.forEach((g, i) => { g.clear(); g.visible = b.jenis === 'rakit'; if (!g.visible) return; g.rotation.y = 0; RAKITAN[b.apa].bagian.forEach((_, k) => { const ada = b.pasang[i].includes(k), m = new THREE.Mesh(geometriBagian(b.apa, k, false), ada ? BAHAN : bahanBayang); m.castShadow = ada; g.add(m); }); });
}
const terbang = [], peluru = [];
function taruhBarang(b, muncul) {
  const t = kantor.titik[b.spot], m = new THREE.Mesh(geometriBarang(b), BAHAN); m.castShadow = !sentuh; m.position.set(t.x, t.y, t.z);
  m.rotation.y = t.wadah !== undefined ? 0 : (b.id * 2.4) % 6.28; if (t.wadah !== undefined) m.scale.setScalar(.85); dunia.add(m); main.barang.set(b.id, { ...b, mesh: m, t, umur: muncul ? 0 : 1 });
}
function copot(id) { const b = main.barang.get(id); if (!b) return null; main.barang.delete(id); lepasSorot(b); if (main.sasaran?.b === b) main.sasaran = null; return b; }

function arahan(kecil, besarT, isi) { const a = $('arahan'); a.hidden = false; a.children[0].textContent = kecil; a.children[1].textContent = besarT; a.children[2].textContent = isi; a.style.animation = 'none'; void a.offsetWidth; a.style.animation = ''; }
function tutupPc() { pcLayar.tutup(); if (balap) { balap.buang(); balap = null; } $('balap').hidden = true; document.body.classList.remove('balapan'); saya.duduk = null; }
function mulaiBabak(b) {
  tutupPc(); main.babak = b; Object.assign(main, { akhir: kini() + b.sisa * 1000, lama: b.langsung ? 0 : b.lama, beku: 0, cepat: 0, sorot: 0, sasaran: null, hitungLalu: null, detikLalu: null, perintah: null });
  for (const p of peluru) dunia.remove(p.m); peluru.length = 0; susunRakitan(b);
  tanda.forEach((t, i) => { t.g.visible = b.jenis === 'rakit' || (b.jenis === 'pc' && !b.langsung); t.l.visible = b.jenis === 'pc'; if (b.jenis === 'pc') { const k = kantor.pc[b.pc[i]]; t.g.position.copy(k.layar); t.g.rotation.y = k.yaw; } else { t.g.position.copy(kantor.mejaRakit[i]); t.g.rotation.y = 0; } });
  if (b.p) perintahBaru(b.p, true); lukisMemo(); lukisTas();
  const [judul, isi] = MODE[b.game || b.jenis], n = b.total > 1 ? `Babak ${b.no} dari ${b.total}` : 'Bersiap';
  if (b.tahap === 'usai') return; if (b.jenis === 'pc' && b.tahap === 'main') { bukaPc(b.game, b.s); return; }
  if (main.akhir - kini() > main.lama * 1000) arahan(n, b.jenis === 'rakit' ? `Rakit ${RAKITAN[b.apa].nama}` : judul, (b.jenis === 'pc' && !b.langsung ? `Duduk di PC dengan panah ${warnaku()}. ` : '') + isi);
}
const warnaku = () => (aku ? 'biru' : 'merah');
function bukaPc(game, s) {
  $('arahan').hidden = true; tanda.forEach((t) => { t.g.visible = false; }); main.babak.tahap = 'main'; main.babak.game = game; dudukkan(aku); document.exitPointerLock?.(); tekan.clear(); if ($('menu').open) $('menu').close();
  if (game === 'mobil') { const g = [simpan.gaya, lawan?.gaya || {}]; balap = new Balap({ sirkuit: s.sirkuit, tunggu: s.tunggu, aku, gaya: aku ? [g[1], g[0]] : g, robot: latihan }); balap.on = (n) => bunyi[n === 'panah' ? 'bonus' : 'salah'](); balap.hitung = null; $('balap').hidden = false; document.body.classList.add('balapan'); return; }
  pcLayar.buka(game, aku); pcLayar.terima(s);
}
function dudukkan(i) { const k = kantor.pc[main.babak.pc[i]]; if (i === aku) { saya.duduk = k; saya.x = k.duduk.x; saya.z = k.duduk.z; saya.hadap = saya.yaw = k.yaw; saya.pitch = -.15; saya.jongkok = false; $('t-jongkok').classList.remove('aktif'); $('t-jongkok').textContent = 'Jongkok'; } }
function lukisMemo() {
  const b = main.babak, p = main.perintah, w = $('memo-sisa'); w.textContent = ''; w.className = ''; let teks = '', warna, kecil = 'Cari sekarang';
  if (p) { warna = WARNA[p.nilai[1] || p.nilai[0]]; teks = b.jenis === 'serang' ? kalimat(p) : `${p.butuh} ${kalimat(p)}`; if (b.jenis === 'serang') kecil = `Lempar ${namaPemain(1 - aku)} pakai`; else for (let i = 0; i < p.butuh; i++) { const x = document.createElement('i'); if (i < p.butuh - p.sisa) x.className = 'ada'; w.append(x); } }
  if (b.jenis === 'rakit') { teks = RAKITAN[b.apa].nama; kecil = 'Rakit sekarang'; w.className = 'daftar'; RAKITAN[b.apa].bagian.forEach(([n], i) => { const x = document.createElement('span'); x.textContent = n; if (b.pasang[aku].includes(i)) x.className = 'ada'; else if (b.tas[aku].includes(i)) x.className = 'bawa'; w.append(x); }); }
  if (b.jenis === 'pc') { kecil = MODE[b.game][0]; teks = saya.duduk ? `Menunggu ${namaPemain(1 - aku)}` : `Duduk di PC berpanah ${warnaku()}`; warna = WP[aku]; }
  $('memo-warna').hidden = !warna; $('memo-warna').style.background = warna || ''; $('memo-teks').textContent = teks; $('memo').querySelector('small').textContent = kecil;
}
function lukisTas() {
  const b = main.babak, t = b.tas?.[aku] || [], s = b.jenis === 'serang'; $('t-lempar').hidden = !(s && t.length); $('t-lempar').textContent = `Lempar (${t.length})`;
  $('tas').textContent = !t.length ? '' : `Dibawa ${t.length}/${TAS}: ${t.map((x) => (s ? namaBarang(x) : RAKITAN[b.apa].bagian[x][0])).join(', ')}`;
}
function terapkan(d) {
  if (d.t === 'ping') return;
  if (d.t !== 'mulai' && layar !== 'main') return;
  const akuYang = d.siapa === aku, b = main.barang.get(d.id), k = main.babak;
  switch (d.t) {
    case 'mulai': {
      const lanjut = d.b.no > 1 || d.b.sisa < d.b.lama; const masihMain = layar === 'main'; hasilAkhir = null;
      for (const x of [...main.barang.keys()]) dunia.remove(copot(x).mesh); for (const f of terbang) dunia.remove(f.m); terbang.length = 0;
      for (const x of d.barang) taruhBarang(x);
      for (const w of kantor.wadah) w.buka = d.buka.includes(w.id);
      main.skor = [...d.skor];
      if (!(lanjut && masihMain)) Object.assign(saya, aku ? { x: .2, z: 2.3, yaw: 0 } : { x: 0, z: -2.3, yaw: Math.PI }, { pitch: -.25, jongkok: false });
      saya.hadap = saya.yaw; if (tuan || !lanjut) Object.assign(dia, aku ? { x: 0, z: -2.3, tx: 0, tz: -2.3, tyaw: Math.PI } : { x: .2, z: 2.3, tx: .2, tz: 2.3, tyaw: 0 });
      ke('main'); tokoh[1 - aku]?.buang(); tokoh[1 - aku] = null; pasangTokoh(aku, simpan.gaya); if (lawan) pasangTokoh(1 - aku, lawan.gaya);
      aturPov(simpan.pov); papan(); $('kabar').textContent = ''; $('t-jongkok').classList.remove('aktif'); $('t-jongkok').textContent = 'Jongkok'; $('arahan').hidden = true; mulaiBabak(d.b);
      navigator.wakeLock?.request('screen').catch(() => {}); break;
    }
    case 'babak': mulaiBabak(d.b); bunyi.perintah(); break;
    case 'muncul': taruhBarang(d.b, true); if (BONUS[d.b.tipe]) kabar(`Ada ${BONUS[d.b.tipe].nama} di ruangan. ${BONUS[d.b.tipe].kata}.`); break;
    case 'hapus': for (const i of d.id) { const x = copot(i); if (x) dunia.remove(x.mesh); } break;
    case 'perintah': perintahBaru(d.p); break;
    case 'lewat': kabar('Waktu perintah habis. Ganti perintah.'); break;
    case 'wadah': { const w = kantor.wadah[d.id]; if (!w) break; w.buka = d.buka; if (d.buka) { if (akuYang) bunyi.buka(); else tokoh[d.siapa]?.raih(); } break; }
    case 'ambil': {
      main.skor = [...d.skor]; if (main.perintah) main.perintah.sisa = d.sisa; papan(); lukisMemo(); if (!b) break; copot(d.id); luncur(b, d.siapa); tokoh[d.siapa]?.raih();
      if (akuYang) { bunyi.ambil(d.beruntun); navigator.vibrate?.(25); kabar(d.beruntun > 2 ? `${namaBarang(b)}, ${d.beruntun} kali beruntun` : `Dapat ${namaBarang(b)}`, d.siapa); } else { bunyi.lawan(); kabar(`${namaPemain(d.siapa)} dapat ${namaBarang(b)}`, d.siapa); } break;
    }
    case 'bawa': k.tas = d.tas; lukisTas(); lukisMemo(); if (!b) break; copot(d.id); luncur(b, d.siapa, true); tokoh[d.siapa]?.raih(); if (akuYang) { bunyi.ambil(d.tas[aku].length); navigator.vibrate?.(25); } else kabar(`${namaPemain(d.siapa)} mengambil ${namaBarang(b)}`, d.siapa); break;
    case 'pasang': k.tas = d.tas; k.pasang = d.pasang; main.skor = [...d.skor]; papan(); susunRakitan(k); lukisTas(); lukisMemo(); tokoh[d.siapa]?.raih(); if (akuYang) bunyi.pasang(); kabar(`${namaPemain(d.siapa)} memasang ${d.pasang[d.siapa].length} dari ${RAKITAN[k.apa].bagian.length} bagian`, d.siapa); break;
    case 'pesan': if (akuYang) kabar(d.teks); break;
    case 'lempar': { k.tas = d.tas; lukisTas(); tokoh[d.siapa]?.raih(); bunyi.lempar(); const m = new THREE.Mesh(geometriBarang(d.b), BAHAN); m.position.set(d.x, d.y, d.z); m.castShadow = true; dunia.add(m); peluru.push({ m, siapa: d.siapa, vx: d.vx, vy: d.vy, vz: d.vz, umur: 0 }); break; }
    case 'kena': { main.skor = [...d.skor]; papan(); const i = peluru.findIndex((p) => p.siapa === d.siapa && !p.diam); if (i >= 0) Object.assign(peluru[i], { vx: -peluru[i].vx * .15, vz: -peluru[i].vz * .15, vy: 1.6, pantul: true }); tokoh[d.korban]?.kena(); bunyi.kena();
      if (d.korban === aku) { main.beku = kini() + 1200; main.goncang = kini() + 450; navigator.vibrate?.([60, 40, 60]); kabar(`Kamu kena lemparan ${namaPemain(d.siapa)}`, d.siapa); } else { besar('Kena!'); kabar(`Lemparanmu kena ${namaPemain(d.korban)}`, d.siapa); } break; }
    case 'duduk': main.skor = [...d.skor]; papan(); k.duduk[d.siapa] = true; if (akuYang) { dudukkan(aku); bunyi.buka(); } lukisMemo(); kabar(`${namaPemain(d.siapa)} ${d.cepat ? 'duduk lebih dulu, tambah 1' : 'sudah duduk'}`, d.siapa); break;
    case 'pcMulai': bukaPc(d.game, d.s); break;
    case 'pc': if (pcLayar.game) pcLayar.terima(d.s); break;
    case 'usai': {
      main.skor = [...d.skor]; papan(); k.tahap = 'usai'; if (balap) balap.berhenti = true; const n = d.menang >= 0 ? `${namaPemain(d.menang)} ${d.teks === 'waktu habis' ? 'unggul' : d.teks}` : d.menang === -1 ? 'Seri' : 'Waktu habis', isi = d.tambah ? (d.menang >= 0 ? `Tambah ${d.tambah} angka untuk ${namaPemain(d.menang)}.` : 'Masing-masing mendapat 1 angka.') : 'Angka yang terkumpul tetap dihitung.';
      arahan('Babak selesai', n, `${isi} Skor ${d.skor[0]} : ${d.skor[1]}`); if (d.menang === aku) bunyi.menang(); else if (d.menang === 1 - aku) bunyi.kalah(); break;
    }
    case 'bonus': if (b) { copot(d.id); luncur(b, d.siapa, true); }
      if (akuYang) { bunyi.bonus(); if (d.jenis === 'kopi') main.cepat = kini() + 7000; else main.sorot = kini() + 6000; } else kabar(`${namaPemain(d.siapa)} mengambil ${BONUS[d.jenis].nama}`, d.siapa); break;
    case 'salah': if (akuYang) { main.beku = kini() + 1300; bunyi.salah(); navigator.vibrate?.([40, 40, 40]); kabar(k.jenis === 'rakit' ? 'Itu bukan suku cadang.' : `Bukan itu. ${b ? namaBarang(b) : 'Barangnya'} tidak dicari.`); } if (b) b.goyang = 1; break;
    case 'telat': if (akuYang) kabar('Keduluan!'); break;
    case 'jauh': if (akuYang) kabar('Terlalu jauh'); break;
    case 'selesai': tamat(d.skor); break;
  }
}
function tamat(skor) {
  clearInterval(pewaktu); robot = null; tutupPc(); hasilAkhir = skor; const s = skor[aku], l = skor[1 - aku];
  if (!latihan && s > l) { simpan.hadiah++; catat(); }
  if (s > l) bunyi.menang(); else bunyi.kalah();
  $('hasil-judul').textContent = s > l ? 'Kamu menang' : s === l ? 'Skor seri' : `${namaPemain(1 - aku)} menang`;
  const w = $('hasil-skor'); w.textContent = ''; for (const i of [0, 1]) { const d = document.createElement('div'), b = document.createElement('b'); d.className = 's' + i; b.textContent = skor[i]; d.append(namaPemain(i), b); w.append(d); }
  ke('hasil'); $('hasil-status').textContent = ''; tampilHadiah(); kabariProfil();
}
function papan() { for (const i of [0, 1]) { $('n' + i).textContent = namaPemain(i); $('k' + i).textContent = main.skor[i]; } }
function perintahBaru(p, diam) {
  main.perintah = { ...p, batas: kini() + p.waktu * 1000 }; lukisMemo();
  $('memo').classList.remove('baru'); void $('memo').offsetWidth; $('memo').classList.add('baru'); if (!diam) bunyi.perintah(); if (main.sorot > kini()) for (const b of main.barang.values()) lepasSorot(b);
}
function kabar(teks, no) { const d = document.createElement('div'); d.textContent = teks; if (no !== undefined) d.className = 's' + no; const w = $('kabar'); w.append(d); while (w.children.length > 4) w.firstChild.remove(); setTimeout(() => d.remove(), 2800); }
const vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3();
function luncur(b, siapa, bonus) { b.mesh.visible = true; terbang.push({ m: b.mesh, dari: b.mesh.position.clone(), u: 0, siapa, warna: WARNA[b.warna], bonus }); }
function lepasSorot(b) { if (b.sorot) { dunia.remove(b.sorot); b.sorot = null; } }
function lempar() {
  if (!sedangMain() || saya.duduk || balap || main.babak?.jenis !== 'serang' || !main.babak.tas[aku].length || kini() < main.beku || main.akhir - kini() > main.lama * 1000) return;
  let yaw = simpan.pov === 2 ? saya.hadap : saya.yaw, pitch = simpan.pov === 2 ? .05 : saya.pitch + .08; const dx = dia.x - saya.x, dz = dia.z - saya.z, j = Math.hypot(dx, dz), ke = Math.atan2(-dx, -dz), beda = Math.abs(Math.atan2(Math.sin(ke - yaw), Math.cos(ke - yaw)));
  // Bantuan bidik bila arah sudah hampir tepat
  if (beda < (simpan.pov === 2 ? .6 : sentuh ? .3 : .2)) { yaw = ke; pitch = Math.atan2((dia.jongkok ? .6 : 1) - (saya.jongkok ? .75 : 1.2) + 2.5 * (j / 9.5) ** 2, j); }
  saya.hadap = yaw; tokoh[aku]?.raih(); tanganFp.u = 1; tanganFp.ke.set(saya.x - Math.sin(yaw) * 2, 1.4, saya.z - Math.cos(yaw) * 2); aksi('lempar', { yaw, pitch });
}

// ---------- Kendali ----------
const tekan = new Set(); let stik = { x: 0, y: 0 }, pandang = null, stikId = null, stikAwal = null;
const POV = ['Dari mata', 'Dari belakang', 'Dari atas'];
function aturPov(n) { simpan.pov = ((n % 3) + 3) % 3; catat(); $('t-pov').querySelector('span').textContent = POV[simpan.pov]; $('t-pov').setAttribute('aria-label', `Sudut pandang: ${POV[simpan.pov]}`); $('bidik').classList.toggle('sembunyi', simpan.pov === 2); if (simpan.pov !== 0) saya.pitch = Math.max(saya.pitch, -.9); }
const gantiPov = () => { aturPov(simpan.pov + 1); kabar(`Sudut pandang: ${POV[simpan.pov].toLowerCase()}`); };
const jongkok = () => { saya.jongkok = !saya.jongkok; $('t-jongkok').classList.toggle('aktif', saya.jongkok); $('t-jongkok').textContent = saya.jongkok ? 'Berdiri' : 'Jongkok'; };
const putar = (dx, dy, k) => { saya.yaw -= dx * k * simpan.peka; saya.pitch = jepit(saya.pitch - dy * k * simpan.peka, simpan.pov ? -1.0 : -1.45, simpan.pov ? .5 : 1.2); };
const sedangMain = () => layar === 'main' && !$('menu').open;
addEventListener('keydown', (e) => {
  if (!sedangMain()) return; if (pcLayar.game) { if (e.code === 'Escape') bukaMenu(); else if (pcLayar.tekan(e)) e.preventDefault(); return; } if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); if (e.repeat) return; tekan.add(e.code);
  if (balap) return; if (e.code === 'KeyF') lempar(); if (e.code === 'KeyE' || e.code === 'Space') ambil(); if (e.code === 'KeyV') gantiPov(); if (e.code === 'KeyC') jongkok(); if (e.code === 'KeyM' || e.code === 'Escape') bukaMenu();
});
addEventListener('keyup', (e) => tekan.delete(e.code)); addEventListener('blur', () => tekan.clear());
document.addEventListener('pointerlockchange', () => document.body.classList.toggle('terkunci', !!document.pointerLockElement));
document.addEventListener('mousemove', (e) => { if (document.pointerLockElement && sedangMain()) putar(jepit(e.movementX, -250, 250), jepit(e.movementY, -250, 250), .0023); });
const kv = $('kanvas'); kv.addEventListener('contextmenu', (e) => e.preventDefault());
function lukisStik() { $('stik').firstElementChild.style.transform = `translate(${stik.x * 40}px,${stik.y * 40}px)`; }
kv.addEventListener('pointerdown', (e) => {
  if (layar !== 'main') { pandang = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
  if (e.pointerType === 'mouse') { if (balap || pcLayar.game) return; if (document.pointerLockElement) { if (e.button === 2 || (!main.sasaran && main.babak?.jenis === 'serang')) lempar(); else ambil(); return; } try { kv.requestPointerLock()?.catch?.(() => {}); } catch { /* geser tetap berfungsi */ } }
  try { kv.setPointerCapture(e.pointerId); } catch { /* sentuhan sudah selesai */ }
  if (e.pointerType !== 'mouse' && stikId === null && e.clientX < innerWidth * .42 && e.clientY > innerHeight * .4) { stikId = e.pointerId; const r = $('stik').getBoundingClientRect(); stikAwal = { x: jepit(e.clientX, 62, innerWidth), y: Math.min(e.clientY, innerHeight - 62), px: e.clientX, py: e.clientY, t: kini() }; $('stik').style.translate = `${stikAwal.x - r.left - r.width / 2}px ${stikAwal.y - r.top - r.height / 2}px`; return; }
  if (!pandang) pandang = { id: e.pointerId, x: e.clientX, y: e.clientY, ax: e.clientX, ay: e.clientY, t: kini(), jarak: 0 };
});
kv.addEventListener('pointermove', (e) => {
  if (e.pointerId === stikId) { let x = (e.clientX - stikAwal.x) / 46, y = (e.clientY - stikAwal.y) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stik = { x, y }; lukisStik(); return; }
  if (pandang?.id !== e.pointerId) return; const dx = e.clientX - pandang.x, dy = e.clientY - pandang.y; pandang.x = e.clientX; pandang.y = e.clientY; pandang.jarak += Math.abs(dx) + Math.abs(dy);
  if (layar !== 'main') { putarP += dx * .012; return; } if (!document.pointerLockElement) putar(dx, dy, .0052);
});
const lepas = (e) => {
  if (e.pointerId === stikId) { if (e.type === 'pointerup' && kini() - stikAwal.t < 220 && Math.hypot(e.clientX - stikAwal.px, e.clientY - stikAwal.py) < 9) ketuk(e.clientX, e.clientY); stikId = null; stik = { x: 0, y: 0 }; lukisStik(); $('stik').style.translate = ''; }
  if (pandang?.id === e.pointerId) { if (layar === 'main' && e.type === 'pointerup' && e.pointerType !== 'mouse' && kini() - pandang.t < 280 && pandang.jarak < 14) ketuk(e.clientX, e.clientY); pandang = null; }
};
kv.addEventListener('pointerup', lepas); kv.addEventListener('pointercancel', lepas);
$('t-ambil').onpointerdown = (e) => { e.preventDefault(); ambil(); }; $('t-ambil').onclick = (e) => { if (e.detail === 0) ambil(); };
$('t-lempar').onpointerdown = (e) => { e.preventDefault(); lempar(); }; $('t-lempar').onclick = (e) => { if (e.detail === 0) lempar(); };
const setir = { kiri: 0, kanan: 0, rem: 0 }; for (const k in setir) { const b = $('s-' + k); b.onpointerdown = (e) => { e.preventDefault(); setir[k] = 1; try { b.setPointerCapture(e.pointerId); } catch { /* sentuhan selesai */ } }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { setir[k] = 0; }; }
$('t-pov').onclick = (e) => { gantiPov(); e.currentTarget.blur(); }; $('t-jongkok').onclick = jongkok; $('t-menu').onclick = bukaMenu;
function bukaMenu() { document.exitPointerLock?.(); tekan.clear(); $('peka').value = simpan.peka; $('bunyi').checked = simpan.bunyi; $('menu').showModal(); }
$('peka').oninput = () => { simpan.peka = +$('peka').value; catat(); }; $('bunyi').onchange = () => { simpan.bunyi = $('bunyi').checked; aturBunyi(simpan.bunyi); catat(); };
$('m-lanjut').onclick = () => $('menu').close(); $('m-keluar').onclick = keluar;

// ---------- Mengambil barang ----------
const kepalaY = () => (saya.jongkok ? .8 : 1.38);
const titikTengah = (b, v) => { const c = b.mesh.geometry.boundingSphere.center; return v.set(b.mesh.position.x, b.mesh.position.y + c.y, b.mesh.position.z); };
const terlihat = (b) => b.t.wadah === undefined || kantor.wadah[b.t.wadah].t > .5;
function terjangkau(p, tembus) {
  const d = Math.hypot(p.x - saya.x, p.z - saya.z); if (d > 1.8) return false; if (tembus) return true;
  // Cukup terlihat dari kepala atau dari dada
  return kantor.sinar(vC.set(saya.x, kepalaY(), saya.z), p, .02) > .985 || kantor.sinar(vC.set(saya.x, kepalaY() * .62, saya.z), p, .02) > .985;
}
function* calon() {
  const k = main.babak; if (!k || k.tahap === 'usai' || saya.duduk) return;
  if (k.jenis === 'pc') { if (k.tahap === 'jalan') yield { m: 'duduk', p: kantor.pc[k.pc[aku]].layar.clone(), tembus: true }; return; }
  if (k.jenis === 'rakit') yield { m: 'pasang', p: kantor.mejaRakit[aku].clone().add(vB.set(0, .2, 0)), tembus: true };
  for (const b of main.barang.values()) if (terlihat(b)) yield { b, p: titikTengah(b, new THREE.Vector3()), tembus: b.t.wadah !== undefined };
  for (const w of kantor.wadah) if (!w.buka) yield { w, p: w.pusat.clone().addScaledVector(w.arah, .06) };
}
function cariSasaran() {
  let hasil = null, nilai = Infinity; const arah = kamera.getWorldDirection(vA).clone(), hx = -Math.sin(saya.hadap), hz = -Math.cos(saya.hadap);
  for (const c of calon()) {
    if (Math.hypot(c.p.x - saya.x, c.p.z - saya.z) > 1.8) continue; let n;
    if (simpan.pov === 2) { n = Math.hypot(c.p.x - saya.x - hx * .55, c.p.z - saya.z - hz * .55) + (c.w ? .12 : 0); if (n > .95) continue; }
    else { vB.copy(c.p).sub(kamera.position); const j = vB.length(), sudut = vB.angleTo(arah); if (sudut > .15 + .12 / j) continue; n = sudut + (c.w ? .05 : 0) + j * .012; }
    if (n < nilai && terjangkau(c.p, c.tembus)) { nilai = n; hasil = c; }
  }
  return hasil;
}
function ketuk(x, y) {
  let hasil = null, jarak = 58, jauh = false;
  for (const c of calon()) {
    vB.copy(c.p).project(kamera); if (vB.z > 1) continue; const d = Math.hypot((vB.x + 1) / 2 * innerWidth - x, (1 - vB.y) / 2 * innerHeight - y) + (c.w ? 14 : 0); if (d >= jarak) continue;
    if (!terjangkau(c.p, c.tembus)) { if (kantor.sinar(kamera.position, c.p, .02) > .985) jauh = true; continue; } jarak = d; hasil = c;
  }
  if (hasil) ambil(hasil); else if (jauh) kabar('Terlalu jauh, mendekat dulu');
}
let tahanAmbil = 0;
function ambil(c = main.sasaran) {
  if (!sedangMain() || kini() < main.beku || kini() < tahanAmbil || main.akhir - kini() > main.lama * 1000) return; tahanAmbil = kini() + 180;
  tokoh[aku]?.raih(); tanganFp.u = 1; if (!c) return;
  saya.hadap = Math.atan2(saya.x - c.p.x, saya.z - c.p.z); tanganFp.ke.copy(c.p);
  if (c.m) { if (c.m === 'pasang' && !main.babak.tas[aku].length) kabar('Cari suku cadangnya dulu di ruangan'); else aksi(c.m); } else if (c.w) aksi('buka', c.w.id); else aksi('ambil', c.b.id);
}
const tanganFp = { u: 0, ke: new THREE.Vector3(), grup: new THREE.Group(), pemilik: null };
kamera.add(tanganFp.grup);

// ---------- Putaran utama ----------
let lalu = kini(), kirimLalu = 0, cariLalu = 0, putarP = 0, waktuP = 0;
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), s4 = new THREE.Vector3(1, 1, 1);
function maju(dt) {
  const t = kini(), sisa = (main.akhir - t) / 1000, siap = sisa <= main.lama, bk = main.babak; robot?.detak(dt);
  if (siap && bk.tahap !== 'usai' && !$('arahan').hidden) $('arahan').hidden = true;
  // Gerak
  let x = stik.x, y = stik.y; const T = (a, b) => (tekan.has(a) || tekan.has(b) ? 1 : 0);
  x += T('KeyD', 'ArrowRight') - T('KeyA', 'ArrowLeft'); y += T('KeyS', 'ArrowDown') - T('KeyW', 'ArrowUp'); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  const v = siap && !$('menu').open && !saya.duduk && !(bk.jenis === 'serang' && t < main.beku) ? (saya.jongkok ? 1.6 : 2.9) * (t < main.cepat ? 1.6 : 1) : 0, s = Math.sin(saya.yaw), c = Math.cos(saya.yaw), vx = (x * c + y * s) * v, vz = (-x * s + y * c) * v;
  const ax = saya.x, az = saya.z; saya.x += vx * dt; saya.z += vz * dt; if (!saya.duduk) kantor.tahan(saya); saya.laju += (Math.hypot(saya.x - ax, saya.z - az) / Math.max(dt, .001) - saya.laju) * Math.min(1, dt * 14);
  const tujuHadap = simpan.pov === 0 ? saya.yaw : l > .1 && v ? Math.atan2(-vx, -vz) : simpan.pov === 1 && kini() > tahanAmbil + 400 ? saya.yaw : saya.hadap; saya.hadap += Math.atan2(Math.sin(tujuHadap - saya.hadap), Math.cos(tujuHadap - saya.hadap)) * Math.min(1, dt * 14);
  // Lawan
  const h = Math.min(1, dt * 12); dia.x += (dia.tx - dia.x) * h; dia.z += (dia.tz - dia.z) * h; dia.yaw += Math.atan2(Math.sin(dia.tyaw - dia.yaw), Math.cos(dia.tyaw - dia.yaw)) * h;
  for (const [i, p, hd] of [[aku, saya, saya.hadap], [1 - aku, dia, dia.yaw]]) { const k = tokoh[i]; if (!k) continue; k.grup.position.set(p.x, 0, p.z); k.grup.rotation.y = hd + Math.PI; k.animasi(dt, { laju: p.laju, jongkok: p.jongkok }); }
  if (t - kirimLalu > 60) { kirimLalu = t; jar?.kirim({ t: 'p', x: +saya.x.toFixed(3), z: +saya.z.toFixed(3), y: +saya.hadap.toFixed(3), l: +saya.laju.toFixed(2), j: saya.jongkok ? 1 : 0 }); }
  // Kamera
  saya.mata = (saya.mata ?? 1.38) + (kepalaY() - (saya.mata ?? 1.38)) * Math.min(1, dt * 12); const pov = simpan.pov; kantor.lampu.visible = pov !== 2; let tampak = pov !== 0;
  const fov = pov === 2 ? 52 : pov === 1 ? 62 : innerWidth < innerHeight ? 78 : 70; if (kamera.fov !== fov) { kamera.fov = fov; kamera.updateProjectionMatrix(); }
  if (pov === 2) { const j = innerWidth < innerHeight ? 1.35 : 1; kamera.position.set(saya.x + s * 2.5 * j, 5 * j, saya.z + c * 2.5 * j); kamera.lookAt(saya.x - s * .35, .4, saya.z - c * .35); } else {
    kamera.rotation.set(saya.pitch, saya.yaw, 0); kamera.position.set(saya.x, saya.mata + (pov ? 0 : Math.sin(t * .011) * Math.min(1, saya.laju / 3) * .012), saya.z);
    if (pov === 1) {
      const a = kamera.position.clone(); a.y += .12; const d = kamera.getWorldDirection(vA), b = vB.copy(a).addScaledVector(d, -1.9); b.x += c * .36; b.z -= s * .36;
      let u = kantor.sinar(a, b, -.08); for (const [p, q, lo, hi] of [[a.x, b.x, -PANJANG / 2 + .12, PANJANG / 2 - .12], [a.y, b.y, .15, 2.85], [a.z, b.z, -LEBAR / 2 + .12, LEBAR / 2 - .12]]) if (q < lo) u = Math.min(u, (lo - p) / (q - p)); else if (q > hi) u = Math.min(u, (hi - p) / (q - p));
      u = jepit(u, .02, 1); saya.zoom = u < (saya.zoom ?? 1) ? u : (saya.zoom ?? 1) + (u - (saya.zoom ?? 1)) * Math.min(1, dt * 5); kamera.position.lerpVectors(a, b, saya.zoom); tampak = saya.zoom > .32;
    }
  }
  saya.uD = jepit((saya.uD || 0) + (saya.duduk ? dt * 2.2 : -1), 0, 1);
  if (saya.duduk) { const e = saya.uD * saya.uD * (3 - 2 * saya.uD), k = saya.duduk; vA.set(k.layar.x + Math.sin(k.yaw) * .62, k.layar.y + .02, k.layar.z + Math.cos(k.yaw) * .62); kamera.position.lerp(vA, e); q4.setFromEuler(e4.set(0, k.yaw, 0)); kamera.quaternion.slerp(q4, e); tampak = false; }
  if (t < main.goncang) { const g = (main.goncang - t) / 450 * .05; kamera.position.x += Math.sin(t * .09) * g; kamera.position.y += Math.cos(t * .11) * g; }
  if (tokoh[aku]) tokoh[aku].grup.visible = tampak; kamera.updateMatrixWorld();
  // Tangan saat memakai sudut pandang mata
  if (tanganFp.pemilik !== tokoh[aku]) { tanganFp.pemilik = tokoh[aku]; tanganFp.grup.clear(); const m = tokoh[aku].tangan.children[0].clone(); m.castShadow = false; m.rotation.x = Math.PI / 2 + .15; m.scale.setScalar(.9); tanganFp.grup.add(m); }
  tanganFp.grup.visible = pov === 0 && !saya.duduk; tanganFp.u = Math.max(0, tanganFp.u - dt * 3.2); { const u = Math.sin(tanganFp.u * Math.PI), g = Math.sin(t * .0055) * Math.min(1, saya.laju / 3) * .015; vC.copy(tanganFp.ke); kamera.worldToLocal(vC); vC.z += .32; const jl = vC.length(); if (jl > .75) vC.multiplyScalar(.75 / jl); if (!main.sasaran && jl > 2.5) vC.set(.1, -.1, -.6); tanganFp.grup.position.set(.27, -.27 + g, -.2).lerp(vC, u * .9); tanganFp.grup.rotation.y = .22 * (1 - u); }
  // Barang
  kantor.animasi(dt);
  const sorot = t < main.sorot;
  for (const b of main.barang.values()) {
    b.mesh.visible = b.t.wadah === undefined || kantor.wadah[b.t.wadah].t > .12; const dasar = b.t.wadah !== undefined ? .85 : 1;
    if (b.umur < 1) { b.umur = Math.min(1, b.umur + dt * 4); b.mesh.scale.setScalar(dasar * Math.max(.01, b.umur)); }
    if (BONUS[b.tipe]) { b.mesh.rotation.y += dt * 2.5; b.mesh.position.y = b.t.y + .06 + Math.sin(t * .004) * .03; b.mesh.scale.setScalar(1.35 * b.umur); }
    if (b.goyang > 0) { b.goyang = Math.max(0, b.goyang - dt * 2.4); b.mesh.position.x = b.t.x + Math.sin(b.goyang * 38) * .02 * b.goyang; }
    const mau = sorot && cocok(main.perintah, b, kantor.titik);
    if (mau && !b.sorot) { b.sorot = new THREE.Mesh(b.mesh.geometry, bahanSorot); b.sorot.position.copy(b.mesh.position); b.sorot.rotation.copy(b.mesh.rotation); b.sorot.renderOrder = 5; dunia.add(b.sorot); } else if (!mau) lepasSorot(b);
    if (b.sorot) b.sorot.scale.setScalar(1.5 + Math.sin(t * .009) * .25);
  }
  for (let i = terbang.length; i--;) {
    const f = terbang[i]; f.u += dt / .42; const u = Math.min(1, f.u), e = u * u * (3 - 2 * u);
    if (f.siapa === aku && pov === 0) kamera.localToWorld(vA.set(-.28, -.42, -.6)); else if (tokoh[f.siapa]) tokoh[f.siapa].keranjang.getWorldPosition(vA); else vA.copy(f.dari);
    f.m.position.lerpVectors(f.dari, vA, e); f.m.position.y += Math.sin(u * Math.PI) * .22; f.m.rotation.y += dt * 9; f.m.scale.setScalar(1 - e * .55);
    if (u >= 1) { dunia.remove(f.m); if (!f.bonus) tokoh[f.siapa]?.isiKeranjang(f.warna); terbang.splice(i, 1); }
  }
  for (let i = peluru.length; i--;) {
    const p = peluru[i]; p.umur += dt; if (p.umur > 3.5) { dunia.remove(p.m); peluru.splice(i, 1); continue; } if (p.diam) { p.m.scale.setScalar(jepit((3.5 - p.umur) * 2, .01, 1)); continue; }
    vA.copy(p.m.position); p.vy -= 5 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.m.rotation.x += dt * 12; p.m.rotation.y += dt * 7; const q = p.m.position;
    if (q.y <= .02) { q.y = .02; p.diam = true; p.m.rotation.x = 0; } else if (!p.jatuh && (Math.abs(q.x) > PANJANG / 2 || Math.abs(q.z) > LEBAR / 2 || kantor.sinar(vA, q) < 1)) { q.copy(vA); p.vx *= -.12; p.vz *= -.12; p.vy = Math.min(p.vy, 0); p.jatuh = true; }
  }
  tanda.forEach((k, i) => { if (!k.g.visible) return; k.p.position.y = (bk.jenis === 'pc' ? .55 : .95) + Math.sin(t * .005 + i) * .06; k.p.rotation.y = t * .002; k.p.scale.setScalar(i === aku ? 1.25 : .7); k.p.material.opacity = i === aku ? 1 : .55; });
  if (bk.jenis === 'rakit') rakitan.forEach((g, i) => { g.rotation.y += dt * (bk.pasang[i].length === g.children.length ? 3 : .35); });
  // Sasaran
  if (t - cariLalu > 50) { cariLalu = t; main.sasaran = siap ? cariSasaran() : null; }
  const sa = main.sasaran, tb = $('t-ambil'), beku = t < main.beku, teks = beku ? 'Tunggu' : sa ? (sa.m ? (sa.m === 'duduk' ? 'Duduk di PC' : 'Pasang di meja') : sa.w ? `Buka ${sa.w.jenis}` : `Ambil ${namaBarang(sa.b)}`) : 'Ambil';
  if (tb.firstElementChild.textContent !== teks) tb.firstElementChild.textContent = teks; tb.classList.toggle('ada', !!sa && !beku); $('bidik').classList.toggle('kena', !!sa);
  garis.visible = !!sa && !sa.m; if (garis.visible) { const m = sa.b ? sa.b.mesh : sa.w.mesh; garis.geometry = m.geometry; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const p = m.geometry.boundingSphere, k = 1 + (sa.b ? .018 : .012) / p.radius * (sa.b ? 1 : 1.4); m.updateMatrix(); garis.matrix.copy(m.matrix).multiply(m4.makeScale(k, k, k).setPosition(p.center.x * (1 - k), p.center.y * (1 - k), p.center.z * (1 - k))); garis.matrixWorldNeedsUpdate = true; }
  // Waktu
  const tampil = Math.ceil(jepit(sisa, 0, main.lama)); $('waktu').textContent = `${Math.floor(tampil / 60)}:${String(tampil % 60).padStart(2, '0')}`; $('waktu').classList.toggle('genting', siap && tampil <= 30);
  const hitung = Math.ceil(sisa - main.lama); if (hitung !== main.hitungLalu) { main.hitungLalu = hitung; if (hitung >= 0 && hitung <= 3) { besar(hitung ? hitung : 'Mulai'); if (hitung) bunyi.detik(); else bunyi.mulai(); } }
  if (tampil !== main.detikLalu) { main.detikLalu = tampil; if (siap && tampil <= 10 && tampil > 0) bunyi.detik(); if (siap && tampil === 30 && main.lama > 40) besar('30 detik'); }
  $('memo-waktu').firstElementChild.style.transform = `scaleX(${main.perintah ? jepit((main.perintah.batas - t) / 1000 / main.perintah.penuh, 0, 1) : jepit(sisa / (main.lama || 1), 0, 1)})`; pcLayar.gambar();
  const eb = t < main.cepat ? `Lari cepat ${Math.ceil((main.cepat - t) / 1000)}` : sorot ? `Petunjuk ${Math.ceil((main.sorot - t) / 1000)}` : ''; if ($('efek-bonus').textContent !== eb) $('efek-bonus').textContent = eb;
}
let progresLalu = 0;
function menyetir(dt) {
  const t = kini(), T = (...a) => (a.some((x) => tekan.has(x)) ? 1 : 0), rem = T('KeyS', 'ArrowDown', 'Space') || setir.rem, gas = sentuh ? 1 - rem : T('KeyW', 'ArrowUp'); balap.langkah(dt, { gas: rem ? 0 : gas, rem, belok: T('KeyA', 'ArrowLeft') + setir.kiri - T('KeyD', 'ArrowRight') - setir.kanan }); balap.gambar(gambar);
  if (t - kirimLalu > 50) { kirimLalu = t; jar?.kirim(balap.kirim()); } if (t - progresLalu > 100) { progresLalu = t; aksi('langkah', { p: balap.kirim().p }); if (latihan && balap) wasit?.langkah(1, { p: balap.mobil[1].maju / 480 }); } if (!balap) return;
  const h = Math.ceil((balap.mulai - t) / 1000); if (h !== balap.hitung) { balap.hitung = h; if (h >= 0 && h <= 3) { besar(h || 'Jalan'); if (h) bunyi.detik(); else bunyi.mulai(); } }
  const i = balap.info(); $('b-putaran').textContent = `${i.putaran}/3`; $('b-posisi').textContent = i.posisi; $('b-laju').textContent = i.laju; $('b-pesan').textContent = i.salah ? 'Putar balik, arahnya salah' : '';
}
function besar(t) { const b = $('besar'); b.textContent = t; b.classList.remove('muncul'); void b.offsetWidth; b.classList.add('muncul'); }
function pajang(dt) {
  waktuP += dt; const berdua = tokohP.length > 1, tegak = innerWidth < innerHeight; if (!pandang) putarP *= .985;
  kamP.position.set(0, 1.15, (berdua ? 4.6 : 3.7) * (tegak ? 2 : innerWidth / innerHeight < 1.5 ? 1.25 : 1)); kamP.lookAt(0, .74, 0);
  for (const { k, no } of tokohP) { const men = layar === 'hasil' && hasilAkhir && hasilAkhir[no] > hasilAkhir[1 - no], kal = layar === 'hasil' && hasilAkhir && hasilAkhir[no] < hasilAkhir[1 - no]; k.grup.rotation.y = putarP + Math.sin(waktuP * .6) * .25 - k.grup.position.x * .3; k.animasi(dt, { menang: men, sedih: kal }); }
  if (kertasRia.visible) { for (let i = 0; i < 110; i++) { const f = (waktuP * (.16 + (i % 5) * .02) + i * .137) % 1; vA.set(Math.sin(i * 12.9) * 1.9, 2.7 - f * 2.9, Math.cos(i * 7.3) * 1.1); m4.compose(vA, q4.setFromEuler(e4.set(waktuP * 3 + i, i, waktuP * 2 + i)), s4); kertasRia.setMatrixAt(i, m4); } kertasRia.instanceMatrix.needsUpdate = true; }
}
function putaran() {
  requestAnimationFrame(putaran); const t = kini(), dt = Math.min(.05, (t - lalu) / 1000); lalu = t;
  if (layar === 'main' && balap) menyetir(dt); else if (layar === 'main') { maju(dt); gambar.render(dunia, kamera); } else { pajang(dt); gambar.render(panggung, kamP); }
}
ke('beranda'); putaran();
// Dipakai untuk pengujian
window.__kk = { aksi, lempar, pcLayar, terima, get balap() { return balap; }, get robot() { return robot; }, main, saya, dia, simpan, kantor, gambar, ambil, aturPov, cocok: (b) => cocok(main.perintah, b, kantor.titik), get wasit() { return wasit; }, get layar() { return layar; }, get jar() { return jar; } };
