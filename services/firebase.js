// firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// ✅ Replace these values with your Firebase project settings
const firebaseConfig = {
  apiKey: "AIzaSyAOuOjFQMsoXMpUtcSRmmBGvfQgQA2_AwM",
  authDomain: "veggiecart-22f12.firebaseapp.com",
  projectId: "veggiecart-22f12",
  storageBucket: "veggiecart-22f12.appspot.com", // ✅ FIXED here
  messagingSenderId: "480191449929",
  appId: "1:480191449929:web:56d2672598a65c48092898",
  measurementId: "G-72GLGXXV5X"
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);

// ✅ Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
