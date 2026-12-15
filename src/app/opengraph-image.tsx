import { ImageResponse } from "next/og";

export const alt = "Amaru Restaurant & Bar, San Pedro Garza García";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Imagen que aparece al compartir el enlace (WhatsApp, Facebook, etc.). */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 50% 35%, #3a2a12 0%, #0b0a09 65%)",
          color: "#f3ead8",
        }}
      >
        <div style={{ fontSize: 96, letterSpacing: 40, color: "#d79a2b", paddingLeft: 40 }}>AMARU</div>
        <div style={{ width: 160, height: 2, background: "#d79a2b", margin: "36px 0" }} />
        <div style={{ fontSize: 40 }}>Speakeasy · Cortes a la ceniza · Coctelería de autor</div>
        <div style={{ fontSize: 28, marginTop: 20, color: "#a89f8e", letterSpacing: 6 }}>SAN PEDRO GARZA GARCÍA</div>
      </div>
    ),
    size,
  );
}
