// Firebase setup (same method as Lesson 13).
// IMPORTANT: replace the values below with YOUR Firebase project's config
// (Firebase console > Project settings > Your apps > Web app).

import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
   apiKey: "AIzaSyAzvdT2tUrWA64hqCRnB4FU4aflUqwyRA0",
  authDomain: "bloom-818b7.firebaseapp.com",
  projectId: "bloom-818b7",
  storageBucket: "bloom-818b7.firebasestorage.app",
  messagingSenderId: "480461269232",
  appId: "1:480461269232:web:5153aec3a87c1ea49f3a35"
};

// Initialize Firebase only once
const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

// Firestore = cloud database
export const db = getFirestore(app);

// Auth = used for anonymous sign-in
export const auth = getAuth(app);
