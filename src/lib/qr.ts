import QRCode from "qrcode";

export async function toQrDataUrl(value: string) {
  return QRCode.toDataURL(value, {
    margin: 1,
    width: 720,
    color: {
      dark: "#090a0f",
      light: "#f7fbff",
    },
  });
}
