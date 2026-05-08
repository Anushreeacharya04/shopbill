import { useState } from "react";
import { auth } from "../firebase/config";
import { signInWithEmailAndPassword } from "firebase/auth";

export default function LoginPage() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please enter email and password!");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError("Invalid email or password. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh", background: "#0f1117",
      display: "flex", alignItems: "center",
      justifyContent: "center", padding: 20
    }}>
      <div style={{
        width: "100%", maxWidth: 400,
        background: "#181c27", border: "1px solid #2a3045",
        borderRadius: 24, padding: 32
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, background: "#4ade80",
            borderRadius: 18, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 32,
            margin: "0 auto 16px"
          }}>🧾</div>
          <h1 style={{
            fontSize: 26, fontWeight: 700, color: "#f0f4ff", margin: 0
          }}>
            Shop<span style={{ color: "#4ade80" }}>Bill</span>
          </h1>
          <p style={{ color: "#6b7a9e", fontSize: 14, marginTop: 6 }}>
            Smart Billing for General Stores
          </p>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: "rgba(244,63,94,0.15)", border: "1px solid #f43f5e",
            borderRadius: 10, padding: "10px 14px", marginBottom: 16,
            color: "#f43f5e", fontSize: 13, textAlign: "center"
          }}>
            {error}
          </div>
        )}

        {/* Email */}
        <div style={{ marginBottom: 14 }}>
          <label style={{
            fontSize: 12, color: "#6b7a9e", fontWeight: 600,
            display: "block", marginBottom: 6, textTransform: "uppercase",
            letterSpacing: ".06em"
          }}>Email</label>
          <input
            type="email" value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email"
            onKeyDown={e => e.key === "Enter" && handleLogin()}
            style={{
              width: "100%", padding: "13px 16px", borderRadius: 12,
              border: "1.5px solid #2a3045", background: "#0f1117",
              color: "#f0f4ff", fontSize: 15, outline: "none",
              boxSizing: "border-box"
            }}
          />
        </div>

        {/* Password */}
        <div style={{ marginBottom: 24 }}>
          <label style={{
            fontSize: 12, color: "#6b7a9e", fontWeight: 600,
            display: "block", marginBottom: 6, textTransform: "uppercase",
            letterSpacing: ".06em"
          }}>Password</label>
          <input
            type="password" value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your password"
            onKeyDown={e => e.key === "Enter" && handleLogin()}
            style={{
              width: "100%", padding: "13px 16px", borderRadius: 12,
              border: "1.5px solid #2a3045", background: "#0f1117",
              color: "#f0f4ff", fontSize: 15, outline: "none",
              boxSizing: "border-box"
            }}
          />
        </div>

        {/* Login Button */}
        <button onClick={handleLogin} disabled={loading} style={{
          width: "100%", padding: 15, borderRadius: 14, border: "none",
          background: loading ? "#2a3045" : "#4ade80",
          color: loading ? "#6b7a9e" : "#000",
          fontWeight: 700, fontSize: 16, cursor: loading ? "not-allowed" : "pointer"
        }}>
          {loading ? "Logging in..." : "🔐 Login"}
        </button>

        <p style={{
          textAlign: "center", color: "#6b7a9e",
          fontSize: 12, marginTop: 20
        }}>
          Contact your store admin for login credentials
        </p>
      </div>
    </div>
  );
}