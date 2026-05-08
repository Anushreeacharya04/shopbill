import { db } from "./config";
import {
  collection, addDoc, getDocs,
  deleteDoc, doc, updateDoc
} from "firebase/firestore";
import { DEFAULT_PRODUCTS } from "../data/products";

const COL = "products";

export async function seedIfEmpty() {
  const snap = await getDocs(collection(db, COL));
  if (snap.empty) {
    console.log("Seeding products...");
    for (const p of DEFAULT_PRODUCTS) {
      await addDoc(collection(db, COL), p);
    }
    console.log("Products loaded!");
  }
}

export async function getProducts() {
  const snap = await getDocs(collection(db, COL));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function addProduct(data) {
  return await addDoc(collection(db, COL), data);
}

export async function deleteProduct(id) {
  await deleteDoc(doc(db, COL, id));
}

export async function updateProduct(id, data) {
  await updateDoc(doc(db, COL, id), data);
}

// ✅ Reduce stock after bill confirmed
export async function reduceStock(cart) {
  const snap = await getDocs(collection(db, COL));
  const allProducts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  for (const cartItem of cart) {
    const product = allProducts.find(p => p.id === cartItem.id);
    if (product) {
      const newStock = Math.max(0, (product.stock || 0) - cartItem.qty);
      await updateDoc(doc(db, COL, product.id), { stock: newStock });
    }
  }
}