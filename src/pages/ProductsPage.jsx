import { useState } from "react";
import { useProducts } from "../hooks/useProducts";

export default function ProductsPage() {
  const { products, loading, add, del } = useProducts();
  const [name, setName]         = useState("");
  const [price, setPrice]       = useState("");
  const [unit, setUnit]         = useState("piece");
  const [category, setCategory] = useState("General");
  const [stock, setStock]       = useState("100");
  const [search, setSearch]     = useState("");

  const handleAdd = async () => {
    if (!name || !price) return alert("Enter product name and price!");
    await add({
      name, price: parseFloat(price),
      unit, category, stock: parseInt(stock) || 100
    });
    setName(""); setPrice(""); setStock("100");
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div style={{ padding: 40, textAlign: "center", color: "#6b7a9e" }}>
      Loading...
    </div>
  );

  return (
    <div style={{ padding: 16, paddingBottom: 100 }}>

      {/* Add Product Form */}
      <div style={{
        background: "#181c27", border: "1px solid #2a3045",
        borderRadius: 16, padding: 16, marginBottom: 16
      }}>
        <div style={{
          fontSize: 13, fontWeight: 700, color: "#6b7a9e",
          textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 12
        }}>
          Add New Product
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={{
            fontSize: 12, color: "#6b7a9e", fontWeight: 600,
            display: "block", marginBottom: 5
          }}>Product Name</label>
          <input type="text" value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Tata Salt 1kg"
            style={{
              width: "100%", padding: "11px 14px", borderRadius: 10,
              border: "1.5px solid #2a3045", background: "#0f1117",
              color: "#f0f4ff", fontSize: 14, outline: "none",
              boxSizing: "border-box"
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <div style={{ flex: 1 }}>
            <label style={{
              fontSize: 12, color: "#6b7a9e", fontWeight: 600,
              display: "block", marginBottom: 5
            }}>Price (₹)</label>
            <input type="number" value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="0.00"
              style={{
                width: "100%", padding: "11px 14px", borderRadius: 10,
                border: "1.5px solid #2a3045", background: "#0f1117",
                color: "#f0f4ff", fontSize: 14, outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{
              fontSize: 12, color: "#6b7a9e", fontWeight: 600,
              display: "block", marginBottom: 5
            }}>Stock Qty</label>
            <input type="number" value={stock}
              onChange={e => setStock(e.target.value)}
              placeholder="100"
              style={{
                width: "100%", padding: "11px 14px", borderRadius: 10,
                border: "1.5px solid #2a3045", background: "#0f1117",
                color: "#f0f4ff", fontSize: 14, outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
          <div style={{ flex: 1 }}>
            <label style={{
              fontSize: 12, color: "#6b7a9e", fontWeight: 600,
              display: "block", marginBottom: 5
            }}>Unit</label>
            <select value={unit} onChange={e => setUnit(e.target.value)}
              style={{
                width: "100%", padding: "11px 14px", borderRadius: 10,
                border: "1.5px solid #2a3045", background: "#0f1117",
                color: "#f0f4ff", fontSize: 14, outline: "none"
              }}>
              {["piece","kg","g","litre","ml","pack","dozen"].map(u =>
                <option key={u}>{u}</option>
              )}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{
              fontSize: 12, color: "#6b7a9e", fontWeight: 600,
              display: "block", marginBottom: 5
            }}>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)}
              style={{
                width: "100%", padding: "11px 14px", borderRadius: 10,
                border: "1.5px solid #2a3045", background: "#0f1117",
                color: "#f0f4ff", fontSize: 14, outline: "none"
              }}>
              {["Rice & Grains","Oil & Ghee","Spices","Dairy","Biscuits",
                "Instant Food","Beverages","Personal Care","Cleaning",
                "Household","Vegetables","Fruits","General"].map(c =>
                <option key={c}>{c}</option>
              )}
            </select>
          </div>
        </div>
        <button onClick={handleAdd} style={{
          width: "100%", padding: 13, borderRadius: 12, border: "none",
          background: "#22d3ee", color: "#000", fontWeight: 700,
          fontSize: 15, cursor: "pointer"
        }}>
          + Add Product
        </button>
      </div>

      {/* Search Bar */}
      <input
        type="text"
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="🔍 Search products or category..."
        style={{
          width: "100%", padding: "12px 16px", borderRadius: 12,
          border: "1.5px solid #2a3045", background: "#181c27",
          color: "#f0f4ff", fontSize: 14, outline: "none",
          boxSizing: "border-box", marginBottom: 12
        }}
      />

      {/* Product Count */}
      <div style={{
        fontSize: 13, fontWeight: 700, color: "#6b7a9e",
        textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 12
      }}>
        Catalog ({filtered.length} items)
      </div>

      {/* Product Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {filtered.map(p => (
          <div key={p.id} style={{
            background: "#181c27", border: "1px solid #2a3045",
            borderRadius: 14, padding: 14, position: "relative"
          }}>
            <button onClick={() => del(p.id)} style={{
              position: "absolute", top: 8, right: 8,
              background: "rgba(244,63,94,.15)", border: "none",
              borderRadius: 6, color: "#f43f5e", fontSize: 12,
              padding: "3px 7px", cursor: "pointer"
            }}>✕</button>
            <div style={{
              fontSize: 13, fontWeight: 600, marginBottom: 4,
              paddingRight: 24, color: "#f0f4ff"
            }}>{p.name}</div>
            <div style={{
              fontSize: 17, fontWeight: 700,
              color: "#4ade80", fontFamily: "monospace"
            }}>₹{p.price}</div>
            <div style={{ fontSize: 11, color: "#6b7a9e" }}>
              per {p.unit}
            </div>
            {/* Stock indicator */}
            <div style={{
              fontSize: 11, marginTop: 4,
              color: p.stock <= 10 ? "#f43f5e" : "#4ade80",
              fontWeight: 600
            }}>
              {p.stock <= 10 ? "⚠️" : "✅"} Stock: {p.stock}
            </div>
            <div style={{
              fontSize: 10, marginTop: 4, background: "#1f2435",
              borderRadius: 4, padding: "2px 6px",
              display: "inline-block", color: "#6b7a9e"
            }}>{p.category}</div>
          </div>
        ))}
      </div>
    </div>
  );
}