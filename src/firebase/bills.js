import { db } from "./config";
import {
  collection, addDoc, getDocs,
  query, orderBy, limit
} from "firebase/firestore";

const COL = "bills";

export async function saveBill(bill) {
  return await addDoc(collection(db, COL), {
    ...bill,
    createdAt: new Date()
  });
}

export async function getBills() {
  const q = query(
    collection(db, COL),
    orderBy("createdAt", "desc"),
    limit(200)
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}