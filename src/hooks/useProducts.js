import { useState, useEffect, useCallback } from "react";
import { getProducts, addProduct, deleteProduct, seedIfEmpty } from "../firebase/products";

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    await seedIfEmpty();
    const data = await getProducts();
    setProducts(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return {
    products,
    loading,
    add: async (p) => { await addProduct(p); await load(); },
    del: async (id) => { await deleteProduct(id); await load(); },
    reload: load
  };
}