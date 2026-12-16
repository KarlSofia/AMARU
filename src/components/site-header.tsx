"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { UserMenu } from "@/components/auth/user-menu";
import { LEGAL } from "@/lib/legal";

const NAV = [
  { href: "/#experiencia", label: "La experiencia" },
  { href: "/menu", label: "Menú" },
  { href: "/#horarios", label: "Horarios" },
  { href: "/#ubicacion", label: "Ubicación" },
  ...(LEGAL.whatsapp ? [{ href: "/#contacto", label: "Contacto" }] : []),
];

/**
 * Header:
 * - En el inicio flota transparente sobre la portada y, al bajar, se vuelve
 *   oscuro, más delgado y con un filete dorado.
 * - En las demás páginas siempre es sólido.
 * - En celular: logo, Reservar y botón de menú a pantalla completa (modal).
 */
export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Con el menú abierto se comporta como ventana modal: sin scroll de fondo,
  // el contenido de atrás queda "inerte" (el Tab no llega ahí), Escape lo
  // cierra y el foco regresa al botón que lo abrió.
  useEffect(() => {
    if (!open) return;
    const toggle = toggleRef.current;
    const behind = [document.querySelector("main"), document.querySelector("footer")].filter(
      (el): el is HTMLElement => el instanceof HTMLElement,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle?.focus();
    };
    document.documentElement.style.overflow = "hidden";
    behind.forEach((el) => (el.inert = true));
    firstLinkRef.current?.focus();
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = !isHome || scrolled || open;
  const close = () => setOpen(false);

  return (
    <>
      <header
        data-home={isHome || undefined}
        className={`site-header ${isHome ? "fixed" : "sticky"} inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          solid
            ? "bg-ink/90 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md"
            : "bg-gradient-to-b from-ink/70 to-transparent"
        }`}
      >
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 transition-[padding] duration-500 sm:gap-6 sm:px-6 2xl:max-w-7xl ${
            solid ? "py-3 md:py-4" : "py-5 md:py-7"
          }`}
        >
          <Link
            href="/"
            onClick={close}
            className="font-sans text-xl tracking-[0.35em] text-gold sm:tracking-[0.45em] md:text-2xl"
            aria-label="Amaru, inicio"
          >
            AMARU
          </Link>

          <nav aria-label="Principal" className="hidden gap-5 lg:flex xl:gap-10">
            {NAV.map((item) => {
              const active = !item.href.includes("#") && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`nav-link whitespace-nowrap text-[0.875rem] uppercase tracking-[0.16em] transition xl:tracking-[0.22em] hover:text-gold ${
                    active ? "text-gold" : "text-cream/85"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 lg:gap-5 xl:gap-6">
            <div className="hidden lg:block">
              <UserMenu />
            </div>
            {/* En pantallas de menos de 360 px no cabe: queda dentro del menú */}
            <Link
              href="/reservar"
              onClick={close}
              className="btn-gold !px-4 !py-2.5 !text-[0.8125rem] !tracking-[0.15em] max-[359px]:hidden sm:!px-5 sm:!tracking-[0.2em]"
            >
              Reservar
            </Link>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              className="relative -mr-2 flex h-11 w-11 shrink-0 items-center justify-center lg:hidden"
            >
              <span
                className={`absolute h-px w-6 bg-cream transition duration-300 forced-colors:bg-[CanvasText] ${
                  open ? "rotate-45" : "-translate-y-[5px]"
                }`}
              />
              <span
                className={`absolute h-px w-6 bg-cream transition duration-300 forced-colors:bg-[CanvasText] ${
                  open ? "-rotate-45" : "translate-y-[5px]"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Filete dorado cuando el header es sólido */}
        <div
          className={`h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent transition-opacity duration-500 ${
            solid ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden
        />
      </header>

      {/* Menú de celular a pantalla completa (fuera del header: su backdrop-blur
          encerraría a un hijo fixed). Queda debajo de la barra (z-40 < z-50). */}
      <div id="menu-movil" hidden={!open} className="fixed inset-0 z-40 overflow-y-auto bg-ink pt-16 lg:hidden">
        <nav aria-label="Menú móvil" className="relative flex min-h-full flex-col items-center justify-center gap-6 px-6 py-12">
          {NAV.map((item, i) => (
            <Link
              key={item.href}
              ref={i === 0 ? firstLinkRef : undefined}
              href={item.href}
              onClick={close}
              className="menu-in inline-flex min-h-11 items-center font-display text-4xl text-cream transition hover:text-gold"
              style={{ "--delay": `${i * 70}ms` } as React.CSSProperties}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/reservar" onClick={close} className="btn-gold mt-2">
            Reservar mesa
          </Link>
          <div className="my-2 h-px w-16 bg-gold/50" aria-hidden />
          <UserMenu variant="drawer" onNavigate={close} />
        </nav>
      </div>
    </>
  );
}
