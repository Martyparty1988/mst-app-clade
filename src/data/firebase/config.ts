import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyCVaZXH9yh_U8S_Yxew1OFNlsleuinq3GI",
  authDomain: "fveapp.firebaseapp.com",
  projectId: "fveapp",
  storageBucket: "fveapp.firebasestorage.app",
  messagingSenderId: "141495074004",
  appId: "1:141495074004:web:d73df32873ec45215fcf41",
  measurementId: "G-8B0P7Q11PB"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const firestore = getFirestore(app);
export const storage = getStorage(app);

export default app;
