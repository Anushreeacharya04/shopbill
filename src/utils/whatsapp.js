export function shareOnWhatsApp(bill) {
  let msg = `🧾 *General Store — Receipt*\n`;
  msg += `Bill No: ${bill.id}\n`;
  msg += `Date: ${new Date(bill.date).toLocaleString("en-IN")}\n`;
  msg += `─────────────────────\n`;
  msg += `*Items:*\n`;
  bill.cart.forEach(i => {
    msg += `• ${i.name}\n  ${i.qty} × ₹${i.price} = ₹${(i.qty * i.price).toFixed(2)}\n`;
  });
  msg += `─────────────────────\n`;
  msg += `Subtotal : ₹${bill.subtotal.toFixed(2)}\n`;
  msg += `GST (5%) : ₹${bill.gst.toFixed(2)}\n`;
  msg += `*Total   : ₹${bill.total.toFixed(2)}*\n`;
  msg += `Payment  : ${bill.payMode}\n`;
  msg += `─────────────────────\n`;
  msg += `Thank you! Come again 🙏`;
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
}

export function shareOnSMS(bill) {
  let msg = `General Store Receipt\n`;
  msg += `Bill: ${bill.id}\n`;
  msg += `Customer: ${bill.customerName}\n`;
  msg += `Items:\n`;
  bill.cart.forEach(i => {
    msg += `${i.name} x${i.qty} = Rs.${(i.qty * i.price).toFixed(2)}\n`;
  });
  msg += `Total: Rs.${bill.total.toFixed(2)}\n`;
  msg += `Payment: ${bill.payMode}\n`;
  msg += `Thank you!`;

  // Opens default SMS app with message pre-filled
  // On mobile: sms:+91XXXXXXXXXX?body=message
  const phone = bill.customerPhone ? `+91${bill.customerPhone}` : "";
  window.open(`sms:${phone}?body=${encodeURIComponent(msg)}`, "_blank");
}