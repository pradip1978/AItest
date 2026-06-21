import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDUEEkVyufd-zqfHNGxFtsSyYT4-apqkLs",
  authDomain: "to-do-list-95ba1.firebaseapp.com",
  projectId: "to-do-list-95ba1",
  storageBucket: "to-do-list-95ba1.firebasestorage.app",
  messagingSenderId: "368455361005",
  appId: "1:368455361005:web:7e909506adbaac9d8407e4",
  measurementId: "G-CW36HL411L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
