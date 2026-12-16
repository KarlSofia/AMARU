import { describe, expect, it } from "vitest";
import { buildContactMessage, contactWhatsappUrl, formatWhatsappNumber } from "../whatsapp";

describe("buildContactMessage", () => {
  it("incluye fecha y personas solo para grupos y eventos", () => {
    const text = buildContactMessage({
      name: "  Ana López ",
      phone: "81 1234 5678",
      reason: "evento",
      date: "2026-12-18",
      people: "20",
      message: "Queremos celebrar un cumpleaños.",
    });
    expect(text).toBe(
      [
        "¡Hola, Amaru! Les escribo desde su sitio web.",
        "",
        "Nombre: Ana López",
        "Teléfono: 81 1234 5678",
        "Motivo: Evento privado o celebración",
        "Fecha tentativa: viernes, 18 de diciembre",
        "Personas: 20",
        "",
        "Queremos celebrar un cumpleaños.",
      ].join("\n"),
    );
  });

  it("omite fecha y personas en información general", () => {
    const text = buildContactMessage({ name: "Ana", phone: "8112345678", reason: "info", date: "2026-12-18", people: "4", message: "¿Tienen estacionamiento?" });
    expect(text).not.toContain("Fecha tentativa");
    expect(text).not.toContain("Personas");
  });
});

describe("enlace y número", () => {
  it("codifica saltos de línea y acentos", () => {
    expect(contactWhatsappUrl("Hola\nqué tal", "528100000000")).toBe("https://wa.me/528100000000?text=Hola%0Aqu%C3%A9%20tal");
  });
  it("sin número no hay enlace", () => {
    expect(contactWhatsappUrl("Hola", null)).toBeNull();
  });
  it("da formato al número de México", () => {
    expect(formatWhatsappNumber("528183784792")).toBe("+52 81 8378 4792");
  });
});
