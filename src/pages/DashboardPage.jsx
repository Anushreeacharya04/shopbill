import { useBills } from "../hooks/useBills";
import { useProducts } from "../hooks/useProducts";

export default function DashboardPage() {
  const { bills } = useBills();
  const { products } = useProducts();

  const today = new Date().toDateString();
  const todayBills = bills.filter(b => {
    const d = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.date);
    return d.toDateString() === today;
  });

  const revenue = todayBills.reduce((s, b) => s + (b.total || 0), 0);
  const avg     = todayBills.length ? revenue / todayBills.length : 0;

  const itemCounts = {};
  bills.forEach(b =>
    b.cart?.forEach(c => {
      itemCounts[c.name] = (itemCounts[c.name] || 0) + c.qty;
    })
  );
  const topItems = Object.entries(itemCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  // Group bills by date
  const billsByDate = {};
  bills.forEach(b => {
    const d = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.date);
    const dateStr = d.toLocaleDateString("en-IN", {
      weekday: "short", day: "numeric", month: "short", year: "numeric"
    });
    if (!billsByDate[dateStr]) billsByDate[dateStr] = [];
    billsByDate[dateStr].push(b);
  });

  // Remove today from date-wise history
  const todayStr = new Date().toLocaleDateString("en-IN", {
    weekday: "short", day: "numeric", month: "short", year: "numeric"
  });
  const pastDates = Object.keys(billsByDate).filter(d => d !== todayStr);

  const statCards = [
    { label: "Today Revenue", value: `₹${revenue.toFixed(0)}`, color: "#4ade80" },
    { label: "Today Bills",   value: todayBills.length,         color: "#22d3ee" },
    { label: "Avg Bill",      value: `₹${avg.toFixed(0)}`,      color: "#f97316" },
    { label: "Products",      value: products.length,           color: "#f43f5e" },
  ];

  return (
    <div style={{ padding: 16, paddingBottom: 100 }}>

      {/* Today Stats */}
      <div style={{
        fontSize: 13, fontWeight: 700, color: "#6b7a9e",
        textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 12
      }}>
        Today's Overview
      </div>

      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr",
        gap: 10, marginBottom: 16
      }}>
        {statCards.map(s => (
          <div key={s.label} style={{
            background: "#181c27", border: "1px solid #2a3045",
            borderRadius: 14, padding: 16
          }}>
            <div style={{
              fontSize: 11, color: "#6b7a9e", fontWeight: 600,
              textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 8
            }}>
              {s.label}
            </div>
            <div style={{
              fontFamily: "monospace", fontSize: 22,
              fontWeight: 700, color: s.color
            }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Top Selling Items */}
      <div style={{
        background: "#181c27", border: "1px solid #2a3045",
        borderRadius: 14, padding: 16, marginBottom: 16
      }}>
        <div style={{
          fontSize: 13, fontWeight: 700, color: "#6b7a9e",
          textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 12
        }}>
          🏆 Top Selling Items
        </div>
        {topItems.length === 0 ? (
          <div style={{ color: "#6b7a9e", textAlign: "center", padding: 20 }}>
            No sales data yet.
          </div>
        ) : (
          topItems.map(([name, qty], i) => (
            <div key={name} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 0", borderBottom: "1px solid #2a3045"
            }}>
              <span style={{
                fontFamily: "monospace", color: "#6b7a9e", minWidth: 24
              }}>#{i + 1}</span>
              <span style={{ flex: 1, fontSize: 14, color: "#f0f4ff" }}>
                {name}
              </span>
              <span style={{
                fontFamily: "monospace", color: "#22d3ee", fontWeight: 600
              }}>
                {qty} sold
              </span>
            </div>
          ))
        )}
      </div>

      {/* Previous Days History */}
      <div style={{
        fontSize: 13, fontWeight: 700, color: "#6b7a9e",
        textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 12
      }}>
        📅 Previous Days History
      </div>

      {pastDates.length === 0 ? (
        <div style={{
          background: "#181c27", border: "1px solid #2a3045",
          borderRadius: 14, padding: 24, textAlign: "center", color: "#6b7a9e"
        }}>
          No previous days data yet.
        </div>
      ) : (
        pastDates.map(dateStr => {
          const dayBills = billsByDate[dateStr];
          const dayRevenue = dayBills.reduce((s, b) => s + (b.total || 0), 0);
          const dayItems  = dayBills.reduce((s, b) => s + (b.cart?.length || 0), 0);
          return (
            <div key={dateStr} style={{
              background: "#181c27", border: "1px solid #2a3045",
              borderRadius: 14, padding: 16, marginBottom: 12
            }}>
              {/* Date Header */}
              <div style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", marginBottom: 12
              }}>
                <div style={{
                  fontSize: 14, fontWeight: 700, color: "#22d3ee"
                }}>
                  📅 {dateStr}
                </div>
                <div style={{
                  fontFamily: "monospace", fontSize: 16,
                  fontWeight: 700, color: "#4ade80"
                }}>
                  ₹{dayRevenue.toFixed(2)}
                </div>
              </div>

              {/* Day Summary */}
              <div style={{
                display: "flex", gap: 10, marginBottom: 12
              }}>
                <div style={{
                  flex: 1, background: "#1f2435", borderRadius: 10,
                  padding: "8px 12px", textAlign: "center"
                }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#4ade80" }}>
                    {dayBills.length}
                  </div>
                  <div style={{ fontSize: 11, color: "#6b7a9e" }}>Bills</div>
                </div>
                <div style={{
                  flex: 1, background: "#1f2435", borderRadius: 10,
                  padding: "8px 12px", textAlign: "center"
                }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#22d3ee" }}>
                    {dayItems}
                  </div>
                  <div style={{ fontSize: 11, color: "#6b7a9e" }}>Items Sold</div>
                </div>
                <div style={{
                  flex: 1, background: "#1f2435", borderRadius: 10,
                  padding: "8px 12px", textAlign: "center"
                }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#f97316" }}>
                    ₹{(dayRevenue / dayBills.length).toFixed(0)}
                  </div>
                  <div style={{ fontSize: 11, color: "#6b7a9e" }}>Avg Bill</div>
                </div>
              </div>

              {/* Each Bill of that day */}
              {dayBills.map(b => (
                <div key={b.id} style={{
                  borderTop: "1px solid #2a3045",
                  paddingTop: 10, marginTop: 10
                }}>
                  <div style={{
                    display: "flex", justifyContent: "space-between",
                    marginBottom: 4
                  }}>
                    <div>
                      <div style={{ fontSize: 13, color: "#f0f4ff", fontWeight: 600 }}>
                        👤 {b.customerName || "Walk-in Customer"}
                      </div>
                      <div style={{ fontSize: 11, color: "#6b7a9e" }}>
                        📞 {b.customerPhone || "-"} · 💳 {b.payMode}
                      </div>
                    </div>
                    <div style={{
                      fontFamily: "monospace", color: "#4ade80",
                      fontWeight: 700, fontSize: 15
                    }}>
                      ₹{b.total?.toFixed(2)}
                    </div>
                  </div>
                  {/* Items in this bill */}
                  <div style={{
                    background: "#1f2435", borderRadius: 8,
                    padding: "8px 12px", marginTop: 6
                  }}>
                    {b.cart?.map((item, i) => (
                      <div key={i} style={{
                        display: "flex", justifyContent: "space-between",
                        fontSize: 12, color: "#6b7a9e", marginBottom: 3
                      }}>
                        <span>{item.name} × {item.qty}</span>
                        <span style={{ color: "#f0f4ff" }}>
                          ₹{(item.qty * item.price).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          );
        })
      )}
    </div>
  );
}