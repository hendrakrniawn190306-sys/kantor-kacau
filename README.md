# Kantor Kacau

Game 3D untuk dua perangkat. Kedua pemain rebutan mencari barang sesuai perintah di kantor berantakan seluas 100 m² (12,5 x 8 meter). Yang paling banyak mengumpulkan menang, lalu memilih satu hadiah untuk mempercantik karakternya.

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
| Sudut pandang | V | Tombol mata |
| Jongkok | C | Tombol Jongkok |

## Teknis

Situs statis tanpa proses build. Three.js untuk 3D, PeerJS untuk koneksi WebRTC langsung antar perangkat, dan qrcode-generator untuk kode QR. Semuanya ada di folder `vendor`. Penampilan dan hadiah disimpan di peramban masing-masing.

Untuk mencoba di komputer: `python -m http.server`, lalu buka `http://localhost:8000`.
