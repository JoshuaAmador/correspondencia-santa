# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier persona escribir y enviar una carta al Polo Norte, recibir una postal festiva personalizada escrita por **Santa Claus** (con personalidad de genio de la ingeniería y la tecnología mediante la **API de Gemini**) y conservar el historial en la nube con **Google Cloud Firestore**.

El proyecto está construido con una arquitectura limpia, responsiva y lista para producción en **Google Cloud Run**, usando Application Default Credentials (ADC) sin archivos de credenciales en el repositorio.

---

## 2. Stack técnico

- **Framework:** Next.js `16.5.1` (App Router, Turbopack, `output: "standalone"`, `serverExternalPackages: ["@google-cloud/firestore"]`)
- **UI y librería base:** React `19.3.1`, TypeScript `5`
- **Inteligencia Artificial:** SDK oficial `@google/genai` (`^3.11.1`) usando la Interactions API (`ai.interactions.create`) con el modelo `gemini-3.5-flash-lite` (reemplazo oficial de `gemini-2.5-flash`, deprecado el 1 de diciembre de 2026) y clave vía `process.env.GEMINI_API_KEY`
- **Persistencia en la nube:** Google Cloud Firestore vía SDK oficial `@google-cloud/firestore` (`^9.4.1`) autenticado automáticamente con Application Default Credentials (`new Firestore()`)
- **Estilos:** Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`)
- **Tipografía:** `Lora` (serif para títulos y postal) y `Plus Jakarta Sans` (sans-serif para formularios y lectura móvil) vía `next/font/google`
- **Iconografía:** `lucide-react`
- **Runtime / Contenedor:** Node.js `22` (`node:22-alpine` en producción)
- **Despliegue objetivo:** Google Cloud Run (puerto `8080`, host `0.0.0.0`)

---

## 3. Funcionalidades

### Formulario de envío (`src/components/FormularioCarta.tsx`)
- Diseño responsivo en dos paneles en escritorio (`lg:grid-cols-12`) y en columna única en dispositivos móviles.
- **3 campos:**
  - **Tu nombre** (obligatorio)
  - **Tu ciudad** (obligatorio en formulario; opcional si se invoca `POST /api/santa` directamente)
  - **Tu carta para Santa** (obligatorio, contador de caracteres en tiempo real y límite máximo de `500` caracteres).
- **Chips de sugerencias rápidas:** 5 botones tipo píldora con mensajes navideños en español que rellenan automáticamente la carta y enfocan el campo para poder personalizarla.
- **Validación dual y manejo de errores:** validación inmediata en el cliente y en `POST /api/santa`, mostrando mensajes amigables en la interfaz si falta `GEMINI_API_KEY`, si la clave es inválida, si hay límite de cuota, si falla la escritura en Cloud Firestore o si falla la conexión.
- **Botón de envío:** `"Enviar carta al Polo Norte"` con estado deshabilitado durante la entrega.

### Postal de Santa con Gemini (`src/app/api/santa/route.ts`, `src/components/BuzonPostal.tsx` y `src/components/PostalSanta.tsx`)
- **Endpoint `POST /api/santa`:** recibe `{ nombre, carta }` (y opcionalmente `ciudad`) en JSON, consulta la API de Gemini mediante `@google/genai` leyendo `process.env.GEMINI_API_KEY` y aplica la `system_instruction` del Santa ingeniero del Polo Norte (entusiasmo navideño, humor geek, metáforas de programación/circuitos/trineo optimizado, empatía con el deseo del usuario y máximo 2 párrafos cortos en español).
- **Persistencia en Cloud Firestore:** tras recibir la respuesta de Santa, guarda el documento en la colección `cartas` con los campos `nombre`, `ciudad` (si se envió), `carta`, `respuesta` y `createdAt` (`Timestamp`).
- **Estado de carga festivo:** al enviar la carta, cambia automáticamente a la pestaña **"Postal de Santa"** (con scroll suave en móvil) y muestra `"Santa está escribiendo tu respuesta..."` mientras se genera y guarda la respuesta.
- **Formato de postal:** marco estilo correo aéreo navideño, matasellos (`PN-AI25`) con fecha, estampilla oficial `"Taller Tecnológico • IA"`, datos del remitente, respuesta generada en párrafos limpios, firma del taller tecnológico y extracto de la carta enviada.

### Cartas recientes desde Cloud Firestore (`src/components/BuzonPostal.tsx`, `src/app/api/carta/route.ts` y `src/lib/store.ts`)
- Pestaña **"Cartas recientes"** con contador dinámico de cartas persistidas.
- **Endpoint `GET /api/carta`:** consulta la colección `cartas` en Cloud Firestore ordenada por `createdAt` descendente con un límite de `20` documentos.
- Carga inicial desde `GET /api/carta`, actualización inmediata tras cada envío exitoso vía `POST /api/santa` y manejo de error explícito con botón **"Reintentar"** si falla la lectura de Firestore.
- Selección interactiva: al hacer clic en cualquier carta reciente, se abre su postal de respuesta completa en la pestaña **"Postal de Santa"**.

---

## 4. Estructura de archivos

```text
correspondencia-santa/
├── Dockerfile                        # Build multi-etapa para Cloud Run (0.0.0.0:8080)
├── .dockerignore                     # Excluye node_modules, .next, .git, .env*
├── .gcloudignore                     # Excluye node_modules, .next, .git, .env* para gcloud
├── .gitignore                        # Estándar Next.js + exclusión de .env*
├── SPEC.md                           # Especificación técnica del proyecto
├── next.config.ts                    # output: "standalone" + serverExternalPackages Firestore
├── package.json                      # Dependencias (@google/genai, @google-cloud/firestore, Next.js)
├── tsconfig.json                     # Configuración de TypeScript
├── eslint.config.mjs                 # Reglas de ESLint
├── public/                           # Recursos estáticos públicos
└── src/
    ├── app/
    │   ├── layout.tsx                # Fuentes Google, idioma es y metadatos
    │   ├── globals.css               # Paleta navideña cálida, bordes postales y animaciones
    │   ├── page.tsx                  # Página principal (renderiza CorrespondenciaApp)
    │   └── api/
    │       ├── santa/
    │       │   └── route.ts          # Endpoint POST con Gemini (@google/genai) + escritura en Firestore
    │       └── carta/
    │           └── route.ts          # Endpoint GET (top 20 desde Firestore) y POST con plantillas
    ├── components/
    │   ├── CorrespondenciaApp.tsx    # Orquestador de estado, fetch a /api/santa y /api/carta
    │   ├── FormularioCarta.tsx       # Panel izquierdo: inputs, sugerencias y validación
    │   ├── BuzonPostal.tsx           # Panel derecho: pestañas, carga, errores y reintento
    │   └── PostalSanta.tsx           # Tarjeta visual de la postal de respuesta (IA y plantillas)
    └── lib/
        ├── santa.ts                  # Tipos compartidos, validarCarta() y plantillas de respaldo
        └── store.ts                  # Cliente singleton de Cloud Firestore (colección "cartas") y errores
```

---

## 5. Cómo correr en local

### Requisitos previos
- Node.js `22+` y `npm`.
- Una clave válida de Google AI Studio en `GEMINI_API_KEY`.
- Proyecto de Google Cloud con **Cloud Firestore** en modo Nativo creado y **Application Default Credentials (ADC)** configuradas en local:
  ```bash
  gcloud auth application-default login
  gcloud config set project TU_PROJECT_ID
  ```
  *(No se guarda ningún archivo JSON de credenciales en el repositorio.)*

### Configurar la variable de entorno
Crea un archivo `.env.local` en la raíz del proyecto (ignorado por Git y Docker):
```bash
GEMINI_API_KEY=tu_api_key_de_gemini
```

### Modo desarrollo
```bash
npm install
npm run dev
```
La aplicación quedará disponible en `http://localhost:3000`.

### Modo producción (standalone, igual que en Cloud Run)
```bash
npm run build
cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/
GEMINI_API_KEY=tu_api_key_de_gemini PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
```
La aplicación quedará disponible en `http://localhost:8080`.

### Verificación de calidad
```bash
npx tsc --noEmit
npm run lint
npm run build
```

---

## 6. Cómo desplegar en Cloud Run

### Requisitos previos
- Tener instalado y autenticado `gcloud` CLI.
- Un proyecto de Google Cloud con las APIs de **Cloud Run**, **Cloud Build**, **Artifact Registry** y **Cloud Firestore** habilitadas, y una base de datos de Firestore creada.
- La cuenta de servicio de Cloud Run debe contar con el rol `roles/datastore.user` para leer y escribir en la colección `cartas` mediante ADC (sin subir llaves JSON).

### Despliegue directo desde el código fuente
Desde la raíz del proyecto:
```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --set-env-vars "GEMINI_API_KEY=tu_api_key_de_gemini"
```

> Recomendación para producción: almacena `GEMINI_API_KEY` en **Google Cloud Secret Manager** y móntala con `--set-secrets="GEMINI_API_KEY=GEMINI_API_KEY:latest"`. Cloud Firestore se autentica automáticamente con la identidad del servicio de Cloud Run (ADC).

Cloud Build detectará automáticamente el `Dockerfile` multi-etapa, respetará `.gcloudignore` / `.dockerignore` (excluyendo `node_modules`, `.next`, `.git` y `.env*`) y levantará el servicio escuchando en `0.0.0.0:8080`.

### Construcción y prueba local con Docker (opcional)
```bash
docker build -t correspondencia-santa .
docker run --rm -p 8080:8080 \
  -e GEMINI_API_KEY=tu_api_key_de_gemini \
  -e GOOGLE_APPLICATION_CREDENTIALS=/tmp/adc.json \
  -v "$HOME/.config/gcloud/application_default_credentials.json:/tmp/adc.json:ro" \
  correspondencia-santa
```

---

## 7. Decisiones tomadas

- **Cloud Firestore con ADC y cliente singleton (`src/lib/store.ts`):** se instanció `new Firestore()` sin argumentos y anclado a `globalThis` para reutilizar el cliente gRPC durante recargas en caliente (HMR) y autenticar automáticamente vía ADC tanto en local (`gcloud auth application-default login`) como en Cloud Run, evitando llaves JSON en el código.
- **Esquema limpio en colección `cartas`:** cada documento almacena exactamente `nombre`, `ciudad` (omitido si no se proporciona para evitar propiedades `undefined` en Firestore), `carta`, `respuesta` (texto plano legible en consola) y `createdAt` (`Timestamp`), mientras el lector reconstruye los metadatos visuales de la postal.
- **`serverExternalPackages` en Next.js 16 (`next.config.ts`):** se declaró `@google-cloud/firestore` como paquete externo de servidor para evitar problemas de empaquetado con gRPC y archivos `.proto` en Turbopack y preservar el trazado limpio en `output: "standalone"`.
- **SDK oficial `@google/genai` y Interactions API:** `POST /api/santa` utiliza `@google/genai` (`^3.11.1`) con `ai.interactions.create({ model, system_instruction, input, store: false })`, leyendo la clave únicamente desde `process.env.GEMINI_API_KEY`.
- **Sustitución de modelo deprecado (`gemini-2.5-flash` → `gemini-3.5-flash-lite`):** `gemini-2.5-flash` fue deprecado y retirado el 1 de diciembre de 2026; se configuró su reemplazo oficial `gemini-3.5-flash-lite` (con `thinking_level: "minimal"`), logrando respuestas rápidas (~1–2 s).
- **Manejo estructurado de errores (Gemini y Firestore):** se separaron los bloques de fallo de Gemini y de Cloud Firestore con mensajes amigables y accionables en español (credenciales ADC faltantes, permisos `roles/datastore.user`, base de datos no creada, clave de Gemini o cuota) sin exponer trazas ni secretos, y con botón de reintento en **"Cartas recientes"**.
- **Compatibilidad con Next.js 16 (`cacheComponents: true`):** en `GET /api/carta` se usa `await connection()` de `next/server` junto con `Cache-Control: no-store`.

---

## 8. Pendientes

- **Moderación y protección anti-abuso:** agregar limitación de tasa (*rate limiting*) en `POST /api/santa` y filtrado adicional de contenido antes de persistir o mostrar cartas en la pestaña pública **"Cartas recientes"**.
- **Respuesta en streaming:** habilitar `stream: true` en `ai.interactions.create` para mostrar la respuesta de Santa palabra por palabra mientras se genera.
- **Paginación del historial:** añadir paginación por cursor (`startAfter(lastDoc)`) en `GET /api/carta` para explorar más allá de las 20 cartas más recientes en Cloud Firestore.
- **Compartir / descargar postal:** añadir opción para copiar el texto de la postal o descargarla como imagen para compartir en redes o mensajería.
- **Pruebas automatizadas:** incorporar pruebas unitarias para validaciones y `store.ts` (con Firestore Emulator / mocks en Vitest) y pruebas E2E del flujo completo (Playwright).
