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
import { getFirestore } from 'firebase-admin/firestore';
import { beritaSeedData } from './data'; // Seed data for news articles.

// Path to your Firebase service account key file.
// IMPORTANT: Ensure this file is secured and not publicly accessible.
// It's recommended to use environment variables for production environments.
const serviceAccount = require('../../serviceAccountKey.json');

// The specific ID for the Desa document under which news will be added.
const desaId = "Batumarta-1";

// Initialize the Firebase Admin SDK.
try {
  initializeApp({
    credential: cert(serviceAccount)
  });
  console.log('Firebase Admin SDK initialized successfully.');
} catch (error) {
  console.error('Error initializing Firebase Admin SDK:', error);
  process.exit(1); // Exit if initialization fails.
}

// Get a reference to the Firestore database.
const db = getFirestore();

/**
 * An asynchronous function to seed the 'Berita' collection in Firestore.
 */
const seedBerita = async () => {
  console.log(`Starting to seed news articles for Desa ID: ${desaId}...`);
  // Get a reference to the 'Berita' subcollection.
  const beritaCollectionRef = db.collection('Desa').doc(desaId).collection('Berita');

  try {
    // Loop through each article in the seed data array.
    for (const berita of beritaSeedData) {
      // Add the article as a new document in the collection.
      // Firestore will automatically generate a unique ID for each document.
      const docRef = await beritaCollectionRef.add(berita);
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
