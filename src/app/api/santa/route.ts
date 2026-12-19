import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { MAX_CARTA_CARACTERES, type CartaInput } from "@/lib/santa";
import {
  agregarCarta,
  clasificarErrorFirestore,
  construirRespuestaPostalDesdeTexto,
} from "@/lib/store";

/**
 * Modelo de Gemini utilizado para generar las respuestas de Santa.
 * Nota: `gemini-2.5-flash` está deprecado desde el 1 de diciembre de 2026;
 * su reemplazo oficial vigente es `gemini-3.5-flash-lite` en `@google/genai`.
 */
export const GEMINI_MODEL = "gemini-3.5-flash-lite";

export const SANTA_SYSTEM_INSTRUCTION =
  "Eres Santa Claus, pero en esta versión eres un genio de la ingeniería y la tecnología del Polo Norte. Hablas con entusiasmo, calidez navideña y un toque de humor geek. Usas metáforas de programación, circuitos, motores de trineo optimizados y logística avanzada para explicar cómo los duendes preparan los regalos. Siempre respondes en español, llamas al usuario por su nombre, validas lo que pidió en su carta con empatía y cierras con una frase memorable de tu taller tecnológico. Tus respuestas deben ser claras, creativas y de máximo 2 párrafos cortos.";

interface SantaRequestBody {
  nombre?: unknown;
  carta?: unknown;
  ciudad?: unknown;
}

function validarSolicitudSanta(raw: unknown):
  | { ok: true; data: { nombre: string; carta: string; ciudad?: string } }
  | {
      ok: false;
      error: string;
      campos?: Partial<Record<keyof CartaInput, string>>;
    } {
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      error: "Envía un JSON válido con tu nombre y tu carta para Santa.",
    };
  }

  const body = raw as SantaRequestBody;
  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  const carta = typeof body.carta === "string" ? body.carta.trim() : "";
  const ciudadLimpia =
    typeof body.ciudad === "string" ? body.ciudad.trim() : "";

  const campos: Partial<Record<keyof CartaInput, string>> = {};

  if (!nombre) {
    campos.nombre =
      "Por favor escribe tu nombre para que Santa sepa a quién responder.";
  }

  if (!carta) {
    campos.carta =
      "Escribe tu carta para Santa antes de enviarla al Polo Norte.";
  } else if (carta.length > MAX_CARTA_CARACTERES) {
    campos.carta = `Tu carta no puede superar los ${MAX_CARTA_CARACTERES} caracteres (actualmente tiene ${carta.length}).`;
  }

  if (Object.keys(campos).length > 0) {
    return {
      ok: false,
      error:
        campos.nombre ??
        campos.carta ??
        "Revisa los campos de tu carta antes de enviarla.",
      campos,
    };
  }

  return {
    ok: true,
    data: {
      nombre,
      carta,
      ...(ciudadLimpia ? { ciudad: ciudadLimpia } : {}),
    },
  };
}

function clasificarErrorGemini(error: unknown): {
  status: number;
  mensaje: string;
} {
  const textoError =
    error instanceof Error
      ? error.message.toLowerCase()
      : String(error).toLowerCase();

  if (
    textoError.includes("api key") ||
    textoError.includes("api_key") ||
    textoError.includes("unauthorized") ||
    textoError.includes("permission denied") ||
    textoError.includes("401") ||
    textoError.includes("403")
  ) {
    return {
      status: 502,
      mensaje:
        "La llave de comunicaciones del Polo Norte (GEMINI_API_KEY) parece inválida o sin permisos. Verifica tu clave e intenta nuevamente.",
    };
  }

  if (
    textoError.includes("quota") ||
    textoError.includes("rate limit") ||
    textoError.includes("429") ||
    textoError.includes("resource_exhausted")
  ) {
    return {
      status: 429,
      mensaje:
        "Los servidores del taller están recibiendo demasiadas cartas a la vez. Espera unos segundos y vuelve a enviarla.",
    };
  }

  return {
    status: 502,
    mensaje:
      "Hubo una tormenta de nieve en los servidores del Polo Norte y Santa no pudo terminar de escribir. Intenta de nuevo en un momento.",
  };
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "El cuerpo de la solicitud debe ser un JSON válido.",
      },
      { status: 400 }
    );
  }

  const validacion = validarSolicitudSanta(body);

  if (!validacion.ok) {
    return NextResponse.json(
      {
        error: validacion.error,
        campos: validacion.campos,
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "El taller tecnológico del Polo Norte aún no tiene configurada la clave GEMINI_API_KEY. Configúrala en tus variables de entorno y vuelve a intentarlo.",
        code: "MISSING_API_KEY",
      },
      { status: 503 }
    );
  }

  const { nombre, carta, ciudad } = validacion.data;
  let textoRespuesta = "";

  try {
    const ai = new GoogleGenAI({ apiKey });

    const inputUsuario = ciudad
      ? `Nombre: ${nombre}\nCiudad: ${ciudad}\nCarta para Santa:\n${carta}`
      : `Nombre: ${nombre}\nCarta para Santa:\n${carta}`;

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      system_instruction: SANTA_SYSTEM_INSTRUCTION,
      input: inputUsuario,
      generation_config: {
        thinking_level: "minimal",
      },
      store: false,
    });

    textoRespuesta = interaction.output_text?.trim() ?? "";

    if (!textoRespuesta) {
      return NextResponse.json(
        {
          error:
            "Santa recibió tu carta, pero el mensaje de vuelta se perdió entre la nieve. Intenta enviarla de nuevo.",
        },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("[/api/santa] Error al generar respuesta con Gemini:", error);
    const { status, mensaje } = clasificarErrorGemini(error);
    return NextResponse.json(
      { error: mensaje },
      {
        status,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  try {
    const respuestaPostal = construirRespuestaPostalDesdeTexto(
      textoRespuesta,
      GEMINI_MODEL
    );

    const registro = await agregarCarta({
      nombre,
      ...(ciudad ? { ciudad } : {}),
      carta,
      respuesta: textoRespuesta,
      respuestaPostal,
    });

    return NextResponse.json(
      {
        respuesta: textoRespuesta,
        modelo: GEMINI_MODEL,
        carta: registro,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("[/api/santa] Error al guardar la carta en Firestore:", error);
    const { status, mensaje, code } = clasificarErrorFirestore(
      error,
      "escritura"
    );
    return NextResponse.json(
      { error: mensaje, code },
      {
        status,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
