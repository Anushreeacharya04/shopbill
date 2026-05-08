import { Html5QrcodeScanner } from "html5-qrcode";

export function startScanner(elementId, onSuccess) {
  const scanner = new Html5QrcodeScanner(
    elementId,
    {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      rememberLastUsedCamera: true,
    },
    false
  );

  scanner.render(
    (decodedText) => {
      onSuccess(decodedText);
    },
    (error) => {
      console.warn("Scan error:", error);
    }
  );

  return scanner; // call scanner.clear() to stop scanning
}