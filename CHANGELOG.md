# Changelog

Semua perubahan penting aplikasi Saku Keluarga. Versi aktif ada di
`packages/shared/src/version.ts` dan tampil di sidebar serta halaman Pengaturan.

## 0.16.0 — 2026-12-02

- Kolom tanggal mulai dan akhir selalu terlihat pada filter Laporan dan Transaksi.
- Mengisi tanggal otomatis memilih rentang khusus; ekspor CSV mengikuti periode
  yang sudah diterapkan.

## 0.15.0 — 2026-12-02

- Filter tanggal mulai dan akhir di Transaksi dan Laporan, termasuk saat ekspor.
- CSV menampilkan saldo awal dan akhir, sumber pemasukan, pengeluaran per kategori,
  dan ringkasan transfer sebelum detail transaksi.
- Saldo periode mencakup saldo awal dompet dan mutasi sebelum periode.

## 0.2.0 — 2026-11-25

- Catatan token listrik otomatis masuk sebagai pengeluaran penginput.
- Fungsi baru pencatatan galon air dan gas LPG (web dan WhatsApp), otomatis
  masuk pengeluaran penginput.
- Analisa pemakaian listrik, galon air, dan gas LPG: rata-rata per hari, jarak
  pembelian, biaya per hari, dan rekap bulanan.
- Halaman baru **Gas & Galon** dan perintah WhatsApp `/galon` serta `/gas`.
- Versi aplikasi ditampilkan di sidebar dan halaman Pengaturan.

## 0.1.0 — 2026-10-22

- Rilis pertama: pencatatan pemasukan/pengeluaran lewat WhatsApp dan dashboard
  web, dompet, kategori, laporan, transfer, token listrik, log, dan backup.
