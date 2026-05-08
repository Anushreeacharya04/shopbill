import { useState, useEffect } from "react";
import { auth } from "./firebase/config";
import { onAuthStateChanged, signOut } from "firebase/auth";
import BillPage      from "./pages/BillPage";
import ProductsPage  from "./pages/ProductsPage";
import HistoryPage   from "./pages/HistoryPage";
import DashboardPage from "./pages/DashboardPage";
import LoginPage     from "./pages/LoginPage";

const TABS = [
  { id: "bill",      label: "Bill",     icon: "🧾" },
  { id: "products",  label: "Products", icon: "📦" },
  { id: "history",   label: "History",  icon: "📋" },
  { id: "dashboard", label: "Reports",  icon: "📊" },
];

export default function App() {
  const [tab, setTab]   = useState("bill");
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setChecking(false);
    });
    return () => unsub();
  }, []);

  if (checking) return (
    <div style={{
      minHeight: "100vh", background: "#0f1117",
      display: "flex", alignItems: "center",
      justifyContent: "center", color: "#4ade80", fontSize: 18
    }}>
      Loading...
    </div>
  );

  if (!user) return <LoginPage />;

  return (
    <div style={{
      background: "#0f1117", minHeight: "100vh",
      color: "#f0f4ff", fontFamily: "sans-serif"
    }}>
      {/* Top Nav */}
      <div style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(15,17,23,0.95)",
        borderBottom: "1px solid #2a3045",
        display: "flex", alignItems: "center",
        justifyContent: "space-between", padding: "14px 18px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, background: "#4ade80",
            borderRadius: 10, display: "flex",
            alignItems: "center", justifyContent: "center", fontSize: 18
          }}>🧾</div>
          <span style={{ fontWeight: 700, fontSize: 17 }}>
            Shop<span style={{ color: "#4ade80" }}>Bill</span>
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 11, color: "#6b7a9e", fontFamily: "monospace" }}>
            {new Date().toLocaleDateString("en-IN", {
              weekday: "short", day: "numeric", month: "short"
            })}
          </span>
          <button onClick={() => signOut(auth)} style={{
            background: "rgba(244,63,94,0.15)", border: "1px solid #f43f5e",
            borderRadius: 8, color: "#f43f5e", fontSize: 12,
            padding: "5px 10px", cursor: "pointer", fontWeight: 600
          }}>
            Logout
          </button>
        </div>
      </div>

      {/* Page Content */}
      <div style={{ paddingTop: 62 }}>
        {tab === "bill"      && <BillPage />}
        {tab === "products"  && <ProductsPage />}
        {tab === "history"   && <HistoryPage />}
        {tab === "dashboard" && <DashboardPage />}
      </div>

      {/* Bottom Tab Bar */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 100,
        background: "rgba(15,17,23,0.97)",
        borderTop: "1px solid #2a3045",
        display: "flex", paddingBottom: 8
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", gap: 3, background: "none",
            border: "none", padding: "8px 0",
            color: tab === t.id ? "#4ade80" : "#6b7a9e",
            fontFamily: "sans-serif", fontSize: 10,
            fontWeight: 600, cursor: "pointer"
          }}>
            <span style={{ fontSize: 20 }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}