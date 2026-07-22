import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBDNsLnXQqG47B2iKXfcxO6RXKKjR1Ij0c",
  authDomain: "treino-me.firebaseapp.com",
  projectId: "treino-me",
  storageBucket: "treino-me.firebasestorage.app",
  messagingSenderId: "824857137616",
  appId: "1:824857137616:web:057007f3e3b2d0958ee9d5",
  measurementId: "G-RSGZFXETQH"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
