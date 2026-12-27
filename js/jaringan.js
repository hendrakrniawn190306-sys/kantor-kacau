// Koneksi langsung dua perangkat lewat WebRTC. PeerJS hanya dipakai untuk saling menemukan.
// Bila jalur langsung tidak terbuka dalam beberapa detik, dipakai jalur cadangan di awan.js.
import { Awan } from './awan.js';
const ICE = { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] } };
const AWALAN = 'cari-barang-kantor-';
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const kodeBaru = (n = 8) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => HURUF[x % HURUF.length]).join('');
export const rapikanKode = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);

export class Jaringan {
  // peristiwa: status(teks, baik), masuk(), pesan(data), putus()
  constructor(peristiwa) { this.on = peristiwa; this.kon = null; this.mati = false; }
  buat(kode, periksa) {
    this.tuan = true;
    const layani = (k) => {
      let sah = false;
      const tolak = (alasan) => { k.send({ t: 'tolak', alasan }); setTimeout(() => k.close(), 600); };
      k.on('data', (d) => {
        if (!d || typeof d !== 'object') return;
        if (!sah) {
          if (d.t !== 'halo') return;
          const alasan = periksa(d, this.kon && this.kon.open && this.kon.tanda !== d.tanda);
          if (alasan) return tolak(alasan);
          const lama = this.kon; sah = true; k.tanda = d.tanda; this.pasang(k); if (lama && lama !== k) lama.close();
          this.on.masuk(d); return;
        }
        if (this.kon === k) { this.terakhir = performance.now(); this.on.pesan(d); }
      });
    };
    this.awan ||= new Awan(kode, true, { siap: () => { if (!this.ganda) this.on.status('siap'); }, sambungan: layani, boleh: () => !this.ganda });
    const p = this.peer = new window.Peer(AWALAN + kode, ICE);
    p.on('open', () => { this.ganda = false; this.on.status('siap'); });
    p.on('connection', layani);
    this.galat(() => this.buat(kode, periksa));
  }
  gabung(kode, halo) {
    this.tuan = false;
    const mulai = (k) => {
      if (this.mati || this.kon?.open) return k.close();
      k.on('data', (d) => { if (this.kon === k && d && typeof d === 'object') { this.terakhir = performance.now(); this.on.pesan(d); } });
      this.pasang(k); k.send({ t: 'halo', ...halo() });
    };
    if (!this.awan) {
      this.awan = new Awan(kode, false, { siap() {}, sambungan: mulai });
      const awal = performance.now(); this.cari = setInterval(() => { if (!this.kon?.open && performance.now() - awal > 3500) this.awan.cari(); }, 1500);
    }
    const p = this.peer = new window.Peer(ICE);
    p.on('open', () => {
      this.on.status('menghubungi');
      const k = p.connect(AWALAN + kode, { reliable: true, serialization: 'json' });
      k.on('open', () => mulai(k));
      this.tenggat = setTimeout(() => { if (!k.open && !this.kon?.open) this.ulang(); }, 12000);
    });
    this.galat(() => this.gabung(kode, halo));
  }
  galat(ulangi) {
    this._ulangi = ulangi;
    this.peer.on('disconnected', () => { if (!this.mati && this.peer && !this.peer.destroyed) setTimeout(() => { if (!this.mati && this.peer?.disconnected && !this.peer.destroyed) this.peer.reconnect(); }, 1500); });
    this.peer.on('error', (e) => {
      if (e.type === 'unavailable-id') this.ganda = true;
      if (this.kon?.open) return;
      if (e.type === 'peer-unavailable') this.on.status('belum-ada');
      else if (e.type === 'unavailable-id') this.on.status('dipakai');
      else this.on.status('gagal');
      this.ulang(e.type === 'unavailable-id' ? 5000 : 3500);
    });
  }
  ulang(jeda = 1500) {
    if (this.mati || this._jeda) return;
    clearTimeout(this.tenggat);
    this._jeda = setTimeout(() => { this._jeda = 0; if (this.mati || this.kon?.open) return; this.peer?.destroy(); this._ulangi(); }, jeda);
  }
  pasang(k) {
    this.kon = k; this.terakhir = performance.now(); clearTimeout(this.tenggat); clearInterval(this.jaga);
    const putus = () => { if (this.kon !== k) return; this.kon = null; clearInterval(this.jaga); this.on.putus(); if (!this.tuan) this.ulang(); };
    k.on('close', putus);
    this.jaga = setInterval(() => { this.kirim({ t: 'ping' }); if (performance.now() - this.terakhir > 9000) { k.close(); putus(); } }, 1500);
  }
  kirim(d) { if (this.kon?.open) this.kon.send(d); }
  tutup() { this.mati = true; clearInterval(this.cari); this.awan?.tutup(); clearInterval(this.jaga); clearTimeout(this.tenggat); clearTimeout(this._jeda); this.peer?.destroy(); this.kon = null; }
}
