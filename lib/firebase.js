import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyDMFMQ-c1tmuPSPplnMIVOpa-fB3GVkHAU",
  authDomain: "shein-app-41626.firebaseapp.com",
  projectId: "shein-app-41626",
  storageBucket: "shein-app-41626.firebasestorage.app",
  messagingSenderId: "72466357149",
  appId: "1:72466357149:web:7a20a795c1ac262045ed74",
  measurementId: "G-WJ154CFD1S"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);