import { useState } from "react";
import { useBills } from "../hooks/useBills";

export default function HistoryPage() {
  const { bills, loading } = useBills();
  const [selectedBill, setSelectedBill] = useState(null);

  if (loading) return (
    <div style={{ padding: 40, textAlign: "center", color: "#6b7a9e" }}>
      Loading...
    </div>
  );

  return (
    <div style={{ padding: 16, paddingBottom: 100 }}>
      <div style={{
        fontSize: 13, fontWeight: 700, color: "#6b7a9e",
        textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 12
      }}>
        Sales History ({bills.length} bills)
      </div>

      {bills.length === 0 ? (
        <div style={{ textAlign: "center", padding: 60, color: "#6b7a9e" }}>
          <div style={{ fontSize: 40, marginBottom: 10 }}>📋</div>
          <div>No bills generated yet.</div>
        </div>
      ) : (
        bills.map(b => (
          <div key={b.id} style={{
            background: "#181c27", border: "1px solid #2a3045",
            borderRadius: 14, padding: 14, marginBottom: 10,
            cursor: "pointer", transition: "border-color 0.2s"
          }}
            onClick={() => setSelectedBill(b)}
          >
            <div style={{
              display: "flex", justifyContent: "space-between", marginBottom: 8
            }}>
              <span style={{
                fontFamily: "monospace", fontSize: 12, color: "#22d3ee"
              }}>
                {b.id}
              </span>
              <span style={{
                fontFamily: "monospace", fontSize: 18,
                fontWeight: 700, color: "#4ade80"
              }}>
                ₹{b.total?.toFixed(2)}
              </span>
            </div>
            {b.customerName && (
              <div style={{
                background: "#1f2435", borderRadius: 8,
                padding: "8px 12px", marginBottom: 8
              }}>
                <div style={{ fontSize: 13, color: "#f0f4ff", marginBottom: 2 }}>
                  👤 <strong style={{ color: "#4ade80", cursor: "pointer" }}>
                    {b.customerName}
                  </strong>
                </div>
                <div style={{ fontSize: 12, color: "#6b7a9e" }}>
                  📞 {b.customerPhone}
                </div>
              </div>
            )}
            <div style={{ fontSize: 12, color: "#6b7a9e" }}>
              🕐 {b.createdAt?.toDate
                ? b.createdAt.toDate().toLocaleString("en-IN")
                : new Date(b.date).toLocaleString("en-IN")}
            </div>
            <div style={{ fontSize: 12, color: "#6b7a9e", marginTop: 2 }}>
              🛒 {b.cart?.length} items · 💳 {b.payMode}
            </div>
            <div style={{ marginTop: 8 }}>
              <span style={{
                display: "inline-block", padding: "2px 10px",
                borderRadius: 20, background: "rgba(74,222,128,.12)",
                color: "#4ade80", fontSize: 11, fontWeight: 600
              }}>✓ Paid</span>
              <span style={{
                float: "right", fontSize: 11, color: "#6b7a9e"
              }}>
                Tap to view details →
              </span>
            </div>
          </div>
        ))
      )}

      {/* Bill Detail Modal */}
      {selectedBill && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)",
          zIndex: 200, display: "flex", alignItems: "flex-end",
          justifyContent: "center"
        }}
          onClick={e => e.target === e.currentTarget && setSelectedBill(null)}
        >
          <div style={{
            width: "100%", maxWidth: 520, background: "#181c27",
            borderRadius: "24px 24px 0 0", padding: 20,
            maxHeight: "90vh", overflowY: "auto"
          }}>
            {/* Handle */}
            <div style={{
              width: 40, height: 4, background: "#2a3045",
              borderRadius: 2, margin: "0 auto 20px"
            }} />

            {/* Header */}
            <div style={{
              textAlign: "center", borderBottom: "2px dashed #2a3045",
              paddingBottom: 16, marginBottom: 16
            }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#f0f4ff" }}>
                🏪 General <span style={{ color: "#4ade80" }}>Store</span>
              </div>
              <div style={{
                fontSize: 11, color: "#22d3ee",
                fontFamily: "monospace", marginTop: 4
              }}>
                {selectedBill.id}
              </div>
              <div style={{ fontSize: 12, color: "#6b7a9e", marginTop: 4 }}>
                {selectedBill.createdAt?.toDate
                  ? selectedBill.createdAt.toDate().toLocaleString("en-IN")
                  : new Date(selectedBill.date).toLocaleString("en-IN")}
              </div>
            </div>

            {/* Customer Info */}
            <div style={{
              background: "#1f2435", borderRadius: 12,
              padding: "12px 16px", marginBottom: 16
            }}>
              <div style={{
                fontSize: 13, color: "#6b7a9e", fontWeight: 600,
                textTransform: "uppercase", letterSpacing: ".06em",
                marginBottom: 8
              }}>
                Customer Details
              </div>
              <div style={{ fontSize: 15, color: "#f0f4ff", marginBottom: 4 }}>
                👤 <strong>{selectedBill.customerName}</strong>
              </div>
              <div style={{ fontSize: 13, color: "#6b7a9e" }}>
                📞 {selectedBill.customerPhone}
              </div>
            </div>

            {/* Items Purchased */}
            <div style={{
              fontSize: 13, color: "#6b7a9e", fontWeight: 600,
              textTransform: "uppercase", letterSpacing: ".06em",
              marginBottom: 10
            }}>
              Items Purchased ({selectedBill.cart?.length})
            </div>

            {selectedBill.cart?.map((item, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: "space-between",
                padding: "10px 0", borderBottom: "1px solid #2a3045"
              }}>
                <div>
                  <div style={{
                    fontSize: 14, fontWeight: 600, color: "#f0f4ff"
                  }}>
                    {item.name}
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7a9e", marginTop: 2 }}>
                    {item.qty} {item.unit} × ₹{item.price}
                  </div>
                </div>
                <div style={{
                  fontFamily: "monospace", fontWeight: 700,
                  color: "#4ade80", fontSize: 14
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
                fontSize: 13, marginBottom: 6, color: "#f0f4ff"
              }}>
                <span>Subtotal</span>
                <span style={{ fontFamily: "monospace" }}>
                  ₹{selectedBill.subtotal?.toFixed(2)}
                </span>
              </div>
              <div style={{
                display: "flex", justifyContent: "space-between",
                fontSize: 13, marginBottom: 6, color: "#f0f4ff"
              }}>
                <span>GST (5%)</span>
                <span style={{ fontFamily: "monospace" }}>
                  ₹{selectedBill.gst?.toFixed(2)}
                </span>
              </div>
              <div style={{
                display: "flex", justifyContent: "space-between",
                fontSize: 18, fontWeight: 700,
                paddingTop: 10, borderTop: "1px solid #2a3045"
              }}>
                <span style={{ color: "#f0f4ff" }}>Grand Total</span>
                <span style={{ color: "#4ade80", fontFamily: "monospace" }}>
                  ₹{selectedBill.total?.toFixed(2)}
                </span>
              </div>
            </div>

            <div style={{
              textAlign: "center", fontSize: 13,
              color: "#6b7a9e", marginBottom: 16
            }}>
              Payment via{" "}
              <strong style={{ color: "#22d3ee" }}>{selectedBill.payMode}</strong>
            </div>

            <button onClick={() => setSelectedBill(null)} style={{
              width: "100%", padding: 13, borderRadius: 12, border: "none",
              background: "#2a3045", color: "#f0f4ff",
              fontWeight: 700, fontSize: 15, cursor: "pointer"
            }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}