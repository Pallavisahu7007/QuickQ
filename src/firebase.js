// 1. Import the necessary SDKs
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";       // ADD THIS
import { getFirestore } from "firebase/firestore"; // ADD THIS
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyAsDcOe8vb9fsT7m8r1gsV7ttLFn_4X3z0",
  authDomain: "quickq-c295f.firebaseapp.com",
  databaseURL: "https://quickq-c295f-default-rtdb.firebaseio.com",
  projectId: "quickq-c295f",
  storageBucket: "quickq-c295f.firebasestorage.app",
  messagingSenderId: "911281132656",
  appId: "1:911281132656:web:ed8f6eb11544c8e11a10b5",
  measurementId: "G-GK25JHE7SL"
};

// 2. Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// 3. EXPORT these so your other files can use them
export const auth = getAuth(app);    // This fixes the 'auth' error
export const db = getFirestore(app); // This is for your database