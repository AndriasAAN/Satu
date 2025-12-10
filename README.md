# Website Resmi Desa Batumarta 1

Selamat datang di repositori kode untuk website resmi Desa Batumarta 1, Kecamatan Lubuk Raja, Kabupaten Ogan Komering Ulu. Website ini dibangun untuk menjadi pusat informasi, layanan, dan interaksi digital bagi seluruh warga dan pihak yang berkepentingan.

## ✨ Fitur Utama

- **Profil Desa**: Halaman informatif yang memuat sejarah, visi & misi, letak geografis, dan demografi desa.
- **Berita & Pengumuman**: Sistem publikasi artikel untuk menyebarkan berita dan pengumuman penting dari pemerintah desa.
- **Layanan Publik Mandiri**:
  - **Surat Pengantar**: Warga dapat mengisi formulir dan mencetak surat pengantar secara mandiri.
  - **Layanan Kependudukan**: Formulir online untuk pengajuan KTP, Akte, KK, dan Surat Pindah.
  - **Pengaduan Masyarakat**: Saluran bagi warga untuk menyampaikan aspirasi dan keluhan yang akan tercatat di sistem.
- **Direktori UMKM**: Galeri untuk mempromosikan usaha mikro, kecil, dan menengah yang ada di desa.
- **Galeri Kegiatan**: Dokumentasi visual dari berbagai acara dan kegiatan desa.
- **Peta Digital**: Peta interaktif yang menunjukkan lokasi penting di desa.
- **Dasbor Admin**: Halaman khusus yang dilindungi otentikasi untuk mengelola konten website, termasuk:
  - Kelola Berita (Tambah, Edit, Hapus)
  - Kelola Galeri (Tambah, Hapus)
  - Kelola UMKM (Tambah, Hapus)
  - Kelola Aspirasi (Lihat dan Hapus pengaduan yang masuk)

## 🚀 Tumpukan Teknologi

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Komponen UI**: [Shadcn/UI](https://ui.shadcn.com/)
- **Database & Otentikasi**: [Google Firebase](https://firebase.google.com/) (Firestore, Firebase Auth, Storage)
- **Bahasa**: TypeScript

## 🏁 Memulai Proyek

Untuk menjalankan proyek ini di lingkungan pengembangan lokal, ikuti langkah-langkah berikut:

1.  **Clone Repositori**:
    ```bash
    git clone https://github.com/your-username/your-repo-name.git
    cd your-repo-name
    ```

2.  **Instal Dependensi**:
    ```bash
    npm install
    ```

3.  **Konfigurasi Firebase**:
    - Pastikan Anda memiliki file `serviceAccountKey.json` di root direktori untuk menjalankan skrip `seed`.
    - Konfigurasi Firebase untuk klien (`src/firebase/config.ts`) sudah terisi secara otomatis oleh Firebase Studio.

4.  **Jalankan Server Pengembangan**:
    ```bash
    npm run dev
    ```
    Aplikasi akan berjalan di `http://localhost:9002`.

5.  **(Opsional) Seed Database**:
    Jika Anda ingin mengisi database Firestore dengan data awal (contoh berita), jalankan perintah berikut:
    ```bash
    npm run seed
    ```

## 🔐 Admin
Untuk masuk ke halaman admin, buka `/login` dan gunakan email serta kata sandi admin yang telah dikonfigurasi di Firebase Authentication.
