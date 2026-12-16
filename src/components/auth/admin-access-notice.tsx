/** Aviso en el login cuando se viene del panel: acceso solo para personal autorizado. */
export function AdminAccessNotice() {
  return (
    <div className="mb-8 flex gap-4 rounded-2xl border border-gold/40 bg-gold/5 p-5">
      <svg viewBox="0 0 24 24" className="mt-0.5 h-6 w-6 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <rect x="5" y="10.5" width="14" height="10" rx="2" />
        <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
        <path d="M12 14.5v2.5" strokeLinecap="round" />
      </svg>
      <div>
        <p className="eyebrow">Acceso restringido</p>
        <p className="mt-2 text-cream/85">
          El panel de administración es solo para el personal autorizado de Amaru. Inicia sesión con tu cuenta de
          administrador.
        </p>
      </div>
    </div>
  );
}
