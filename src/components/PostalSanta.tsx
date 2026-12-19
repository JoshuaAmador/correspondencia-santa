import { Cpu, MapPin, Snowflake, Sparkles, Stamp } from "lucide-react";
import type { RegistroCarta } from "@/lib/santa";

interface PostalSantaProps {
  registro: RegistroCarta;
}

function formatearFechaPostal(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "Diciembre";
  }
}

export function PostalSanta({ registro }: PostalSantaProps) {
  const { nombre, ciudad, carta, respuesta, fechaCreacion } = registro;
  const esRespuestaGemini = respuesta.origen === "gemini" || !respuesta.saludo;
  const parrafos = respuesta.textoCompleto
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article
      aria-label={`Postal de Santa para ${nombre}`}
      className="animate-fade-in-up airmail-border rounded-3xl p-2 shadow-[0_18px_40px_-22px_rgba(41,33,27,0.35)]"
    >
      <div className="postcard-paper rounded-[1.15rem] border border-border-warm/90 p-5 sm:p-7">
        {/* Encabezado postal con matasellos y estampilla */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-border-warm pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-pine">
              <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              Correo Aéreo • Polo Norte
            </div>
            <p className="text-xs font-medium text-ink-muted">
              Matasellos{" "}
              <span className="font-mono font-semibold text-ink">
                {respuesta.codigoPostal}
              </span>{" "}
              · {formatearFechaPostal(fechaCreacion)}
            </p>
          </div>

          {/* Estampilla navideña */}
          <div className="flex items-center gap-2.5 rounded-xl border-2 border-dashed border-crimson/55 bg-crimson/5 px-3 py-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-crimson text-white shadow-xs">
              {esRespuestaGemini ? (
                <Cpu className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Snowflake className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div className="text-right">
              <p className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-wider text-crimson">
                <Stamp className="h-3 w-3" aria-hidden="true" />
                Sello Oficial
              </p>
              <p className="text-xs font-semibold text-ink">
                {respuesta.sello}
              </p>
            </div>
          </div>
        </div>

        {/* Destinatario */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-muted">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pine/10 px-3 py-1 text-pine">
            Para: {nombre}
          </span>
          {ciudad && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold/10 px-3 py-1 text-gold">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              {ciudad}
            </span>
          )}
        </div>

        {/* Cuerpo de la respuesta de Santa */}
        {esRespuestaGemini ? (
          <div className="mt-5 space-y-4 font-serif text-ink">
            {parrafos.map((parrafo, index) => (
              <p
                key={index}
                className="text-[0.98rem] leading-7 text-ink sm:text-base sm:leading-relaxed"
              >
                {parrafo}
              </p>
            ))}

            <p className="pt-2 text-sm font-semibold italic text-pine sm:text-base">
              — {respuesta.firma}
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-4 font-serif text-ink">
            <p className="text-lg font-bold text-crimson sm:text-xl">
              {respuesta.saludo}
            </p>

            <p className="text-[0.98rem] leading-7 text-ink sm:text-base sm:leading-relaxed">
              {respuesta.mensaje}
            </p>

            <p className="text-[0.95rem] leading-relaxed text-ink">
              {respuesta.despedida}
            </p>

            <p className="pt-2 text-base font-semibold italic text-pine sm:text-lg">
              — {respuesta.firma}
            </p>
          </div>
        )}

        {/* Extracto de la carta recibida */}
        <div className="mt-6 rounded-2xl border border-border-warm/80 bg-parchment/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
            Tu carta entregada en el buzón
          </p>
          <p className="mt-1.5 text-sm italic leading-relaxed text-ink-muted">
            “{carta}”
          </p>
        </div>
      </div>
    </article>
  );
}
