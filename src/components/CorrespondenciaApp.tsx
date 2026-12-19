"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Snowflake, Sparkles } from "lucide-react";
import type { CartaInput, RegistroCarta } from "@/lib/santa";
import { BuzonPostal, type PestanaBuzon } from "./BuzonPostal";
import { FormularioCarta } from "./FormularioCarta";

interface ApiSantaPostResponse {
  respuesta?: string;
  modelo?: string;
  carta?: RegistroCarta;
  error?: string;
  code?: string;
  campos?: Partial<Record<keyof CartaInput, string>>;
}

interface ApiCartaGetResponse {
  cartas?: RegistroCarta[];
  error?: string;
}

const LIMITE_LISTA_RECIENTES = 20;

export function CorrespondenciaApp() {
  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [errorRecientes, setErrorRecientes] = useState<string | null>(null);
  const [postalActiva, setPostalActiva] = useState<RegistroCarta | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<RegistroCarta[]>([]);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const [erroresCamposServidor, setErroresCamposServidor] = useState<
    Partial<Record<keyof CartaInput, string>>
  >({});

  const buzonRef = useRef<HTMLDivElement | null>(null);

  const obtenerHistorialDesdeApi = useCallback(async (): Promise<{
    cartas?: RegistroCarta[];
    error?: string;
  }> => {
    try {
      const res = await fetch("/api/carta", { cache: "no-store" });
      let data: ApiCartaGetResponse = {};
      try {
        data = (await res.json()) as ApiCartaGetResponse;
      } catch {
        data = {};
      }

      if (!res.ok) {
        return {
          error:
            data.error ??
            "No pudimos consultar el historial de cartas en Cloud Firestore.",
        };
      }

      return {
        cartas: Array.isArray(data.cartas) ? data.cartas : [],
      };
    } catch {
      return {
        error:
          "No pudimos conectar con el servidor para cargar las cartas recientes.",
      };
    }
  }, []);

  useEffect(() => {
    let cancelado = false;

    async function cargarInicial() {
      const resultado = await obtenerHistorialDesdeApi();
      if (cancelado) return;

      if (resultado.error) {
        setErrorRecientes(resultado.error);
      } else if (resultado.cartas) {
        setErrorRecientes(null);
        setCartasRecientes(resultado.cartas);
      }
      setCargandoRecientes(false);
    }

    void cargarInicial();
    return () => {
      cancelado = true;
    };
  }, [obtenerHistorialDesdeApi]);

  async function manejarReintentoRecientes() {
    setCargandoRecientes(true);
    setErrorRecientes(null);

    const resultado = await obtenerHistorialDesdeApi();
    if (resultado.error) {
      setErrorRecientes(resultado.error);
    } else if (resultado.cartas) {
      setCartasRecientes(resultado.cartas);
    }
    setCargandoRecientes(false);
  }

  async function manejarEnvioCarta(datos: CartaInput): Promise<boolean> {
    setEnviando(true);
    setErrorServidor(null);
    setErroresCamposServidor({});
    setPestanaActiva("postal");

    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      buzonRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    try {
      const respuestaHttp = await fetch("/api/santa", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: datos.nombre,
          ciudad: datos.ciudad,
          carta: datos.carta,
        }),
      });

      let payload: ApiSantaPostResponse = {};
      try {
        payload = (await respuestaHttp.json()) as ApiSantaPostResponse;
      } catch {
        payload = {};
      }

      if (!respuestaHttp.ok || !payload.carta) {
        setErrorServidor(
          payload.error ??
            "Los elfos tuvieron un contratiempo al entregar tu carta. Intenta de nuevo."
        );
        if (payload.campos) {
          setErroresCamposServidor(payload.campos);
        }
        return false;
      }

      const nuevaCarta = payload.carta;
      setPostalActiva(nuevaCarta);
      setErrorRecientes(null);
      setCartasRecientes((prev) =>
        [nuevaCarta, ...prev.filter((item) => item.id !== nuevaCarta.id)].slice(
          0,
          LIMITE_LISTA_RECIENTES
        )
      );
      return true;
    } catch {
      setErrorServidor(
        "No pudimos comunicarnos con el taller del Polo Norte. Verifica tu conexión e intenta de nuevo."
      );
      return false;
    } finally {
      setEnviando(false);
    }
  }

  function manejarSeleccionCarta(registro: RegistroCarta) {
    setErrorServidor(null);
    setPostalActiva(registro);
    setPestanaActiva("postal");
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Encabezado navideño cálido */}
      <header className="border-b border-border-warm/80 bg-ivory/85 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-col items-center px-4 py-6 text-center sm:px-6 sm:py-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold">
            <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
            Taller Tecnológico y Postal del Polo Norte
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </div>

          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-crimson sm:text-4xl lg:text-[2.75rem]">
            La Correspondencia de Santa
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Envía tus deseos y mensajes navideños directamente al taller
            tecnológico del Polo Norte y recibe una postal personalizada
            escrita por Santa Claus.
          </p>
        </div>
      </header>

      {/* Contenido principal en dos paneles */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <FormularioCarta
              enviando={enviando}
              errorServidor={errorServidor}
              erroresCamposServidor={erroresCamposServidor}
              onEnviar={manejarEnvioCarta}
            />
          </div>

          <div ref={buzonRef} className="lg:col-span-7">
            <BuzonPostal
              pestanaActiva={pestanaActiva}
              onCambiarPestana={setPestanaActiva}
              enviando={enviando}
              cargandoRecientes={cargandoRecientes}
              errorRecientes={errorRecientes}
              onReintentarRecientes={() => void manejarReintentoRecientes()}
              errorPostal={errorServidor}
              postalActiva={postalActiva}
              cartasRecientes={cartasRecientes}
              onSeleccionarCarta={manejarSeleccionCarta}
            />
          </div>
        </div>
      </main>

      {/* Pie de página */}
      <footer className="border-t border-border-warm/70 bg-ivory/70 py-5 text-center text-xs text-ink-muted">
        <div className="mx-auto max-w-6xl px-4">
          Hecho con espíritu navideño · Taller de Ingeniería del Polo Norte y
          Correo Exprés de Rodolfo
        </div>
      </footer>
    </div>
  );
}
