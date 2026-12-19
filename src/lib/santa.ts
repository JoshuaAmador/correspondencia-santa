export const MAX_CARTA_CARACTERES = 500;

export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface RespuestaSanta {
  saludo: string;
  mensaje: string;
  despedida: string;
  firma: string;
  sello: string;
  codigoPostal: string;
  textoCompleto: string;
  origen?: "gemini" | "plantilla";
  modelo?: string;
}

export interface RegistroCarta {
  id: string;
  nombre: string;
  ciudad: string;
  carta: string;
  respuesta: RespuestaSanta;
  fechaCreacion: string;
}

export type ResultadoValidacion =
  | { ok: true; data: CartaInput }
  | {
      ok: false;
      error: string;
      campos?: Partial<Record<keyof CartaInput, string>>;
    };

export function validarCarta(raw: unknown): ResultadoValidacion {
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      error: "Envía un objeto válido con tu nombre, tu ciudad y tu carta.",
    };
  }

  const body = raw as Record<string, unknown>;
  const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
  const ciudad = typeof body.ciudad === "string" ? body.ciudad.trim() : "";
  const carta = typeof body.carta === "string" ? body.carta.trim() : "";

  const campos: Partial<Record<keyof CartaInput, string>> = {};

  if (!nombre) {
    campos.nombre = "Por favor escribe tu nombre para que Santa sepa a quién responder.";
  }

  if (!ciudad) {
    campos.ciudad = "Cuéntanos desde qué ciudad nos escribes.";
  }

  if (!carta) {
    campos.carta = "Escribe tu carta para Santa antes de enviarla al Polo Norte.";
  } else if (carta.length > MAX_CARTA_CARACTERES) {
    campos.carta = `Tu carta no puede superar los ${MAX_CARTA_CARACTERES} caracteres (actualmente tiene ${carta.length}).`;
  }

  if (Object.keys(campos).length > 0) {
    const primerError =
      campos.nombre ??
      campos.ciudad ??
      campos.carta ??
      "Revisa los campos del formulario.";

    return {
      ok: false,
      error: primerError,
      campos,
    };
  }

  return {
    ok: true,
    data: { nombre, ciudad, carta },
  };
}

interface PlantillaSanta {
  sello: string;
  codigoPostal: string;
  construir: (input: CartaInput) => Omit<RespuestaSanta, "sello" | "codigoPostal" | "textoCompleto">;
}

const PLANTILLAS_SANTA: PlantillaSanta[] = [
  {
    sello: "Taller del Polo Norte",
    codigoPostal: "PN-2412",
    construir: ({ nombre, ciudad }) => ({
      saludo: `¡Jo, jo, jo! Querido/a ${nombre}:`,
      mensaje: `Qué alegría tan inmensa recibir tu carta recién llegada desde ${ciudad}. Los elfos corrieron de inmediato a traérmela junto a la chimenea mientras preparábamos el chocolate caliente. Muchas gracias por tomarte el tiempo de escribirme con tanto cariño; ya anoté cada detalle en mi gran pergamino dorado y Rodolfo ya está lustrando su nariz roja para guiar el trineo directo hacia tu cielo en Nochebuena.`,
      despedida: `Sigue llenando ${ciudad} de sonrisas y generosidad. ¡Nos vemos muy pronto bajo las estrellas!`,
      firma: "Con todo el cariño del Polo Norte, Santa Claus",
    }),
  },
  {
    sello: "Correo Aéreo de Rodolfo",
    codigoPostal: "ROD-09",
    construir: ({ nombre, ciudad }) => ({
      saludo: `¡Hola, ${nombre}, desde el corazón del Ártico!`,
      mensaje: `Tu carta viajó veloz entre copos de nieve desde ${ciudad} hasta nuestro buzón principal, y no imaginas cuánto agradezco tus palabras. Al leerla en el taller, los elfos aplaudieron emocionados y se pusieron manos a la obra entre cascabeles y cintas rojas. Rodolfo y el resto de los renos ya están practicando el aterrizaje perfecto para que el trineo pase por ${ciudad} sin hacer ni un solo ruido.`,
      despedida: `Deja un poquito de ilusión junto a la ventana y nunca pierdas esa magia tan especial.`,
      firma: "Un abrazo nevado, Santa Claus",
    }),
  },
  {
    sello: "Trineo Exprés • Primera Clase",
    codigoPostal: "TRN-25",
    construir: ({ nombre, ciudad }) => ({
      saludo: `Mi estimado/a ${nombre}:`,
      mensaje: `¡Muchas gracias por enviarme tu maravillosa carta desde ${ciudad}! Justo estaba revisando los mapas del trineo con el jefe de los elfos cuando llegó tu sobre perfumado a Navidad. Me encantó leer todo lo que compartiste conmigo; ya hemos marcado ${ciudad} con una estrella brillante en nuestra ruta nocturna y los elfos han preparado un lugar especial en el saco mágico.`,
      despedida: `Que la calidez de estas fiestas abrace tu hogar y llene tus días de alegría.`,
      firma: "Siempre tuyo, Papá Noel (Santa Claus)",
    }),
  },
  {
    sello: "Oficina Postal de los Elfos",
    codigoPostal: "ELF-108",
    construir: ({ nombre, ciudad }) => ({
      saludo: `¡Saludos festivos hasta ${ciudad}, querido/a ${nombre}!`,
      mensaje: `Agradezco de corazón que hayas confiado tus deseos y pensamientos a nuestro correo polar. Los elfos clasificadores pusieron tu carta en la bandeja de "lectura urgente" y la leí junto al fuego antes de revisar las riendas del trineo. Incluso Rodolfo se asomó por la ventana del establo para escuchar tu mensaje y relinchó entusiasmado al oír el nombre de ${ciudad}.`,
      despedida: `Guarda esta postal como recuerdo de que en el Polo Norte siempre te escuchamos con una sonrisa.`,
      firma: "Con espíritu navideño, Santa Claus",
    }),
  },
  {
    sello: "Estrella Polar Certificada",
    codigoPostal: "POL-365",
    construir: ({ nombre, ciudad }) => ({
      saludo: `¡Jo, jo, jo! Qué gusto leerte, ${nombre}:`,
      mensaje: `Tu carta desde ${ciudad} iluminó toda nuestra oficina postal como si hubiera salido una aurora boreal dentro del taller. Muchas gracias por escribirme con tanta sinceridad. Los elfos ya están afinando los cascabeles del trineo y guardando galletas de jengibre para el viaje, mientras Rodolfo presume que conoce el camino más rápido sobre los tejados de ${ciudad}.`,
      despedida: `Recuerda compartir tu bondad con quienes te rodean; ese siempre es el regalo más grande de la Navidad.`,
      firma: "Con mucho afecto desde la nieve, Santa Claus",
    }),
  },
  {
    sello: "Buzón Mágico de Nochebuena",
    codigoPostal: "NAV-1225",
    construir: ({ nombre, ciudad }) => ({
      saludo: `Apreciado/a ${nombre}, allá en ${ciudad}:`,
      mensaje: `Acabo de abrir tu carta y quiero darte las gracias por hacer que este diciembre sea aún más especial. Mientras los elfos envuelven sorpresas cantando villancicos, yo releía tus líneas junto a la lista de buenos deseos. Ten por seguro que el trineo ya tiene espacio reservado y que Rodolfo iluminará con orgullo el cielo de ${ciudad} en nuestra gran noche.`,
      despedida: `Deseo que la paz, la risa y la magia navideña te acompañen hoy y todo el año nuevo.`,
      firma: "Con cariño eterno, Santa Claus",
    }),
  },
];

let indiceRotacion = 0;

function seleccionarPlantilla(input: CartaInput): PlantillaSanta {
  const semilla = `${input.nombre}|${input.ciudad}|${input.carta}`;
  let hash = 0;
  for (let i = 0; i < semilla.length; i += 1) {
    hash = (hash * 31 + semilla.charCodeAt(i)) >>> 0;
  }

  const indice = (hash + indiceRotacion) % PLANTILLAS_SANTA.length;
  indiceRotacion = (indiceRotacion + 1) % PLANTILLAS_SANTA.length;
  return PLANTILLAS_SANTA[indice];
}

/**
 * Genera la respuesta cálida y festiva de Santa a partir de los datos de la carta.
 *
 * Punto de extensión para IA:
 * Para migrar a un modelo generativo en el futuro, basta con convertir esta función
 * en `async` y reemplazar la selección de plantillas por la llamada al SDK de IA
 * manteniendo el mismo contrato `CartaInput -> RespuestaSanta` (el endpoint ya usa `await`).
 */
export function generarRespuesta({
  nombre,
  ciudad,
  carta,
}: CartaInput): RespuestaSanta {
  const datosLimpios: CartaInput = {
    nombre: nombre.trim(),
    ciudad: ciudad.trim(),
    carta: carta.trim(),
  };

  const plantilla = seleccionarPlantilla(datosLimpios);
  const cuerpo = plantilla.construir(datosLimpios);

  const textoCompleto = [
    cuerpo.saludo,
    "",
    cuerpo.mensaje,
    "",
    cuerpo.despedida,
    "",
    cuerpo.firma,
  ].join("\n");

  return {
    ...cuerpo,
    sello: plantilla.sello,
    codigoPostal: plantilla.codigoPostal,
    textoCompleto,
  };
}
