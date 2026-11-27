# SIPENA 360° - Sistem Penilaian Anggota DKM Paramadina

Aplikasi Web Fullstack Penilaian Kinerja & Evaluasi 360 Derajat Pengurus **Dewan Kemakmuran Masjid (DKM) Universitas Paramadina** (Kabinet Naeema).

Desain UI/UX dibangun menyerupai tampilan resmi [DKM Paramadina - Divisi Organisasi](https://dkm.paramadina.ac.id/divisi-organisasi), lengkap dengan **56 data pengurus asli**, foto profil resmi, struktur divisi, palet warna khas DKM Paramadina, serta **backend terintegrasi langsung dengan database MySQL (XAMPP)** dan dukungan deployment **Firebase Hosting**.

🌐 **Live Demo (Firebase Hosting)**: [https://penilaian-dkm-paramadina.web.app](https://penilaian-dkm-paramadina.web.app)

---

## 🗄️ Arsitektur Database MySQL

Database yang digunakan: **`dkm_penilaian`** (Host: `localhost:3306`, User: `root`, Password: `(kosong)`)

Tabel-tabel dalam database:
1. **`divisions`**: Daftar 11 divisi resmi DKM Paramadina.
2. **`members`**: Daftar 56 pengurus DKM lengkap dengan peran, divisi, URL foto, Instagram, dan status kepemimpinan.
3. **`criteria`**: 5 pilar rubrik penilaian standar DKM beserta bobot persentase.
4. **`evaluation_periods`**: Manajemen periode penilaian (misal: *Tengah Periode 2026/2027*).
5. **`evaluations`**: Catatan riwayat penilaian 360° (*LEADER*, *PEER*, *SELF*) lengkap dengan skor pilar, skor terbobot, serta masukan kualitatif (*strengths* & *improvements*).

File dump database siap pakai:
📄 **[`dkm_penilaian.sql`](file:///C:/Users/user/.gemini/antigravity/scratch/dkm-penilaian-anggota/dkm_penilaian.sql)** (Bisa diimpor langsung via phpMyAdmin di `http://localhost/phpmyadmin`).

---

## 🌟 Fitur Utama

1. **Direktori 56 Pengurus & Filter Divisi**:
   - Filter 11 divisi resmi (BPO, BPH Inti, Sekretaris, Bendahara, IDD, HRD, Humas/PR, Digital Technology, Sosmed, Creative, Koordinator Cikarang).
   - Pencarian real-time (berdasarkan nama pengurus, divisi, atau jabatan).
   - Filter status: *Semua*, *Sudah Dinilai*, atau *Belum Dinilai*.
   - Pengurutan skor tertinggi, skor terendah, atau alfabet nama.

2. **Sistem Penilaian 360 Derajat & Peer-Review**:
   - 👑 **Pimpinan / Kadiv (Leader Review)**: Bobot **50%**
   - 🤝 **Rekan Sejawat (Peer Review)**: Bobot **35%**
   - 👤 **Evaluasi Mandiri (Self-Assessment)**: Bobot **15%**

3. **Rubrik Penilaian 5 Pilar Kinerja DKM**:
   - **Kedisiplinan & Presensi (20%)**: Rapat rutin, piket masjid, kajian, ketepatan waktu.
   - **Eksekusi Amanah & Proker (25%)**: Kualitas eksekusi program kerja, pencapaian target, tanggung jawab.
   - **Kerjasama Tim & Komunikasi (20%)**: Sinergi ukhuwah, koordinasi lintas divisi, saling mendukung.
   - **Inisiatif & Problem Solving (15%)**: Solutif, kemandirian inisiatif, inovasi ide.
   - **Adab & Etos Dakwah Islami (20%)**: Akhlaqul karimah, keteladanan ibadah, menjaga marwah DKM.

4. **Kalkulasi Skor Otomatis & Skala Nilai**:
   - Skor 0 - 100 dengan konversi predikat:
     - $\ge 90$: **A+ • Mumtaz (Sangat Unggul)**
     - $80 - 89.9$: **A • Jayyid Jiddan (Unggul)**
     - $70 - 79.9$: **B • Jayyid (Baik)**
     - $60 - 69.9$: **C • Maqbul (Cukup)**
     - $< 60$: **D • Perlu Bimbingan**

5. **Rapor Digital & Visualisasi Radar 5 Pilar**:
   - Grafik spider/radar pentagon interaktif untuk memetakan kekuatan & area pengembangan.
   - Riwayat ulasan kualitatif (apresiasi & saran perbaikan).
   - Fitur **Cetak Rapor Kinerja / Ekspor PDF** siap cetak lengkap dengan kolom tanda tangan resmi Ketum & BPO DKM.

6. **Leaderboard & Rekapitulasi Eksekutif**:
   - Podium Top 3 Bintang DKM.
   - Peringkat rata-rata kinerja per divisi organisasi.
   - Tabel ranking kinerja seluruh pengurus.

---

## 🛠️ Tech Stack & Backend

- **Frontend**: Next.js 14 (App Router) + Tailwind CSS (Palet `#F0F6FF`, Biru `#0066FF`, Font *Plus Jakarta Sans*)
- **Backend**: Next.js API Routes (RESTful API)
- **Database Client**: `mysql2/promise` dengan Connection Pool
- **Database Engine**: MySQL 5.5+ / MariaDB (XAMPP Server)
- **Visualisasi**: Pure SVG Responsive Spider/Radar Charts

### Konfigurasi `.env.local`
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=dkm_penilaian
DB_PORT=3306
```

---

## 🚀 Cara Menjalankan

Aplikasi saat ini telah aktif di:
👉 **[http://localhost:3000](http://localhost:3000)**

Untuk menjalankan ulang server:
```bash
cd C:\Users\user\.gemini\antigravity\scratch\dkm-penilaian-anggota
npm start
```

Untuk reset / migrasi ulang database MySQL kapan saja:
```bash
node scripts/setup_mysql.mjs
```
