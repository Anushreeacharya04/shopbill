import jsPDF from "jspdf";

export function generatePDF(bill) {
  const doc = new jsPDF({ unit: "mm", format: "a5" });
  const W = doc.internal.pageSize.getWidth();
  let y = 15;

  // Store Header
  doc.setFontSize(20); doc.setFont("helvetica", "bold");
  doc.text("General Store", W / 2, y, { align: "center" }); y += 8;

  doc.setFontSize(9); doc.setFont("helvetica", "normal");
  doc.text(`Bill No: ${bill.id}`, W / 2, y, { align: "center" }); y += 5;
  doc.text(new Date(bill.date).toLocaleString("en-IN"), W / 2, y, { align: "center" }); y += 8;

  // Divider
  doc.setLineWidth(0.3);
  doc.line(10, y, W - 10, y); y += 6;

  // Items Header
  doc.setFontSize(10); doc.setFont("helvetica", "bold");
  doc.text("Item", 12, y);
  doc.text("Qty", 90, y);
  doc.text("Amount", W - 12, y, { align: "right" }); y += 5;
  doc.setFont("helvetica", "normal");

  // Items List
  bill.cart.forEach(item => {
    const name = item.name.length > 28
      ? item.name.slice(0, 28) + "..."
      : item.name;
    doc.text(name, 12, y);
    doc.text(`${item.qty}x₹${item.price}`, 90, y);
    doc.text(`₹${(item.qty * item.price).toFixed(2)}`, W - 12, y, { align: "right" });
    y += 6;
  });

  // Totals
  y += 2;
  doc.line(10, y, W - 10, y); y += 6;
  doc.text("Subtotal", 12, y);
  doc.text(`₹${bill.subtotal.toFixed(2)}`, W - 12, y, { align: "right" }); y += 6;
  doc.text("GST (5%)", 12, y);
  doc.text(`₹${bill.gst.toFixed(2)}`, W - 12, y, { align: "right" }); y += 6;

  doc.setFont("helvetica", "bold"); doc.setFontSize(12);
  doc.text("GRAND TOTAL", 12, y);
  doc.text(`₹${bill.total.toFixed(2)}`, W - 12, y, { align: "right" }); y += 8;

  // Footer
  doc.setFont("helvetica", "normal"); doc.setFontSize(9);
  doc.text(`Payment: ${bill.payMode}`, W / 2, y, { align: "center" }); y += 6;
  doc.line(10, y, W - 10, y); y += 6;
  doc.text("Thank you for shopping with us!", W / 2, y, { align: "center" });

  // Save
  doc.save(`ShopBill-${bill.id}.pdf`);
}