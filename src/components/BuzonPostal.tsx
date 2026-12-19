"use client";

import {
  AlertCircle,
  Clock,
  Inbox,
  MailOpen,
  MapPin,
  RefreshCw,
  Snowflake,
  Sparkles,
} from "lucide-react";
import type { RegistroCarta } from "@/lib/santa";
import { PostalSanta } from "./PostalSanta";

export type PestanaBuzon = "postal" | "recientes";

interface BuzonPostalProps {
  pestanaActiva: PestanaBuzon;
  onCambiarPestana: (pestana: PestanaBuzon) => void;
  enviando: boolean;
  cargandoRecientes: boolean;
  errorRecientes: string | null;
  onReintentarRecientes: () => void;
  errorPostal: string | null;
  postalActiva: RegistroCarta | null;
  cartasRecientes: RegistroCarta[];
  onSeleccionarCarta: (registro: RegistroCarta) => void;
}

function formatearHoraCorta(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "Reciente";
  }
}

export function BuzonPostal({
  pestanaActiva,
  onCambiarPestana,
  enviando,
  cargandoRecientes,
  errorRecientes,
  onReintentarRecientes,
  errorPostal,
  postalActiva,
  cartasRecientes,
  onSeleccionarCarta,
}: BuzonPostalProps) {
  return (
    <section
      aria-labelledby="titulo-buzon"
      className="flex flex-col rounded-3xl border border-border-warm bg-ivory p-5 shadow-[0_14px_36px_-20px_rgba(41,33,27,0.28)] sm:p-7"
    >
      <div className="mb-5 flex flex-col gap-4 border-b border-border-warm/80 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pine/10 px-3 py-1 text-xs font-semibold tracking-wide text-pine">
            <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
            Buzón Postal Navideño
          </span>
          <h2
            id="titulo-buzon"
            className="mt-2 font-serif text-2xl font-bold text-ink sm:text-[1.7rem]"
          >
            Correo del Polo Norte
          </h2>
        </div>

        {/* Pestañas */}
        <div
          role="tablist"
          aria-label="Secciones del buzón postal"
          className="inline-flex rounded-2xl border border-border-warm bg-parchment p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={pestanaActiva === "postal"}
            onClick={() => onCambiarPestana("postal")}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${
              pestanaActiva === "postal"
                ? "bg-crimson text-white shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <MailOpen className="h-4 w-4" aria-hidden="true" />
            Postal de Santa
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={pestanaActiva === "recientes"}
            onClick={() => onCambiarPestana("recientes")}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:flex-none sm:text-sm ${
              pestanaActiva === "recientes"
                ? "bg-pine text-white shadow-xs"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            Cartas recientes
            <span
              className={`ml-0.5 inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                pestanaActiva === "recientes"
                  ? "bg-white/20 text-white"
                  : "bg-border-warm/80 text-ink"
              }`}
            >
              {cartasRecientes.length}
            </span>
          </button>
        </div>
      </div>

      {/* Contenido de pestaña: Postal de Santa */}
      {pestanaActiva === "postal" && (
        <div
          role="tabpanel"
          aria-label="Postal de Santa"
          className="flex-1 space-y-4"
        >
          {enviando ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-crimson/35 bg-parchment/75 px-6 py-12 text-center"
            >
              <div className="animate-float-slow flex h-16 w-16 items-center justify-center rounded-2xl bg-crimson text-white shadow-lg shadow-crimson/20">
                <Snowflake
                  className="h-8 w-8 animate-spin"
                  style={{ animationDuration: "5s" }}
                  aria-hidden="true"
                />
              </div>
              <p className="mt-5 font-serif text-xl font-bold text-ink">
                Santa está escribiendo tu respuesta...
              </p>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">
                Los duendes están procesando tu carta en el taller tecnológico
                mientras calibran los motores del trineo.
              </p>
              <div className="mt-6 flex items-center gap-2">
                <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-crimson [animation-delay:-0.3s]" />
                <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-gold [animation-delay:-0.15s]" />
                <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-pine" />
              </div>
            </div>
          ) : (
            <>
              {errorPostal && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-2xl border border-crimson/30 bg-crimson/5 p-4 text-left"
                >
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-crimson"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="font-serif text-sm font-bold text-crimson">
                      Interferencia navideña en el Polo Norte
                    </p>
                    <p className="text-sm leading-relaxed text-ink">
                      {errorPostal}
                    </p>
                  </div>
                </div>
              )}

              {postalActiva ? (
                <PostalSanta registro={postalActiva} />
              ) : !errorPostal ? (
                <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-border-warm bg-parchment/60 px-6 py-12 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pine/10 text-pine">
                    <Sparkles className="h-8 w-8" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-bold text-ink">
                    Tu postal de Santa aparecerá aquí
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
                    Escribe tu carta en el panel izquierdo o elige una
                    sugerencia rápida. Al enviarla, Santa te responderá desde su
                    taller tecnológico en una postal sellada del Polo Norte.
                  </p>
                </div>
              ) : null}
            </>
          )}
        </div>
      )}

      {/* Contenido de pestaña: Cartas recientes */}
      {pestanaActiva === "recientes" && (
        <div role="tabpanel" aria-label="Cartas recientes" className="flex-1">
          {cargandoRecientes ? (
            <div className="space-y-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-2xl border border-border-warm bg-parchment/70"
                />
              ))}
            </div>
          ) : errorRecientes ? (
            <div
              role="alert"
              className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-crimson/35 bg-crimson/5 px-6 py-12 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-crimson/10 text-crimson">
                <AlertCircle className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-crimson">
                No pudimos abrir el archivo del Polo Norte
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-ink">
                {errorRecientes}
              </p>
              <button
                type="button"
                onClick={onReintentarRecientes}
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-pine px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-pine/90 focus:outline-none focus:ring-2 focus:ring-pine/30"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Reintentar
              </button>
            </div>
          ) : cartasRecientes.length === 0 ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-border-warm bg-parchment/60 px-6 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold/10 text-gold">
                <Inbox className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-serif text-lg font-bold text-ink">
                El buzón espera la primera carta
              </h3>
              <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-muted">
                Todavía no hay cartas guardadas en la nube. ¡Anímate a ser la
                primera persona en escribirle a Santa!
              </p>
            </div>
          ) : (
            <ul className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
              {cartasRecientes.map((item) => {
                const esActiva = postalActiva?.id === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSeleccionarCarta(item)}
                      className={`w-full cursor-pointer rounded-2xl border p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-pine/30 ${
                        esActiva
                          ? "border-crimson/45 bg-crimson/5 shadow-xs"
                          : "border-border-warm bg-parchment/55 hover:border-pine/40 hover:bg-white"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif text-base font-bold text-ink">
                            {item.nombre}
                          </span>
                          {item.ciudad && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-pine/10 px-2.5 py-0.5 text-xs font-medium text-pine">
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              {item.ciudad}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-medium text-ink-muted">
                          {formatearHoraCorta(item.fechaCreacion)}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                        “{item.carta}”
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2 text-xs font-semibold">
                        <span className="text-gold">
                          {item.respuesta.sello}
                        </span>
                        <span className="text-crimson underline-offset-2 hover:underline">
                          Abrir postal de Santa →
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
