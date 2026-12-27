// Jalur cadangan bila dua perangkat tidak bisa tersambung langsung (misalnya memakai data seluler).
// Pesan lewat broker MQTT publik dan dienkripsi dengan kunci dari kode ruangan.
const BROKER = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const RINGAN = new Set(['p', 'm', 'ping']); // boleh hilang, karena segera disusul yang baru
const teks = new TextEncoder(), baca = new TextDecoder();
const acak = () => [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, '0')).join('');
const str = (s) => { const b = teks.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function paket(jenis, isi) {
  const p = [jenis]; let n = isi.length;
  do { let b = n & 127; n >>= 7; if (n) b |= 128; p.push(b); } while (n);
  const u = new Uint8Array(p.length + isi.length); u.set(p); u.set(isi, p.length); return u;
}

// Klien MQTT 3.1.1 kecil: satu langganan, QoS 0, menyambung lagi sendiri
class Broker {
  constructor(url, topik, pesan, siap) { Object.assign(this, { url, topik, pesan, siap }); this.sambung(); }
  sambung() {
    let sisa = new Uint8Array(0), w;
    const ulang = () => { this.hidup = false; clearInterval(this.jaga); if (!this.mati && this.ws === w) { this.ws = null; setTimeout(() => !this.mati && this.sambung(), 3000); } };
    try { w = this.ws = new WebSocket(this.url, 'mqtt'); } catch { w = this.ws = null; return ulang(); }
    w.binaryType = 'arraybuffer';
    w.onopen = () => w.send(paket(0x10, [...str('MQTT'), 4, 2, 0, 40, ...str(`kk${acak()}`)]));
    w.onclose = ulang;
    w.onmessage = (e) => {
      const b = new Uint8Array(sisa.length + e.data.byteLength); b.set(sisa); b.set(new Uint8Array(e.data), sisa.length); let i = 0;
      for (;;) {
        let j = i + 1, n = 0, g = 0, c = 128;
        while (c & 128 && j < b.length && g < 28) { c = b[j++]; n |= (c & 127) << g; g += 7; }
        if (c & 128 || j + n > b.length) break;
        const jenis = b[i] >> 4, isi = b.slice(j, j + n); i = j + n;
        if (jenis === 2) { if (isi[1]) { w.close(); return; } w.send(paket(0x82, [0, 1, ...str(this.topik), 0])); this.jaga = setInterval(() => w.readyState === 1 && w.send(paket(0xc0, [])), 20000); }
        else if (jenis === 9) { this.hidup = true; this.siap(); }
        else if (jenis === 3) this.pesan(isi.slice(2 + (isi[0] << 8 | isi[1])));
      }
      sisa = b.slice(i);
    };
  }
  get padat() { return !this.hidup || this.ws.bufferedAmount > 20000; }
  terbit(topik, isi) { if (!this.hidup || this.ws.readyState !== 1) return; const t = str(topik), u = new Uint8Array(t.length + isi.length); u.set(t); u.set(isi, t.length); this.ws.send(paket(0x30, u)); }
  tutup() { this.mati = true; clearInterval(this.jaga); this.ws?.close(); }
}

// Satu sambungan. Bentuknya sama dengan DataConnection milik PeerJS: open, send, close, on.
// Pesan penting diberi nomor, disampaikan berurutan, dan dikirim ulang sampai diterima.
class Sambungan {
  constructor(id, kirim, padat, lepas) {
    Object.assign(this, { id, kirim, padat, lepas, open: true, no: 0, terima: 0, antre: new Map(), tunggu: new Map(), lalu: {}, dengar: { data: [], close: [] } });
    this.jaga = setInterval(() => { const t = performance.now(); for (const [n, x] of this.antre) if (t - x.t > 1200) { x.t = t; this.kirim({ s: id, n, a: this.terima, d: x.d }); } }, 400);
  }
  on(nama, f) { this.dengar[nama]?.push(f); }
  send(d) {
    if (!this.open) return;
    if (RINGAN.has(d.t)) {
      const t = performance.now(); if (d.t !== 'ping' && (t - (this.lalu[d.t] || 0) < 80 || this.padat())) return;
      this.lalu[d.t] = t; this.kirim({ s: this.id, a: this.terima, d }); return;
    }
    const n = ++this.no; d = JSON.parse(JSON.stringify(d)); this.antre.set(n, { t: performance.now(), d }); this.kirim({ s: this.id, n, a: this.terima, d });
  }
  masuk(p) {
    if (!this.open) return;
    if (p.x) return this.akhiri();
    for (const n of this.antre.keys()) if (n <= p.a) this.antre.delete(n);
    if (!p.n) { if (p.d) this.kabar('data', p.d); return; }
    if (p.n > this.terima) this.tunggu.set(p.n, p.d);
    while (this.tunggu.has(this.terima + 1)) { const d = this.tunggu.get(++this.terima); this.tunggu.delete(this.terima); this.kabar('data', d); }
    this.balas ||= setTimeout(() => { this.balas = 0; if (this.open) this.kirim({ s: this.id, a: this.terima }); }, 120);
  }
  kabar(nama, d) { for (const f of this.dengar[nama]) f(d); }
  close() { if (!this.open) return; this.kirim({ s: this.id, x: 1 }); this.akhiri(); }
  akhiri() { this.open = false; clearInterval(this.jaga); clearTimeout(this.balas); this.lepas(); this.kabar('close'); }
}

export class Awan {
  // on: siap(), sambungan(k), boleh() apakah tuan boleh menjawab
  constructor(kode, tuan, on) { Object.assign(this, { tuan, on, daftar: new Map(), usang: new Set(), broker: [] }); this.mulai(kode).catch(() => {}); }
  async mulai(kode) {
    const bahan = await crypto.subtle.importKey('raw', teks.encode(kode), 'PBKDF2', false, ['deriveBits']);
    const bit = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: teks.encode('kantor-kacau'), iterations: 200000 }, bahan, 512));
    this.kunci = await crypto.subtle.importKey('raw', bit.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
    const akar = `kantor-kacau/${[...bit.slice(32, 48)].map((x) => x.toString(16).padStart(2, '0')).join('')}/`;
    if (this.mati) return;
    this.ke = akar + (this.tuan ? 'g' : 'h');
    for (const url of BROKER) {
      let urut = Promise.resolve(); // dekripsi tidak serentak, jadi urutannya dijaga
      const b = new Broker(url, akar + (this.tuan ? 'h' : 'g'), (isi) => { urut = urut.then(() => this.buka(b, isi)).catch(() => {}); }, () => { if (!this.mati) this.on.siap(); });
      b.urut = Promise.resolve(); this.broker.push(b);
    }
  }
  kirim(b, d) {
    b.urut = b.urut.then(async () => {
      const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.kunci, teks.encode(JSON.stringify(d))));
      const u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); b.terbit(this.ke, u);
    }).catch(() => {});
  }
  async buka(b, isi) {
    const p = JSON.parse(baca.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: isi.slice(0, 12) }, this.kunci, isi.slice(12))));
    if (this.mati) return;
    if (p.cari) { if (this.tuan && this.on.boleh()) this.kirim(b, { ada: p.cari }); return; }
    if (p.ada) { if (!this.tuan && p.ada === this.sesi) { this.sesi = ''; this.on.sambungan(this.buat(b, p.ada)); } return; }
    let k = this.daftar.get(p.s);
    if (!k && this.tuan && !p.x) {
      if (p.n !== 1 || this.usang.has(p.s)) return this.kirim(b, { s: p.s, x: 1 });
      k = this.buat(b, p.s); this.on.sambungan(k);
    }
    k?.masuk(p);
  }
  buat(b, id) { const k = new Sambungan(id, (d) => this.kirim(b, d), () => b.padat, () => { this.daftar.delete(id); this.usang.add(id); }); this.daftar.set(id, k); return k; }
  cari() { this.sesi ||= acak(); for (const b of this.broker) if (b.hidup) this.kirim(b, { cari: this.sesi }); }
  tutup() {
    for (const k of [...this.daftar.values()]) k.close();
    this.mati = true; setTimeout(() => { for (const b of this.broker) b.tutup(); }, 300);
  }
}
