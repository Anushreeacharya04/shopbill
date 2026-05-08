import { useState, useEffect, useCallback } from "react";
import { getBills, saveBill } from "../firebase/bills";

export function useBills() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await getBills();
    setBills(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return {
    bills,
    loading,
    save: async (bill) => { await saveBill(bill); await load(); },
    reload: load
  };
}