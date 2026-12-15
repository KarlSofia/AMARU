"use client";

import { useEffect, useRef } from "react";

type Props = {
  children: React.ReactNode;
  className?: string;
  /** Retraso en ms, para que varios elementos aparezcan uno tras otro. */
  delay?: number;
  as?: "div" | "li" | "article" | "figure";
};

/**
 * Aparece con un desvanecido suave cuando entra en pantalla (una sola vez).
 * Los estilos están en globals.css (.reveal) y respetan "reducir movimiento".
 * Solo se oculta desde JavaScript y solo si está debajo de la pantalla: si el
 * JS no carga, o el elemento ya se ve al abrir la página, nunca queda invisible.
 */
export function Reveal({ children, className = "", delay = 0, as: Tag = "div" }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || el.classList.contains("is-visible")) return;
    // Next conserva la página al ir a otra y regresar (el efecto vuelve a correr
    // con el elemento ya armado). Si al volver ya está en pantalla o arriba,
    // se muestra de inmediato en vez de quedar oculto.
    if (el.getBoundingClientRect().top < window.innerHeight) {
      el.classList.remove("reveal-armed");
      return;
    }
    el.classList.add("reveal-armed");
    const observer = new IntersectionObserver(
      ([entry]) => {
        // También si ya quedó arriba (scroll rápido o salto a un ancla).
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          el.classList.add("is-visible");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`reveal ${className}`}
      style={delay ? ({ "--delay": `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
