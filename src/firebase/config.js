import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCc-o7Bl8Z_Vs--waGyf5lbsa2VVUhyzRY",
  authDomain: "shopbill-5eee0.firebaseapp.com",
  projectId: "shopbill-5eee0",
  storageBucket: "shopbill-5eee0.firebasestorage.app",
  messagingSenderId: "807521832751",
  appId: "1:807521832751:web:24a1e02167fca4c0965bda"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);