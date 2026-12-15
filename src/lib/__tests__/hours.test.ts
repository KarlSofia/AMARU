import { describe, expect, it } from "vitest";
import { groupHours } from "../hours";

describe("groupHours", () => {
  it("agrupa días seguidos con el mismo horario, de martes a lunes", () => {
    const d = (dayOfWeek: number, opensAt: string | null, closesAt: string | null) => ({
      dayOfWeek, isClosed: !opensAt, opensAt, closesAt,
    });
    const week = [d(0, "13:00", "18:00"), d(1, null, null), d(2, "17:00", "00:00"), d(3, "17:00", "00:00"), d(4, "17:00", "00:00"), d(5, "17:00", "02:00"), d(6, "17:00", "02:00")];
    expect(groupHours(week)).toEqual([
      { days: "Martes a jueves", hours: "5:00 p.m. – medianoche" },
      { days: "Viernes y sábado", hours: "5:00 p.m. – 2:00 a.m." },
      { days: "Domingo", hours: "1:00 p.m. – 6:00 p.m." },
      { days: "Lunes", hours: "Cerrado" },
    ]);
  });
});
