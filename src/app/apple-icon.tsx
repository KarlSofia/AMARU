import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Icono para "Agregar a pantalla de inicio" en iPhone: arco dorado con la A. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "flex-end", justifyContent: "center", background: "#0b0a09" }}>
        <div
          style={{
            width: 96,
            height: 132,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "6px solid #d79a2b",
            borderBottom: "none",
            borderRadius: "48px 48px 0 0",
            color: "#e9b75a",
            fontSize: 64,
            paddingTop: 20,
          }}
        >
          A
        </div>
      </div>
    ),
    size,
  );
}
