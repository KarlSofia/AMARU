"use client";

import { useRef } from "react";

type Select = { name: string; label: string; value: string; options: { value: string; label: string }[]; className?: string };

/**
 * Buscador + filtros del panel. Es un formulario GET (funciona sin JavaScript);
 * los selectores se aplican al momento de cambiarlos.
 */
export function FilterForm({
  action,
  q,
  placeholder,
  selects = [],
  hidden = {},
  dates = [],
}: {
  action: string;
  q?: string;
  placeholder?: string;
  selects?: Select[];
  /** Filtros que se conservan al buscar (p. ej. el estado elegido). */
  hidden?: Record<string, string>;
  dates?: { name: string; label: string; value: string }[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const submit = () => formRef.current?.requestSubmit();
  return (
    <form ref={formRef} action={action} className="flex flex-wrap items-end gap-3" role="search">
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      {q !== undefined && (
        <div className="min-w-[14rem] flex-1">
          <label htmlFor="q" className="field-label">Buscar</label>
          <input id="q" name="q" type="search" defaultValue={q} placeholder={placeholder} className="field-input !py-2.5" />
        </div>
      )}
      {selects.map((sel) => (
        <div key={sel.name} className={sel.className ?? "w-full sm:w-48"}>
          <label htmlFor={`f-${sel.name}`} className="field-label">{sel.label}</label>
          <select id={`f-${sel.name}`} name={sel.name} defaultValue={sel.value} onChange={submit} className="field-input !py-2.5">
            {sel.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      ))}
      {dates.map((d) => (
        <div key={d.name} className="w-full sm:w-44">
          <label htmlFor={`f-${d.name}`} className="field-label">{d.label}</label>
          <input id={`f-${d.name}`} name={d.name} type="date" defaultValue={d.value} onChange={submit} className="field-input !py-2.5" />
        </div>
      ))}
      <button type="submit" className="btn-ghost !px-5 !py-2.5 text-xs">Buscar</button>
    </form>
  );
}
