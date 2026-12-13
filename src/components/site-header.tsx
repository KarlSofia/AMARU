"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { UserMenu } from "@/components/auth/user-menu";

const NAV = [
  { href: "/#experiencia", label: "Experiencia" },
  { href: "/menu", label: "Menú" },
  { href: "/#horarios", label: "Horarios" },
  { href: "/#ubicacion", label: "Ubicación" },
];

/**
 * Header:
 * - En el inicio flota transparente sobre la portada y, al bajar, se vuelve
 *   oscuro, más delgado y con un filete dorado.
 * - En las demás páginas siempre es sólido.
 * - En celular: logo, Reservar y botón de menú a pantalla completa.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Con el menú abierto: sin scroll de fondo y Escape lo cierra.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const solid = !isHome || scrolled || open;
  const close = () => setOpen(false);

  return (
    <>
      <header
        className={`${isHome ? "fixed" : "sticky"} inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          solid
            ? "bg-ink/90 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.9)] backdrop-blur-md"
            : "bg-gradient-to-b from-ink/70 to-transparent"
        }`}
      >
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 transition-[padding] duration-500 2xl:max-w-7xl ${
            solid ? "py-3 md:py-4" : "py-5 md:py-7"
          }`}
        >
          <Link
            href="/"
            onClick={close}
            className="font-sans text-xl tracking-[0.45em] text-gold md:text-2xl"
            aria-label="Amaru, inicio"
          >
            AMARU
          </Link>

          <nav
            aria-label="Principal"
            className="hidden gap-8 md:flex xl:gap-10"
          >
            {NAV.map((item) => {
              const active =
                !item.href.includes("#") && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`nav-link text-[0.8125rem] uppercase tracking-[0.25em] transition hover:text-gold ${active ? "text-gold" : "text-cream/85"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden md:block">
              <UserMenu />
            </div>
            <Link
              href="/reservar"
              onClick={close}
              className="btn-gold !px-5 !py-2.5 !text-[0.8125rem]"
            >
              Reservar
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              className="relative flex h-10 w-10 items-center justify-center md:hidden"
            >
              <span
                className={`absolute h-px w-6 bg-cream transition duration-300 ${open ? "rotate-45" : "-translate-y-[5px]"}`}
              />
              <span
                className={`absolute h-px w-6 bg-cream transition duration-300 ${open ? "-rotate-45" : "translate-y-[5px]"}`}
              />
            </button>
          </div>
        </div>

        {/* Filete dorado cuando el header es sólido */}
        <div
          className={`h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent transition-opacity duration-500 ${solid ? "opacity-100" : "opacity-0"}`}
          aria-hidden
        />
      </header>

      {/* Menú de celular a pantalla completa (fuera del header: su backdrop-blur
          encerraría a un hijo fixed). Queda debajo de la barra (z-40 < z-50). */}
      <div
        id="menu-movil"
        hidden={!open}
        className="fixed inset-0 z-40 overflow-y-auto bg-ink pt-16 md:hidden"
      >
        <div
          className="grain pointer-events-none absolute inset-0"
          aria-hidden
        />
        <nav
          aria-label="Menú móvil"
          className="relative flex min-h-full flex-col items-center justify-center gap-8 px-6 py-12"
        >
          {NAV.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={close}
              className="menu-in font-display text-4xl text-cream transition hover:text-gold"
              style={{ "--delay": `${i * 70}ms` } as React.CSSProperties}
            >
              {item.label}
            </Link>
          ))}
          <div className="my-2 h-px w-16 bg-gold/50" aria-hidden />
          <UserMenu variant="drawer" onNavigate={close} />
        </nav>
      </div>
    </>
  );
}
