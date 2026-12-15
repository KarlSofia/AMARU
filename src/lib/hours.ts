const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export function dayName(day: number) {
  return DAYS[day] ?? "";
}

/** "17:00" -> "5:00 p.m." ; "00:00" -> "medianoche" (evita la confusión de "12:00 a.m.") */
export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  if (h === 0 && m === 0) return "medianoche";
  const suffix = h < 12 ? "a.m." : "p.m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Ordena de martes a lunes, como se lee un horario de restaurante. */
export function weekOrder<T extends { dayOfWeek: number }>(days: T[]) {
  const order = [2, 3, 4, 5, 6, 0, 1];
  return [...days].sort((a, b) => order.indexOf(a.dayOfWeek) - order.indexOf(b.dayOfWeek));
}

type DayLike = { dayOfWeek: number; isClosed: boolean; opensAt: string | null; closesAt: string | null };

/**
 * Agrupa días seguidos con el mismo horario (de martes a lunes):
 * [{ days: "Martes a jueves", hours: "5:00 p.m. – medianoche" }, { days: "Lunes", hours: "Cerrado" }]
 */
export function groupHours(days: DayLike[]) {
  const text = (d: DayLike) =>
    d.isClosed || !d.opensAt || !d.closesAt ? "Cerrado" : `${formatTime(d.opensAt)} – ${formatTime(d.closesAt)}`;
  const groups: { first: number; last: number; count: number; hours: string }[] = [];
  for (const d of weekOrder(days)) {
    const prev = groups.at(-1);
    if (prev && prev.hours === text(d)) {
      prev.last = d.dayOfWeek;
      prev.count++;
    } else groups.push({ first: d.dayOfWeek, last: d.dayOfWeek, count: 1, hours: text(d) });
  }
  return groups.map((g) => ({
    days:
      g.count === 1
        ? DAYS[g.first]
        : `${DAYS[g.first]} ${g.count === 2 ? "y" : "a"} ${DAYS[g.last].toLowerCase()}`,
    hours: g.hours,
  }));
}
