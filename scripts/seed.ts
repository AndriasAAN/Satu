/**
 * @fileoverview
 * This script seeds the Firestore database with initial data for the Berita (News) collection.
 * It's designed to be run from the command line. This is a one-time operation to
 * populate the database with a set of predefined news articles.
 *
 * The script performs the following actions:
 * 1. Initializes the Firebase Admin SDK.
 * 2. Retrieves a reference to the Firestore database.
 * 3. Accesses the 'Berita' subcollection for the specific Desa 'Batumarta-1'.
 * 4. Iterates through a predefined list of news articles (`beritaSeedData`).
 * 5. For each article, it adds a new document to the 'Berita' collection.
 * 6. Logs a success message for each document added or an error if it fails.
 *
 * This ensures that the application has content to display immediately after setup,
 * without requiring manual data entry.
 */

// Import necessary Firebase Admin SDK modules and seed data.
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, serverTimestamp } from 'firebase-admin/firestore';
import type { Berita } from '../src/lib/data';
import { placeholderImages } from '../src/lib/placeholder-images';

const findImage = (id: string) => {
    const img = placeholderImages.find(img => img.id === id);
    if (!img) {
      // Fallback for safety, though all IDs should exist.
      return {
        imageUrl: `https://placehold.co/600x400?text=Image+Not+Found`,
        imageHint: 'not found',
        description: 'Image not found'
      };
    }
    return img;
};

const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .replace(/ /g, '-')
    .replace(/[^\w-]+/g, '');
};

// Data has been updated to match the final Berita type
export const beritaSeedData: Omit<Berita, 'id' | 'dibuatPada' | 'diperbaruiPada'>[] = [
    {
      judul: "Camat Lubuk Raja Lakukan Monitoring dan Evaluasi Pembangunan Desa",
      isi: "Camat Lubuk Raja, Bapak Yantori, S.E., melaksanakan kegiatan monitoring dan evaluasi (Monev) terhadap pelaksanaan pembangunan fisik yang menggunakan Dana Desa (DD) tahap I tahun 2025 di Desa Batumarta 1. Kegiatan ini bertujuan untuk memastikan pembangunan berjalan sesuai rencana, tepat sasaran, dan berkualitas. Beliau juga berdialog dengan perangkat desa dan warga untuk menyerap aspirasi terkait pembangunan.",
      gambarUrl: findImage('news-camat-monev').imageUrl,
      sumberUrl: "https://analisnews.co.id/2025/08/26/camat-lubuk-raja-monitoring-dan-evaluasi-pembangunan-fisik-dana-desa-tahap-i-tahun-2025/",
      slug: generateSlug("Camat Lubuk Raja Lakukan Monitoring dan Evaluasi Pembangunan Desa"),
      kategori: "Pemerintahan",
      penulis: "Admin Desa",
    },
    {
      judul: "Desa Batumarta 1 Gelar Class Balita untuk Tumbuh Kembang Anak",
      isi: "Dalam rangka meningkatkan kualitas tumbuh kembang anak usia dini, PKK Desa Batumarta 1 menyelenggarakan 'Class Balita'. Kegiatan ini diisi dengan permainan edukatif, pemeriksaan kesehatan ringan, dan penyuluhan gizi bagi para orang tua. Antusiasme warga sangat tinggi, menunjukkan kesadaran akan pentingnya pendidikan dan kesehatan anak sejak dini.",
      gambarUrl: findImage('news-1').imageUrl,
      sumberUrl: "https://stasan.okukab.go.id/peningkatan-kapasitas-pkk-dalam-pelaksanaan-class-balita-di-desa-batumarta-i/",
      slug: generateSlug("Desa Batumarta 1 Gelar Class Balita untuk Tumbuh Kembang Anak"),
      kategori: "Kesehatan",
      penulis: "Admin Desa",
    },
    {
      judul: "Gubernur Kunjungi Batumarta, Tinjau Pembangunan dan Serap Aspirasi",
      isi: "Gubernur Sumatera Selatan, H. Herman Deru, melakukan kunjungan kerja ke Desa Batumarta 1 untuk meninjau langsung progres pembangunan infrastruktur. Dalam kunjungannya, beliau juga berdialog dengan warga untuk menyerap aspirasi dan memastikan program pemerintah berjalan dengan baik. Warga menyambut baik kunjungan ini dan berharap pembangunan dapat terus berlanjut.",
      gambarUrl: findImage('news-gubernur').imageUrl,
      slug: generateSlug("Gubernur Kunjungi Batumarta, Tinjau Pembangunan dan Serap Aspirasi"),
      kategori: "Pembangunan",
      penulis: "Admin Desa",
    },
    {
      judul: "Stadion Mini Batumarta 1 Jadi Pusat Kegiatan Olahraga Warga",
      isi: "Stadion mini kebanggaan Desa Batumarta 1 kini semakin ramai menjadi pusat aktivitas olahraga masyarakat. Mulai dari latihan sepak bola, jogging, hingga senam bersama, semuanya dilakukan di sini. Pemerintah Desa berkomitmen untuk terus merawat dan meningkatkan fasilitas stadion demi mendukung gaya hidup sehat warganya.",
      gambarUrl: findImage('news-stadion').imageUrl,
      slug: generateSlug("Stadion Mini Batumarta 1 Jadi Pusat Kegiatan Olahraga Warga"),
      kategori: "Olahraga",
      penulis: "Admin Desa",
    },
    {
      judul: "Paguyuban Pujasuma Dikukuhkan, Pererat Tali Persaudaraan di Batumarta 1",
      isi: "Pengurus paguyuban Putra Jawa Kelahiran Sumatera (Pujasuma) tingkat desa resmi dikukuhkan. Acara ini dihadiri oleh tokoh masyarakat dan anggota paguyuban. Diharapkan dengan adanya kepengurusan baru, tali persaudaraan antar warga semakin erat dan kegiatan sosial budaya dapat lebih sering diadakan.",
      gambarUrl: findImage('news-pujasuma').imageUrl,
      slug: generateSlug("Paguyuban Pujasuma Dikukuhkan, Pererat Tali Persaudaraan di Batumarta 1"),
      kategori: "Sosial Budaya",
      penulis: "Admin Desa",
    },
];

// Path to your Firebase service account key file.
// IMPORTANT: Ensure this file is secured and not publicly accessible.
// It's recommended to use environment variables for production environments.
const serviceAccount = require('../serviceAccountKey.json');

// Initialize the Firebase Admin SDK.
try {
  initializeApp({
    credential: cert(serviceAccount)
  });
  console.log('Firebase Admin SDK initialized successfully.');
} catch (error) {
  if (error instanceof Error && 'code' in error && (error as any).code !== 'app/duplicate-app') {
    console.error('Error initializing Firebase Admin SDK:', error);
    process.exit(1); // Exit if initialization fails for a reason other than duplicate app
  }
}

// Get a reference to the Firestore database.
const db = getFirestore();

/**
 * An asynchronous function to seed the 'Berita' collection in Firestore.
 */
const seedBerita = async () => {
  console.log(`Starting to seed news articles...`);
  // Get a reference to the 'Berita' subcollection.
  const beritaCollectionRef = db.collection('berita');

  try {
    // Loop through each article in the seed data array.
    for (const berita of beritaSeedData) {
      // Add the article as a new document in the collection.
      // Firestore will automatically generate a unique ID for each document.
      const docRef = await beritaCollectionRef.add({
          ...berita,
          dibuatPada: serverTimestamp(),
          diperbaruiPada: serverTimestamp(),
      });
      console.log(`Successfully added news article with ID: ${docRef.id}`);
    }
    console.log('Finished seeding all news articles.');
  } catch (error) {
    // Log any errors that occur during the seeding process.
    console.error('Error seeding news articles:', error);
  }
};

// Execute the seeding function.
seedBerita();
