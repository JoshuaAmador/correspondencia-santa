import { connection, NextResponse } from "next/server";
import { generarRespuesta, validarCarta } from "@/lib/santa";
import {
  agregarCarta,
  clasificarErrorFirestore,
  LIMITE_CARTAS_RECIENTES,
  obtenerCartasRecientes,
} from "@/lib/store";

export async function GET() {
  await connection();

  try {
    const cartas = await obtenerCartasRecientes(LIMITE_CARTAS_RECIENTES);
    return NextResponse.json(
      { cartas },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "[/api/carta] Error al consultar cartas recientes en Firestore:",
      error
    );
    const { status, mensaje, code } = clasificarErrorFirestore(
      error,
      "lectura"
    );
    return NextResponse.json(
      {
        error: mensaje,
        code,
        cartas: [],
      },
      {
        status,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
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

  const validacion = validarCarta(body);

  if (!validacion.ok) {
    return NextResponse.json(
      {
        error: validacion.error,
        campos: validacion.campos,
      },
      { status: 400 }
    );
  }

  const { nombre, ciudad, carta } = validacion.data;
  const respuesta = await generarRespuesta({ nombre, ciudad, carta });

  try {
    const registro = await agregarCarta({
      nombre,
      ciudad,
      carta,
      respuesta: respuesta.textoCompleto,
      respuestaPostal: {
        ...respuesta,
        origen: "plantilla",
      },
    });

    return NextResponse.json(
      {
        carta: registro,
        respuesta: registro.respuesta,
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("[/api/carta] Error al guardar la carta en Firestore:", error);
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
