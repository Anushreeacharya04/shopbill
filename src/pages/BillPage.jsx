import { useState, useEffect, useRef } from "react";
import { useProducts } from "../hooks/useProducts";
import { useBills } from "../hooks/useBills";
import { generatePDF } from "../utils/receipt";
import { shareOnWhatsApp, shareOnSMS } from "../utils/whatsapp";
import { reduceStock } from "../firebase/products";

const GST_RATE = 0.05;
const GST_MIN_ITEMS = 15; // GST applies only when 15+ items

export default function BillPage() {
  const { products, loading, reload } = useProducts();
  const { save } = useBills();
  const [search, setSearch]               = useState("");
  const [cart, setCart]                   = useState([]);
  const [payMode, setPayMode]             = useState("Cash");
  const [showReceipt, setShowReceipt]     = useState(false);
  const [currentBill, setCurrentBill]     = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [customerName, setCustomerName]   = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [showScanner, setShowScanner]     = useState(false);
  const [scanMsg, setScanMsg]             = useState("");
  const scannerRef                        = useRef(null);
  const scannerInstanceRef                = useRef(null);

  // Total quantity of all items in cart
  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  const applyGST = totalQty >= GST_MIN_ITEMS;

  // ── Scanner ───────────────────────────────────────────
  useEffect(() => {
    if (!showScanner) return;
    let scanner = null;
    const initScanner = async () => {
      try {
        const { Html5QrcodeScanner } = await import("html5-qrcode");
        scanner = new Html5QrcodeScanner(
          "qr-reader",
          { fps: 10, qrbox: { width: 250, height: 250 }, rememberLastUsedCamera: true },
          false
        );
        scannerInstanceRef.current = scanner;
        scanner.render(
          (decodedText) => {
            const found = products.find(p => p.barcode === decodedText);
            if (found) {
              addToCart(found);
              setScanMsg(`✅ ${found.name} added!`);
            } else {
              setScanMsg(`❌ Product not found: ${decodedText}`);
            }
            scanner.clear().catch(() => {});
            setTimeout(() => { setShowScanner(false); setScanMsg(""); }, 2000);
          },
          (error) => { console.warn("Scan:", error); }
        );
      } catch (err) { console.error(err); }
    };
    initScanner();
    return () => {
      if (scannerInstanceRef.current) {
        scannerInstanceRef.current.clear().catch(() => {});
        scannerInstanceRef.current = null;
      }
    };
  }, [showScanner]);

  const filtered = search.length > 1
    ? products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
      ).slice(0, 8)
    : [];

  const addToCart = (product) => {
    setCart(prev => {
      const exists = prev.find(c => c.id === product.id);
      if (exists) return prev.map(c =>
        c.id === product.id ? { ...c, qty: c.qty + 1 } : c
      );
      return [...prev, { ...product, qty: 1 }];
    });
    setSearch("");
    setShowSuggestions(false);
  };

  const changeQty = (id, delta) => {
    setCart(prev =>
      prev.map(c =>
        c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c
      ).filter(c => c.qty > 0)
    );
  };

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const gst      = applyGST ? subtotal * GST_RATE : 0;
  const total    = subtotal + gst;

  const openReceipt = () => {
    if (!customerName.trim()) { alert("Please enter customer name!"); return; }
    if (!customerPhone.trim() || customerPhone.length !== 10) {
      alert("Please enter a valid 10-digit phone number!"); return;
    }
    if (cart.length === 0) { alert("Cart is empty! Add products first."); return; }
    const bill = {
      id: "INV-" + Date.now().toString(36).toUpperCase(),
      cart: [...cart], subtotal, gst, total, payMode,
      applyGST, totalQty,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      date: new Date().toISOString()
    };
    setCurrentBill(bill);
    setShowReceipt(true);
  };

  const confirmBill = async () => {
    await save(currentBill);
    await reduceStock(currentBill.cart);
    await reload();
    setCart([]);
    setShowReceipt(false);
    setCurrentBill(null);
    setCustomerName("");
    setCustomerPhone("");
    alert("✅ Bill saved successfully!");
  };

  if (loading) return (
    <div style={{ padding: 40, textAlign: "center", color: "#6b7a9e" }}>
      Loading products...
    </div>
  );

  return (
    <div style={{ padding: 16, paddingBottom: 100 }}>

      {/* ── Customer Details ── */}
      <div style={{
        background: "#181c27", border: "1px solid #2a3045",
        borderRadius: 14, padding: 14, marginBottom: 14
      }}>
        <div style={{
          fontSize: 12, fontWeight: 700, color: "#6b7a9e",
          textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 12
        }}>
          👤 Customer Details
        </div>

        {/* Name - Full width */}
        <div style={{ marginBottom: 10 }}>
          <label style={{
            fontSize: 11, color: "#6b7a9e", fontWeight: 600,
            display: "block", marginBottom: 5, textTransform: "uppercase",
            letterSpacing: ".05em"
          }}>Name</label>
          <input
            type="text" value={customerName}
            onChange={e => setCustomerName(e.target.value)}
            placeholder="Enter customer name"
            style={{
              width: "100%", padding: "12px 14px", borderRadius: 10,
              border: "1.5px solid #2a3045", background: "#0f1117",
              color: "#f0f4ff", fontSize: 15, outline: "none",
              boxSizing: "border-box"
            }}
          />
        </div>

        {/* Phone - Full width */}
        <div>
          <label style={{
            fontSize: 11, color: "#6b7a9e", fontWeight: 600,
            display: "block", marginBottom: 5, textTransform: "uppercase",
            letterSpacing: ".05em"
          }}>Phone Number</label>
          <input
            type="tel" value={customerPhone}
            onChange={e => {
              const val = e.target.value.replace(/\D/g, "").slice(0, 10);
              setCustomerPhone(val);
            }}
            placeholder="Enter 10-digit mobile number"
            maxLength={10}
            style={{
              width: "100%", padding: "12px 14px", borderRadius: 10,
              border: "1.5px solid #2a3045", background: "#0f1117",
              color: "#f0f4ff", fontSize: 15, outline: "none",
              boxSizing: "border-box"
            }}
          />
          {/* Phone progress indicator */}
          {customerPhone.length > 0 && (
            <div style={{
              fontSize: 11, marginTop: 5,
              color: customerPhone.length === 10 ? "#4ade80" : "#f97316"
            }}>
              {customerPhone.length === 10
                ? "✅ Valid number"
                : `${customerPhone.length}/10 digits entered`}
            </div>
          )}
        </div>
      </div>

      {/* ── Search + Scan ── */}
      <div style={{ position: "relative", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 10 }}>
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setShowSuggestions(true); }}
            onFocus={() => setShowSuggestions(true)}
            placeholder="🔍 Search product to add..."
            style={{
              flex: 1, padding: "13px 16px", borderRadius: 12,
              border: "1.5px solid #2a3045", background: "#181c27",
              color: "#f0f4ff", fontSize: 15, outline: "none"
            }}
          />
          <button
            onClick={() => { setScanMsg(""); setShowScanner(true); }}
            style={{
              padding: "13px 18px", borderRadius: 12,
              border: "1.5px solid #22d3ee", background: "#1f2435",
              color: "#22d3ee", fontWeight: 700, fontSize: 14,
              cursor: "pointer", whiteSpace: "nowrap"
            }}
          >
            📷 Scan
          </button>
        </div>

        {/* Suggestions */}
        {showSuggestions && filtered.length > 0 && (
          <div style={{
            position: "absolute", top: "calc(100% + 4px)",
            left: 0, right: 0, zIndex: 50,
            background: "#1f2435", border: "1px solid #2a3045",
            borderRadius: 12, overflow: "hidden",
            boxShadow: "0 8px 32px rgba(0,0,0,0.5)"
          }}>
            {filtered.map(p => (
              <div key={p.id} onClick={() => addToCart(p)} style={{
                padding: "12px 16px", cursor: "pointer",
                display: "flex", justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #2a3045"
              }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#f0f4ff" }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7a9e" }}>
                    {p.category} · per {p.unit} · Stock: {p.stock}
                  </div>
                </div>
                <div style={{
                  fontFamily: "monospace", color: "#4ade80",
                  fontWeight: 700, fontSize: 15, marginLeft: 10
                }}>
                  ₹{p.price}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Scanner Modal ── */}
      {showScanner && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)",
          zIndex: 300, display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", padding: 20
        }}>
          <div style={{
            width: "100%", maxWidth: 400, background: "#181c27",
            borderRadius: 20, padding: 20, textAlign: "center"
          }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#f0f4ff", marginBottom: 6 }}>
              📷 Scan Product Barcode
            </div>
            <div style={{ fontSize: 13, color: "#6b7a9e", marginBottom: 16 }}>
              Point camera at product barcode
            </div>
            <div id="qr-reader" ref={scannerRef}
              style={{ borderRadius: 12, overflow: "hidden" }} />
            {scanMsg && (
              <div style={{
                marginTop: 14, padding: "10px 16px", borderRadius: 10,
                background: scanMsg.startsWith("✅")
                  ? "rgba(74,222,128,0.15)" : "rgba(244,63,94,0.15)",
                color: scanMsg.startsWith("✅") ? "#4ade80" : "#f43f5e",
                fontSize: 14, fontWeight: 600
              }}>{scanMsg}</div>
            )}
            <button onClick={() => {
              if (scannerInstanceRef.current) {
                scannerInstanceRef.current.clear().catch(() => {});
                scannerInstanceRef.current = null;
              }
              setShowScanner(false); setScanMsg("");
            }} style={{
              marginTop: 16, width: "100%", padding: 13,
              borderRadius: 12, border: "none",
              background: "#2a3045", color: "#f0f4ff",
              fontWeight: 700, fontSize: 15, cursor: "pointer"
            }}>
              ✕ Close Scanner
            </button>
          </div>
        </div>
      )}

      {/* ── Cart ── */}
      {cart.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 20px", color: "#6b7a9e" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>Cart is empty</div>
          <div style={{ fontSize: 13, marginTop: 4 }}>
            Search or scan barcode to add products
          </div>
        </div>
      ) : (
        <>
          {/* GST notice */}
          {!applyGST && (
            <div style={{
              background: "rgba(249,115,22,0.1)", border: "1px solid #f97316",
              borderRadius: 10, padding: "8px 14px", marginBottom: 12,
              fontSize: 12, color: "#f97316", textAlign: "center"
            }}>
              ⚡ GST applies when total items reach 15 · Current: {totalQty} items
            </div>
          )}
          {applyGST && (
            <div style={{
              background: "rgba(74,222,128,0.1)", border: "1px solid #4ade80",
              borderRadius: 10, padding: "8px 14px", marginBottom: 12,
              fontSize: 12, color: "#4ade80", textAlign: "center"
            }}>
              ✅ GST (5%) applied — {totalQty} items
            </div>
          )}

          {/* Cart Items */}
          {cart.map(item => (
            <div key={item.id} style={{
              background: "#181c27", border: "1px solid #2a3045",
              borderRadius: 14, padding: "13px 14px",
              marginBottom: 10, display: "flex",
              alignItems: "center", gap: 12
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: "#f0f4ff" }}>
                  {item.name}
                </div>
                <div style={{ fontSize: 12, color: "#6b7a9e" }}>
                  per {item.unit}
                </div>
                <div style={{ fontSize: 13, color: "#22d3ee", marginTop: 4 }}>
                  ₹{item.price} × {item.qty} ={" "}
                  <strong>₹{(item.price * item.qty).toFixed(2)}</strong>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button onClick={() => changeQty(item.id, -1)} style={{
                  width: 34, height: 34, borderRadius: 8, border: "none",
                  background: "#1f2435", color: "#f43f5e",
                  fontSize: 22, cursor: "pointer", fontWeight: 700
                }}>−</button>
                <span style={{
                  fontFamily: "monospace", fontWeight: 700,
                  fontSize: 17, color: "#f0f4ff", minWidth: 28,
                  textAlign: "center"
                }}>
                  {item.qty}
                </span>
                <button onClick={() => changeQty(item.id, 1)} style={{
                  width: 34, height: 34, borderRadius: 8, border: "none",
                  background: "#4ade80", color: "#000",
                  fontSize: 22, cursor: "pointer", fontWeight: 700
                }}>+</button>
              </div>
            </div>
          ))}

          {/* Bill Summary */}
          <div style={{
            background: "#181c27", border: "1px solid #2a3045",
            borderRadius: 16, padding: 16, marginTop: 8
          }}>
            <div style={{
              display: "flex", justifyContent: "space-between",
              marginBottom: 8, fontSize: 15
            }}>
              <span style={{ color: "#6b7a9e" }}>Subtotal</span>
              <span style={{ fontFamily: "monospace", color: "#f0f4ff" }}>
                ₹{subtotal.toFixed(2)}
              </span>
            </div>

            {/* GST row - only show if applied */}
            {applyGST && (
              <div style={{
                display: "flex", justifyContent: "space-between",
                marginBottom: 8, fontSize: 15
              }}>
                <span style={{ color: "#6b7a9e" }}>GST (5%)</span>
                <span style={{ fontFamily: "monospace", color: "#f0f4ff" }}>
                  ₹{gst.toFixed(2)}
                </span>
              </div>
            )}

            <div style={{
              display: "flex", justifyContent: "space-between",
              paddingTop: 12, borderTop: "1px solid #2a3045",
              fontSize: 22, fontWeight: 700
            }}>
              <span style={{ color: "#f0f4ff" }}>Total</span>
              <span style={{ color: "#4ade80", fontFamily: "monospace" }}>
                ₹{total.toFixed(2)}
              </span>
            </div>

            {/* Payment Mode */}
            <div style={{ display: "flex", gap: 8, margin: "16px 0" }}>
              {["Cash", "UPI", "Card"].map(mode => (
                <button key={mode} onClick={() => setPayMode(mode)} style={{
                  flex: 1, padding: "12px 6px", borderRadius: 10,
                  border: "1.5px solid",
                  borderColor: payMode === mode ? "#4ade80" : "#2a3045",
                  background: payMode === mode ? "#4ade80" : "none",
                  color: payMode === mode ? "#000" : "#6b7a9e",
                  fontWeight: 700, cursor: "pointer", fontSize: 14
                }}>
                  {mode === "Cash" ? "💵" : mode === "UPI" ? "📱" : "💳"}
                  <br />
                  <span style={{ fontSize: 12 }}>{mode}</span>
                </button>
              ))}
            </div>

            {/* UPI QR Code */}
            {payMode === "UPI" && total > 0 && (
              <div style={{
                background: "#1f2435", borderRadius: 12,
                padding: 16, marginBottom: 14, textAlign: "center"
              }}>
                <div style={{ fontSize: 14, color: "#6b7a9e", marginBottom: 10 }}>
                  📱 Scan to pay ₹{total.toFixed(2)} via UPI
                </div>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                    `upi://pay?pa=anusiriacharya04-1@okicici&pn=General Store&am=${total.toFixed(2)}&cu=INR&tn=ShopBill Payment`
                  )}`}
                  alt="UPI QR Code"
                  style={{
                    borderRadius: 10, border: "4px solid #fff",
                    display: "block", margin: "0 auto"
                  }}
                />
                <div style={{
                  fontSize: 13, color: "#4ade80",
                  marginTop: 10, fontWeight: 600
                }}>
                  After customer pays → tap Generate Bill ✅
                </div>
              </div>
            )}

            <button onClick={openReceipt} style={{
              width: "100%", padding: 16, borderRadius: 14,
              border: "none", background: "#4ade80", color: "#000",
              fontWeight: 700, fontSize: 17, cursor: "pointer"
            }}>
              🧾 Generate Bill
            </button>
          </div>
        </>
      )}

      {/* ── Receipt Modal ── */}
      {showReceipt && currentBill && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)",
          zIndex: 200, display: "flex", alignItems: "flex-end",
          justifyContent: "center"
        }}
          onClick={e => e.target === e.currentTarget && setShowReceipt(false)}
        >
          <div style={{
            width: "100%", maxWidth: 520, background: "#181c27",
            borderRadius: "24px 24px 0 0", padding: 20,
            maxHeight: "92vh", overflowY: "auto"
          }}>
            <div style={{
              width: 40, height: 4, background: "#2a3045",
              borderRadius: 2, margin: "0 auto 20px"
            }} />

            {/* Receipt Header */}
            <div style={{
              textAlign: "center", borderBottom: "2px dashed #2a3045",
              paddingBottom: 16, marginBottom: 16
            }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#f0f4ff" }}>
                🏪 General <span style={{ color: "#4ade80" }}>Store</span>
              </div>
              <div style={{
                fontSize: 12, color: "#6b7a9e",
                marginTop: 4, fontFamily: "monospace"
              }}>
                {new Date(currentBill.date).toLocaleString("en-IN")}
              </div>
              <div style={{ fontSize: 11, color: "#22d3ee", fontFamily: "monospace" }}>
                {currentBill.id}
              </div>
            </div>

            {/* Customer Info */}
            <div style={{
              background: "#1f2435", borderRadius: 10,
              padding: "12px 14px", marginBottom: 14
            }}>
              <div style={{ fontSize: 14, color: "#f0f4ff", marginBottom: 4 }}>
                👤 <strong>{currentBill.customerName}</strong>
              </div>
              <div style={{ fontSize: 13, color: "#6b7a9e" }}>
                📞 {currentBill.customerPhone}
              </div>
            </div>

            {/* Items */}
            {currentBill.cart.map((item, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between",
                padding: "9px 0", borderBottom: "1px solid #2a3045", fontSize: 14
              }}>
                <div>
                  <div style={{ color: "#f0f4ff" }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: "#6b7a9e" }}>
                    {item.qty} {item.unit} × ₹{item.price}
                  </div>
                </div>
                <div style={{
                  fontFamily: "monospace", fontWeight: 600, color: "#4ade80"
                }}>
                  ₹{(item.qty * item.price).toFixed(2)}
                </div>
              </div>
            ))}

            {/* Totals */}
            <div style={{
              background: "#1f2435", borderRadius: 12,
              padding: 14, margin: "14px 0"
            }}>
              <div style={{
                display: "flex", justifyContent: "space-between",
                fontSize: 14, marginBottom: 6, color: "#f0f4ff"
              }}>
                <span>Subtotal</span>
                <span style={{ fontFamily: "monospace" }}>
                  ₹{currentBill.subtotal.toFixed(2)}
                </span>
              </div>
              {currentBill.applyGST && (
                <div style={{
                  display: "flex", justifyContent: "space-between",
                  fontSize: 14, marginBottom: 6, color: "#f0f4ff"
                }}>
                  <span>GST (5%)</span>
                  <span style={{ fontFamily: "monospace" }}>
                    ₹{currentBill.gst.toFixed(2)}
                  </span>
                </div>
              )}
              <div style={{
                display: "flex", justifyContent: "space-between",
                fontSize: 19, fontWeight: 700,
                paddingTop: 10, borderTop: "1px solid #2a3045", marginTop: 6
              }}>
                <span style={{ color: "#f0f4ff" }}>Grand Total</span>
                <span style={{ color: "#4ade80", fontFamily: "monospace" }}>
                  ₹{currentBill.total.toFixed(2)}
                </span>
              </div>
            </div>

            <div style={{
              textAlign: "center", fontSize: 13,
              color: "#6b7a9e", marginBottom: 14
            }}>
              Payment via{" "}
              <strong style={{ color: "#22d3ee" }}>{currentBill.payMode}</strong>
            </div>

            {/* Action Buttons */}
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <button onClick={() => generatePDF(currentBill)} style={{
                flex: 1, padding: 13, borderRadius: 12,
                border: "1.5px solid #2a3045", background: "none",
                color: "#f0f4ff", fontWeight: 600,
                cursor: "pointer", fontSize: 13
              }}>📄 PDF</button>
              <button onClick={() => shareOnWhatsApp(currentBill)} style={{
                flex: 1, padding: 13, borderRadius: 12,
                border: "1.5px solid #2a3045", background: "none",
                color: "#f0f4ff", fontWeight: 600,
                cursor: "pointer", fontSize: 13
              }}>📲 WhatsApp</button>
              <button onClick={() => shareOnSMS(currentBill)} style={{
                flex: 1, padding: 13, borderRadius: 12,
                border: "1.5px solid #2a3045", background: "none",
                color: "#f0f4ff", fontWeight: 600,
                cursor: "pointer", fontSize: 13
              }}>💬 SMS</button>
            </div>
            <button onClick={confirmBill} style={{
              width: "100%", padding: 15, borderRadius: 12,
              border: "none", background: "#4ade80", color: "#000",
              fontWeight: 700, fontSize: 16, cursor: "pointer"
            }}>✅ Confirm & Save Bill</button>
          </div>
        </div>
      )}
    </div>
  );
}