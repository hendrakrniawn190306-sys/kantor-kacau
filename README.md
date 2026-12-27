# Kantor Kacau

Game 3D untuk dua perangkat di kantor berantakan seluas 100 m² (12,5 x 8 meter). Satu ronde terdiri dari beberapa babak. Yang angkanya paling banyak menang, lalu memilih satu hadiah untuk karakternya.

## Permainan

| Permainan | Isi | Angka |
|---|---|---|
| Cari barang | Kumpulkan barang sesuai perintah | 1 setiap barang |
| Perang lempar | Ambil barang yang disebut, lalu lempar ke lawan | 1 setiap kena |
| Merakit | Cari suku cadang motor, komputer, kipas angin, genset, atau robot, lalu pasang di meja rakit | 1 setiap bagian, 3 untuk yang lebih dulu selesai |
| Game di PC | Titik dan kotak, rebut wilayah, tic tac toe, susun kata, sudoku, teka-teki logika, balap mobil | 3 untuk pemenang, 1 bila seri |

Mode **Campuran** memainkan semuanya bergantian. Yang lebih dulu duduk di PC mendapat tambahan 1. **Latihan sendiri** mempertemukan pemain dengan robot.

## Cara main

1. Perangkat pertama menekan **Buat ruangan**, lalu membagikan tautan atau kode QR.
2. Perangkat kedua membuka tautan itu dan menekan **Masuk ke ruangan**.
3. Perangkat pertama menekan **Mulai main**.

Perangkat kedua yang pertama kali masuk menjadi pasangan tetap. Perangkat lain ditolak sampai pemilik menekan **Ganti perangkat pasangan**.

| Aksi | Laptop | HP |
|---|---|---|
| Jalan | W A S D | Tongkat kiri |
| Melihat | Tetikus | Geser layar |
| Ambil atau buka laci | Klik, E, atau spasi | Tombol Ambil atau ketuk barangnya |
| Lempar | F atau klik kanan | Tombol Lempar |
| Sudut pandang | V | Tombol mata |
| Jongkok | C | Tombol Jongkok |

## Menerbitkan perubahan

Halaman online memakai branch `gh-pages`. Setelah commit di `main`: `git push origin main main:gh-pages`.

## Teknis

Dua perangkat tidak perlu memakai jaringan yang sama. Bila sambungan langsung tidak terbuka (sering terjadi pada data seluler), permainan otomatis memakai jalur cadangan di `js/awan.js` lewat server MQTT publik, dengan isi pesan terenkripsi memakai kunci dari kode ruangan.

Situs statis tanpa proses build. Three.js untuk 3D, PeerJS untuk koneksi WebRTC langsung antar perangkat, dan qrcode-generator untuk kode QR. Semuanya ada di folder `vendor`. Penampilan dan hadiah disimpan di peramban masing-masing.

Untuk mencoba di komputer: `python -m http.server`, lalu buka `http://localhost:8000`.
