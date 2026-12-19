import { Firestore, Timestamp } from "@google-cloud/firestore";
import type { RegistroCarta, RespuestaSanta } from "./santa";

export const COLECCION_CARTAS = "cartas";
export const LIMITE_CARTAS_RECIENTES = 20;

const globalForFirestore = globalThis as typeof globalThis & {
  __correspondenciaSantaFirestore?: Firestore;
};

/**
 * Obtiene una instancia única de Cloud Firestore usando Application Default Credentials (ADC).
 * Funciona automáticamente en local (`gcloud auth application-default login`) y en Cloud Run
 * sin archivos de credenciales en el repositorio.
 */
function obtenerFirestore(): Firestore {
  if (!globalForFirestore.__correspondenciaSantaFirestore) {
    globalForFirestore.__correspondenciaSantaFirestore = new Firestore();
  }
  return globalForFirestore.__correspondenciaSantaFirestore;
}

export interface GuardarCartaInput {
  nombre: string;
  ciudad?: string;
  carta: string;
  respuesta: string;
  respuestaPostal?: RespuestaSanta;
}

interface DocumentoCartaFirestore {
  nombre: string;
  ciudad?: string;
  carta: string;
  respuesta: string;
  createdAt: Timestamp;
}

export function construirRespuestaPostalDesdeTexto(
  texto: string,
  modelo?: string
): RespuestaSanta {
  return {
    saludo: "",
    mensaje: texto,
    despedida: "",
    firma: "Santa Claus · Jefe de Ingeniería del Polo Norte",
    sello: "Taller Tecnológico • IA",
    codigoPostal: "PN-AI25",
    textoCompleto: texto,
    origen: "gemini",
    ...(modelo ? { modelo } : {}),
  };
}

function normalizarFechaCreacion(valor: unknown): string {
  if (valor instanceof Timestamp) {
    return valor.toDate().toISOString();
  }

  if (
    valor &&
    typeof valor === "object" &&
    "toDate" in valor &&
    typeof (valor as { toDate?: unknown }).toDate === "function"
  ) {
    try {
      return (valor as { toDate: () => Date }).toDate().toISOString();
    } catch {
      return new Date().toISOString();
    }
  }

  if (valor instanceof Date) {
    return valor.toISOString();
  }

  if (typeof valor === "string" && valor.trim()) {
    return valor;
  }

  return new Date().toISOString();
}

function normalizarRespuesta(rawRespuesta: unknown): RespuestaSanta {
  if (typeof rawRespuesta === "string") {
    return construirRespuestaPostalDesdeTexto(rawRespuesta);
  }

  if (rawRespuesta && typeof rawRespuesta === "object") {
    const obj = rawRespuesta as Partial<RespuestaSanta>;
    const texto =
      typeof obj.textoCompleto === "string"
        ? obj.textoCompleto
        : typeof obj.mensaje === "string"
          ? obj.mensaje
          : "";

    return {
      saludo: typeof obj.saludo === "string" ? obj.saludo : "",
      mensaje: typeof obj.mensaje === "string" ? obj.mensaje : texto,
      despedida: typeof obj.despedida === "string" ? obj.despedida : "",
      firma:
        typeof obj.firma === "string"
          ? obj.firma
          : "Santa Claus · Jefe de Ingeniería del Polo Norte",
      sello:
        typeof obj.sello === "string" ? obj.sello : "Taller Tecnológico • IA",
      codigoPostal:
        typeof obj.codigoPostal === "string" ? obj.codigoPostal : "PN-AI25",
      textoCompleto: texto,
      origen: obj.origen === "plantilla" ? "plantilla" : "gemini",
      ...(typeof obj.modelo === "string" ? { modelo: obj.modelo } : {}),
    };
  }

  return construirRespuestaPostalDesdeTexto("");
}

export async function agregarCarta(
  input: GuardarCartaInput
): Promise<RegistroCarta> {
  const db = obtenerFirestore();
  const createdAt = Timestamp.now();
  const ciudadLimpia = input.ciudad?.trim() ?? "";

  const documento: DocumentoCartaFirestore = {
    nombre: input.nombre.trim(),
    ...(ciudadLimpia ? { ciudad: ciudadLimpia } : {}),
    carta: input.carta.trim(),
    respuesta: input.respuesta.trim(),
    createdAt,
  };

  const docRef = await db.collection(COLECCION_CARTAS).add(documento);

  return {
    id: docRef.id,
    nombre: documento.nombre,
    ciudad: ciudadLimpia,
    carta: documento.carta,
    respuesta:
      input.respuestaPostal ??
      construirRespuestaPostalDesdeTexto(documento.respuesta),
    fechaCreacion: createdAt.toDate().toISOString(),
  };
}

export async function obtenerCartasRecientes(
  limite = LIMITE_CARTAS_RECIENTES
): Promise<RegistroCarta[]> {
  const db = obtenerFirestore();
  const snapshot = await db
    .collection(COLECCION_CARTAS)
    .orderBy("createdAt", "desc")
    .limit(limite)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data() as Record<string, unknown>;
    return {
      id: doc.id,
      nombre: typeof data.nombre === "string" ? data.nombre : "Anónimo",
      ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
      carta: typeof data.carta === "string" ? data.carta : "",
      respuesta: normalizarRespuesta(data.respuesta),
      fechaCreacion: normalizarFechaCreacion(data.createdAt),
    };
  });
}

export function clasificarErrorFirestore(
  error: unknown,
  operacion: "lectura" | "escritura"
): { status: number; mensaje: string; code: string } {
  const codigoNumerico =
    typeof error === "object" && error !== null && "code" in error
      ? (error as { code?: unknown }).code
      : undefined;

  const texto =
    error instanceof Error
      ? error.message.toLowerCase()
      : String(error).toLowerCase();

  if (
    codigoNumerico === 16 ||
    texto.includes("could not load the default credentials") ||
    texto.includes("application default credentials") ||
    texto.includes("unauthenticated")
  ) {
    return {
      status: 503,
      code: "FIRESTORE_AUTH_ERROR",
      mensaje:
        operacion === "escritura"
          ? "No se pudo guardar la carta en Cloud Firestore porque faltan las credenciales de Google Cloud (ADC). En local ejecuta `gcloud auth application-default login`."
          : "No se pudo cargar el historial desde Cloud Firestore porque faltan las credenciales de Google Cloud (ADC). En local ejecuta `gcloud auth application-default login`.",
    };
  }

  if (
    codigoNumerico === 7 ||
    texto.includes("permission_denied") ||
    texto.includes("missing or insufficient permissions")
  ) {
    return {
      status: 503,
      code: "FIRESTORE_PERMISSION_ERROR",
      mensaje:
        operacion === "escritura"
          ? "El servicio no tiene permisos para escribir en Cloud Firestore. Verifica que la cuenta tenga el rol `roles/datastore.user`."
          : "El servicio no tiene permisos para leer Cloud Firestore. Verifica que la cuenta tenga el rol `roles/datastore.user`.",
    };
  }

  if (
    codigoNumerico === 5 ||
    texto.includes("not_found") ||
    texto.includes("does not exist")
  ) {
    return {
      status: 503,
      code: "FIRESTORE_NOT_FOUND",
      mensaje:
        "No se encontró la base de datos de Cloud Firestore en el proyecto configurado. Verifica que Firestore esté habilitado en Google Cloud Console.",
    };
  }

  return {
    status: 503,
    code: "FIRESTORE_ERROR",
    mensaje:
      operacion === "escritura"
        ? "No pudimos guardar tu carta en el archivo del Polo Norte (Cloud Firestore). Intenta de nuevo en un momento."
        : "No pudimos consultar las cartas recientes en Cloud Firestore. Intenta recargar en unos segundos.",
  };
}
