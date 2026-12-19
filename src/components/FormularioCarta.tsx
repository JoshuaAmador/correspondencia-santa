"use client";

import { useRef, useState } from "react";
import { Mail, MapPin, Send, Sparkles, User } from "lucide-react";
import { MAX_CARTA_CARACTERES, type CartaInput } from "@/lib/santa";

interface SugerenciaCarta {
  etiqueta: string;
  texto: string;
}

const SUGERENCIAS_RAPIDAS: SugerenciaCarta[] = [
  {
    etiqueta: "Paz para mi familia",
    texto:
      "Querido Santa, este año quiero pedirte mucha salud, abrazos y momentos felices junto a toda mi familia. ¡Gracias por mantener viva la magia!",
  },
  {
    etiqueta: "Un libro de aventuras",
    texto:
      "Hola Santa, me he esforzado mucho este año y me encantaría recibir un libro lleno de aventuras para leer en las noches de invierno.",
  },
  {
    etiqueta: "Zanahorias para Rodolfo",
    texto:
      "Querido Santa, te escribo para darte las gracias por un año increíble y mandarle un montón de zanahorias crujientes a Rodolfo y a los elfos.",
  },
  {
    etiqueta: "Un juego para compartir",
    texto:
      "Hola Santa, ojalá puedas traer en tu trineo un juego de mesa o algo creativo para compartir tardes llenas de risas con quienes más quiero.",
  },
  {
    etiqueta: "Chocolate caliente y nieve",
    texto:
      "Querido Santa, mi mayor deseo esta Navidad es disfrutar de villancicos, chocolate caliente y una estrella brillante sobre los tejados de mi ciudad.",
  },
];

interface FormularioCartaProps {
  enviando: boolean;
  errorServidor: string | null;
  erroresCamposServidor: Partial<Record<keyof CartaInput, string>>;
  onEnviar: (datos: CartaInput) => Promise<boolean>;
}

export function FormularioCarta({
  enviando,
  errorServidor,
  erroresCamposServidor,
  onEnviar,
}: FormularioCartaProps) {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");
  const [erroresLocales, setErroresLocales] = useState<
    Partial<Record<keyof CartaInput, string>>
  >({});

  const cartaTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const errores = {
    ...erroresCamposServidor,
    ...erroresLocales,
  };

  const caracteresActuales = carta.length;
  const cercaDelLimite = caracteresActuales >= MAX_CARTA_CARACTERES - 60;

  function limpiarError(campo: keyof CartaInput) {
    setErroresLocales((prev) => {
      if (!prev[campo]) return prev;
      const copia = { ...prev };
      delete copia[campo];
      return copia;
    });
  }

  function aplicarSugerencia(texto: string) {
    setCarta(texto.slice(0, MAX_CARTA_CARACTERES));
    limpiarError("carta");
    cartaTextareaRef.current?.focus();
  }

  async function manejarSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nuevosErrores: Partial<Record<keyof CartaInput, string>> = {};
    if (!nombre.trim()) {
      nuevosErrores.nombre = "Por favor escribe tu nombre.";
    }
    if (!ciudad.trim()) {
      nuevosErrores.ciudad = "Por favor indica tu ciudad.";
    }
    if (!carta.trim()) {
      nuevosErrores.carta = "Escribe tu carta para Santa antes de enviarla.";
    } else if (carta.trim().length > MAX_CARTA_CARACTERES) {
      nuevosErrores.carta = `La carta no puede superar los ${MAX_CARTA_CARACTERES} caracteres.`;
    }

    if (Object.keys(nuevosErrores).length > 0) {
      setErroresLocales(nuevosErrores);
      return;
    }

    setErroresLocales({});
    const exito = await onEnviar({
      nombre: nombre.trim(),
      ciudad: ciudad.trim(),
      carta: carta.trim(),
    });

    if (exito) {
      setNombre("");
      setCiudad("");
      setCarta("");
    }
  }

  return (
    <section
      aria-labelledby="titulo-formulario"
      className="rounded-3xl border border-border-warm bg-ivory p-5 shadow-[0_14px_36px_-20px_rgba(41,33,27,0.28)] sm:p-7"
    >
      <div className="mb-6 flex items-start justify-between gap-3 border-b border-border-warm/80 pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson/10 px-3 py-1 text-xs font-semibold tracking-wide text-crimson">
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Envío directo al Polo Norte
          </span>
          <h2
            id="titulo-formulario"
            className="mt-2.5 font-serif text-2xl font-bold text-ink sm:text-[1.7rem]"
          >
            Escribe tu carta
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            Completa tus datos y nuestros elfos llevarán tu mensaje directo al
            escritorio de Santa.
          </p>
        </div>
      </div>

      <form onSubmit={manejarSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="nombre"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink"
            >
              <User className="h-4 w-4 text-crimson" aria-hidden="true" />
              Tu nombre
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              autoComplete="given-name"
              placeholder="Ej. Sofía, Mateo..."
              value={nombre}
              disabled={enviando}
              onChange={(e) => {
                setNombre(e.target.value);
                limpiarError("nombre");
              }}
              aria-invalid={Boolean(errores.nombre)}
              aria-describedby={errores.nombre ? "error-nombre" : undefined}
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted/60 transition focus:outline-none focus:ring-2 sm:text-sm ${
                errores.nombre
                  ? "border-crimson focus:border-crimson focus:ring-crimson/20"
                  : "border-border-warm focus:border-pine focus:ring-pine/20"
              }`}
            />
            {errores.nombre && (
              <p
                id="error-nombre"
                role="alert"
                className="mt-1.5 text-xs font-medium text-crimson"
              >
                {errores.nombre}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="ciudad"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink"
            >
              <MapPin className="h-4 w-4 text-pine" aria-hidden="true" />
              Tu ciudad
            </label>
            <input
              id="ciudad"
              name="ciudad"
              type="text"
              autoComplete="address-level2"
              placeholder="Ej. Monterrey, Madrid..."
              value={ciudad}
              disabled={enviando}
              onChange={(e) => {
                setCiudad(e.target.value);
                limpiarError("ciudad");
              }}
              aria-invalid={Boolean(errores.ciudad)}
              aria-describedby={errores.ciudad ? "error-ciudad" : undefined}
              className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-ink-muted/60 transition focus:outline-none focus:ring-2 sm:text-sm ${
                errores.ciudad
                  ? "border-crimson focus:border-crimson focus:ring-crimson/20"
                  : "border-border-warm focus:border-pine focus:ring-pine/20"
              }`}
            />
            {errores.ciudad && (
              <p
                id="error-ciudad"
                role="alert"
                className="mt-1.5 text-xs font-medium text-crimson"
              >
                {errores.ciudad}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="carta"
              className="flex items-center gap-1.5 text-sm font-semibold text-ink"
            >
              <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
              Tu carta para Santa
            </label>
            <span
              className={`text-xs font-semibold tabular-nums ${
                caracteresActuales >= MAX_CARTA_CARACTERES
                  ? "text-crimson"
                  : cercaDelLimite
                    ? "text-gold"
                    : "text-ink-muted"
              }`}
              aria-live="polite"
            >
              {caracteresActuales} / {MAX_CARTA_CARACTERES}
            </span>
          </div>

          <textarea
            ref={cartaTextareaRef}
            id="carta"
            name="carta"
            rows={5}
            maxLength={MAX_CARTA_CARACTERES}
            placeholder="Querido Santa, este año quiero contarte..."
            value={carta}
            disabled={enviando}
            onChange={(e) => {
              setCarta(e.target.value);
              limpiarError("carta");
            }}
            aria-invalid={Boolean(errores.carta)}
            aria-describedby={errores.carta ? "error-carta" : "ayuda-carta"}
            className={`w-full resize-y rounded-xl border bg-white px-3.5 py-3 text-base leading-relaxed text-ink placeholder:text-ink-muted/60 transition focus:outline-none focus:ring-2 sm:text-sm ${
              errores.carta
                ? "border-crimson focus:border-crimson focus:ring-crimson/20"
                : "border-border-warm focus:border-pine focus:ring-pine/20"
            }`}
          />

          {errores.carta ? (
            <p
              id="error-carta"
              role="alert"
              className="mt-1.5 text-xs font-medium text-crimson"
            >
              {errores.carta}
            </p>
          ) : (
            <p id="ayuda-carta" className="mt-1.5 text-xs text-ink-muted">
              Máximo {MAX_CARTA_CARACTERES} caracteres. Puedes usar una
              sugerencia rápida o escribir tu propio mensaje.
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Sugerencias rápidas para tu carta
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGERENCIAS_RAPIDAS.map((sugerencia) => {
              const seleccionada = carta.trim() === sugerencia.texto;
              return (
                <button
                  key={sugerencia.etiqueta}
                  type="button"
                  disabled={enviando}
                  onClick={() => aplicarSugerencia(sugerencia.texto)}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-pine/30 disabled:cursor-not-allowed disabled:opacity-50 ${
                    seleccionada
                      ? "border-pine bg-pine text-white shadow-xs"
                      : "border-border-warm bg-parchment/80 text-ink hover:border-pine/50 hover:bg-pine/10 hover:text-pine"
                  }`}
                >
                  {sugerencia.etiqueta}
                </button>
              );
            })}
          </div>
        </div>

        {errorServidor && (
          <div
            role="alert"
            className="rounded-xl border border-crimson/30 bg-crimson/5 px-4 py-3 text-sm font-medium text-crimson"
          >
            {errorServidor}
          </div>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-crimson px-5 py-3.5 text-base font-semibold text-white shadow-md shadow-crimson/20 transition hover:bg-crimson-dark focus:outline-none focus:ring-4 focus:ring-crimson/25 active:scale-[0.99] disabled:cursor-wait disabled:opacity-75"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {enviando
            ? "Enviando al Polo Norte..."
            : "Enviar carta al Polo Norte"}
        </button>
      </form>
    </section>
  );
}
