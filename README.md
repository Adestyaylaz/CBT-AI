# CBT-AI - Kelompok 7

## Deskripsi
Aplikasi ujian (CBT) berbasis terminal dengan Python: bank soal dosen, verifikasi pembayaran, ujian dengan token, dan penilaian PG &amp; esai.

## Fitur Utama

- Pengelolaan bank soal oleh dosen (tambah, lihat, ubah, hapus soal)
- F1: setiap dosen login dan menyusun soal PG/esai miliknya sendiri, serta membuat token ujian
- F2: penilaian otomatis PG dan koreksi esai oleh dosen, nilai akhir dan predikat
- F3: mahasiswa baru bisa ujian setelah pembayaran (simulasi) diverifikasi admin

## Persyaratan Sistem

- Python 3.10 atau lebih baru (tanpa pustaka tambahan)

## Cara Menjalankan

Pastikan `akun_dosen.csv` satu folder dengan `cbt_ai.py`, lalu jalankan:

```bash
python cbt_ai.py
```

## Akun Uji (fiktif)

- Dosen: `DSN-01` / `1234`
- Dosen: `DSN-02` / `5678`
- Admin: PIN `admin123`
- Mahasiswa: NIM 10 digit yang didaftarkan admin

## Alur Mencoba Aplikasi

1. **Dosen** (menu utama `2`): tambah soal (`1`), buat token (`5`), lalu simpan dan keluar (`9`).
2. **Admin** (menu utama `3`): daftarkan peserta (`1`), lalu kembali (`4`).
3. **Mahasiswa** (menu utama `1`): konfirmasi pembayaran (`1`), lalu kembali (`4`).
4. **Admin:** verifikasi pembayaran (`3`), pilih `LUNAS`.
5. **Mahasiswa:** mulai ujian (`2`), masukkan NIM dan token.
6. **Dosen:** koreksi jawaban esai (`7`).
7. **Mahasiswa:** lihat nilai (`3`).

## Aturan

- Login dosen dan token ujian maksimal 3 kali percobaan.
- Token terdiri dari 6-10 huruf atau angka dan harus unik.
- Hanya status `LUNAS` yang boleh mengikuti ujian.
- Satu NIM hanya bisa mengerjakan satu kali untuk satu token.
- Nilai akhir = (poin PG + poin esai) / total bobot × 100.

| Nilai | Predikat |
| --- | --- |
| 85 ke atas | Sangat Baik |
| 70 sampai di bawah 85 | Baik |
| 60 sampai di bawah 70 | Cukup |
| Di bawah 60 | Perlu Perbaikan |

## Struktur Berkas

```text
cbt_ai.py          program utama
akun_dosen.csv     akun dosen
bank_soal.csv      soal PG dan esai
ujian.csv          token dan status ujian
pembayaran.csv     data pembayaran
jawaban_esai.csv   jawaban dan skor esai
rekap_nilai.csv    rekap nilai
README.md          panduan
```

## Anggota Kelompok

- Adestia Aila Azoraeni (NIM 6726600034) - F1: akun dosen, bank soal, token ujian; F2: koreksi esai dan statistik
- Riska Cahyanti (NIM 6726600022) - F3: pembayaran dan sesi ujian; F2: penilaian PG, rekap, dan lihat nilai
