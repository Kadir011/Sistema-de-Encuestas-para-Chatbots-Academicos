<div align="center">

<br/>

<img src="https://img.shields.io/badge/-%F0%9F%A4%96%20CHATBOT%20SURVEY%20PLATFORM-1e1b4b?style=for-the-badge&labelColor=312e81&color=4338ca&logoColor=white" alt="ChatBot Survey Platform" height="52"/>

<h3>Plataforma full-stack de investigación sobre el uso de chatbots de IA en la educación</h3>

<p>
  Encuestas diferenciadas para estudiantes y docentes, estadísticas y exportación a Excel,<br/>
  progreso personal en el tiempo y un análisis personalizado generado con IA.
</p>

[![Demo](https://img.shields.io/badge/🌐_Demo-chatbot--surveys--frontend.vercel.app-4338ca?style=for-the-badge&labelColor=312e81)](https://chatbot-surveys-frontend.vercel.app/)

[![CI](https://github.com/Kadir011/Sistema-de-Encuestas-para-Chatbots-Academicos/actions/workflows/ci.yml/badge.svg)](https://github.com/Kadir011/Sistema-de-Encuestas-para-Chatbots-Academicos/actions/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white&labelColor=0d1117)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=flat-square&logo=vite&logoColor=white&labelColor=0d1117)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-22-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white&labelColor=0d1117)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-ffffff?style=flat-square&logo=express&logoColor=white&labelColor=0d1117)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-00E599?style=flat-square&logo=postgresql&logoColor=white&labelColor=0d1117)](https://neon.tech/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white&labelColor=0d1117)](https://tailwindcss.com/)
[![Gemini](https://img.shields.io/badge/Gemini-Flash_Lite-4285F4?style=flat-square&logo=google&logoColor=white&labelColor=0d1117)](https://ai.google.dev/)

![Tests](https://img.shields.io/badge/tests-108_passing-22c55e?style=flat-square&labelColor=0d1117)
![SOLID](https://img.shields.io/badge/SOLID-6366f1?style=flat-square&labelColor=0d1117)
![Patterns](https://img.shields.io/badge/Repository_·_Factory_·_Strategy_·_Observer-f59e0b?style=flat-square&labelColor=0d1117)
![Idempotency](https://img.shields.io/badge/Idempotencia_en_2_capas-0ea5e9?style=flat-square&labelColor=0d1117)

</div>

---

## Descripción general

Las instituciones educativas quieren saber si estudiantes y docentes usan de verdad los chatbots de IA, para qué y con qué resultado. Esa información suele quedar repartida en formularios sueltos, sin estructura y sin forma de comparar roles, instituciones o la evolución en el tiempo.

**ChatBot Survey Platform** centraliza la recolección en formularios distintos para cada rol y guarda las respuestas en un esquema relacional pensado para filtrar y comparar. Además, resuelve problemas que suelen quedar fuera:

| | Qué | Cómo |
|---|---|---|
| 🧾 | Un doble clic en **Enviar** no crea dos encuestas | Cabecera `Idempotency-Key` + índice `UNIQUE (user_id, día)` en PostgreSQL |
| 📈 | Cada persona ve su propia evolución | Línea de tiempo personal comparada con el promedio anónimo de su rol |
| 🤖 | La IA da un análisis útil, no genérico | Gemini recibe solo el historial del propio usuario y devuelve JSON estructurado |
| ⚡ | La IA nunca frena el envío | Se genera en segundo plano con el patrón Observer |
| 📊 | El equipo de investigación exporta sin procesar datos a mano | Excel con varias hojas, estilos y filtros por fecha, experiencia y país |
| 🔒 | La seguridad se prueba, no se supone | Controles en el servidor cubiertos por tests y un CI en cada push |

<details>
<summary><strong>📑 Tabla de contenidos</strong></summary>

- [Descripción general](#descripción-general)
- [🌐 Demo](#-demo)
- [✨ Funcionalidades](#-funcionalidades)
- [🏗️ Arquitectura](#️-arquitectura)
- [🧠 Decisiones de ingeniería](#-decisiones-de-ingeniería)
  - [SOLID en la práctica](#solid-en-la-práctica)
  - [Patrones de diseño](#patrones-de-diseño)
  - [Idempotencia y concurrencia](#idempotencia-y-concurrencia)
  - [Análisis personalizado con IA](#análisis-personalizado-con-ia)
- [🔒 Seguridad](#-seguridad)
- [🗄️ Modelo de datos](#️-modelo-de-datos)
- [🧰 Stack tecnológico](#-stack-tecnológico)
- [🚀 Puesta en marcha](#-puesta-en-marcha)
  - [Instalación local](#instalación-local)
  - [Variables de entorno](#variables-de-entorno)
  - [Scripts](#scripts)
- [📡 API](#-api)
- [✅ Tests y CI](#-tests-y-ci)
- [☁️ Despliegue](#️-despliegue)
- [📁 Estructura del proyecto](#-estructura-del-proyecto)
- [📝 Changelog](#-changelog)
  - [v4.1.0 — Auditoría de seguridad, tests y CI](#v410--auditoría-de-seguridad-tests-y-ci)
- [👤 Desarrollador](#-desarrollador)

</details>

---

## 🌐 Demo

> Frontend en **Vercel** · API en **Render** · PostgreSQL serverless en **Neon**

| Servicio | URL |
|---|---|
| 🖥️ Frontend | [chatbot-surveys-frontend.vercel.app](https://chatbot-surveys-frontend.vercel.app/) |
| ⚙️ API | [chatbot-surveys-backend.onrender.com](https://chatbot-surveys-backend.onrender.com) |

El plan gratuito de Render se duerme cuando no hay tráfico, así que la primera petición puede tardar unos 30 s.

| Ruta | Quién | Descripción |
|---|---|---|
| `/` | Todos | Página de inicio |
| `/login` · `/register` → `/register/:role` | Todos | Inicio de sesión por rol y registro como estudiante o docente |
| `/dashboard` | Usuarios con sesión | Resumen personal o global, según el rol |
| `/student-survey` · `/teacher-survey` | Estudiante · Docente | Formulario de encuesta de cada rol |
| `/my-surveys` | Usuarios con sesión | Historial propio con edición y borrado |
| `/my-progress` | Usuarios con sesión | Evolución personal, comparación con la cohorte e insight de IA |
| `/statistics` | Usuarios con sesión | Estadísticas con gráficos |
| `/profile` · `/settings` | Usuarios con sesión | Datos de la cuenta, contraseña y tema claro/oscuro |
| `/admin` · `/users` | Admin | Panel de administración, exportación y gestión de usuarios |

---

## ✨ Funcionalidades

| Módulo | Para | Detalles |
|---|---|---|
| 🎓 **Encuesta de estudiantes** | Estudiantes | Chatbots usados · frecuencia · utilidad y experiencia (1-5) · tareas · chatbot preferido · comparación de efectividad · intención de seguir usándolos · recomendación |
| 👨‍🏫 **Encuesta de docentes** | Docentes | Chatbots · cursos · propósitos · resultados · desafíos · ventajas y preocupaciones · recursos necesarios · tipo de institución · países · años de experiencia |
| 📈 **Mi progreso** | Todos | Línea de tiempo de sus respuestas · comparación con el promedio anónimo de su rol · tasa de recomendación |
| 🤖 **Insight con IA** | Todos | Resumen de 2 a 4 frases y 2 o 3 recomendaciones, generado a partir del propio historial → [detalles](#análisis-personalizado-con-ia) |
| 📊 **Estadísticas** | Todos · Admin | Personales para cada usuario y globales para el admin: chatbots más usados, tareas, frecuencia, países, instituciones, propósitos y desafíos |
| 📥 **Exportación a Excel** | Admin | Encuestas completas y estadísticas en varias hojas con estilos · filtros por fechas, experiencia y país |
| 👥 **Gestión de usuarios** | Admin | Alta, edición de rol y baja de usuarios · estadísticas de altas por semana y mes |
| 👤 **Cuenta** | Todos | Edición de usuario y email confirmando la contraseña actual · cambio de contraseña con medidor de fuerza · tema claro/oscuro |

---

## 🏗️ Arquitectura

```mermaid
flowchart TB
    subgraph FE["🖥️ Frontend · React 19 + Vite (Vercel)"]
        UI["Páginas y componentes"] --> CTX["Context API<br/>Auth · Theme · Survey"]
        CTX --> SVC["services/api.js<br/>Axios + JWT"]
    end

    SVC -- "REST · JSON · HTTPS" --> MW

    subgraph BE["⚙️ Backend · Express 5 (Render)"]
        MW["Middlewares<br/>rate limit · auth · idempotencia · validación"] --> CTRL["Controllers (thin)"]
        CTRL --> SRV["Services<br/>AuthService · SurveyService"]
        SRV --> REPO["Repositories<br/>(interfaces)"]
        REPO --> MOD["Models<br/>SQL parametrizado"]
        SRV -. "publica eventos" .-> BUS(("DomainEventBus"))
        BUS -.-> L1["AuditListener"]
        BUS -.-> L2["MetricsListener"]
        BUS -.-> L3["InsightListener"]
    end

    MOD -- "pg.Pool · PgBouncer" --> DB[("PostgreSQL · Neon")]
    L3 -- "REST · salida estructurada" --> AI["Google Gemini"]
    L3 --> DB
```

Los controladores solo traducen HTTP a llamadas de servicio. Las reglas de negocio (propiedad de las encuestas, estadísticas, autenticación) viven en `services/` y se prueban sin levantar el servidor.

---

## 🧠 Decisiones de ingeniería

### SOLID en la práctica

| Principio | Dónde | Qué evita |
|---|---|---|
| **S** — Responsabilidad única | Controladores thin · `AuthService` · `SurveyService` | Controladores largos que mezclan HTTP con reglas de negocio |
| **O** — Abierto/cerrado | `createSurveyController(type)` · `ValidatorFactory` | Duplicar el controlador por cada tipo de encuesta o tocar reglas existentes para añadir otras |
| **L** — Sustitución de Liskov | `StudentSurveyRepository` y `TeacherSurveyRepository` implementan `ISurveyRepository` | Sorpresas al intercambiar repositorios |
| **I** — Segregación de interfaces | `ISurveyRepository` · `IUserRepository` | Interfaces infladas con métodos que nadie usa |
| **D** — Inversión de dependencias | Los servicios dependen de las interfaces y las factories crean las clases concretas | Reescribir servicios al cambiar de base de datos (el paso de MongoDB a PostgreSQL no tocó controladores ni servicios) |

### Patrones de diseño

| Patrón | Dónde | Por qué |
|---|---|---|
| **Factory Method** | `SurveyRepositoryFactory` · `SurveyServiceFactory` | Crea la implementación correcta para `student` o `teacher` sin `if` repartidos por el código |
| **Repository** | `repositories/` | Aísla el acceso a datos: el cambio de motor quedó dentro de `models/` |
| **Strategy** | `ValidationService.js` | Reglas intercambiables (`RequiredFieldRule`, `RangeRule`, `ConditionalRule`…) que `ValidatorFactory` combina según el caso de uso |
| **Observer** | `EventEmitterService.js` + `listeners/` | Los servicios publican eventos (`USER_REGISTERED`, `STUDENT_SURVEY_CREATED`…) sin saber quién los escucha: auditoría, métricas e IA se añaden sin tocar el servicio |
| **Middleware pipeline** | `routes/` | Cada petición pasa por `rate limit → verifyToken → idempotencia → sanitizeInput → validación → controlador` |
| **Context + custom hooks** | `contexts/` · `hooks/` | Estado global y lógica reutilizable en el frontend (`useAuth`, `useForm`, `usePagination`, `useToast`…) |

```js
// OCP: un solo controlador sirve a los dos tipos de encuesta
const ctrl = createSurveyController('teacher');
router.post('/', verifyTeacher, idempotencyMiddleware, sanitizeInput, validateTeacherSurvey, ctrl.create);
```

### Idempotencia y concurrencia

**El problema:** el usuario hace doble clic en **Enviar** o la red reintenta la petición. Llegan dos `POST` casi a la vez con los mismos datos.

**La solución son dos capas: la primera ayuda y la base de datos garantiza.**

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant API as Express
    participant IDEM as Idempotency cache
    participant DB as PostgreSQL
    participant BUS as EventBus
    participant AI as Gemini

    U->>API: POST /api/student-surveys<br/>Idempotency-Key: uuid
    API->>IDEM: ¿(usuario, ruta, key) ya procesada?
    alt Repetida
        IDEM-->>U: Misma respuesta 201 (Idempotent-Replayed)
    else Nueva
        API->>DB: INSERT … (UNIQUE user_id + día)
        alt Ya hay una encuesta hoy
            DB-->>U: 409 · "Solo se permite una encuesta por día"
        else OK
            DB-->>API: fila creada
            API-->>U: 201 Created
            API--)BUS: STUDENT_SURVEY_CREATED
            BUS--)AI: genera el insight en segundo plano
        end
    end
```

| Mecanismo | Detalle |
|---|---|
| **Idempotency-Key** | Cabecera opcional en los `POST` críticos. La respuesta se cachea 24 h por **usuario + ruta + clave**, así que nadie puede recuperar la respuesta de otra persona reutilizando su clave |
| **Índice único por día** | `(user_id, created_at::date)` impide encuestas duplicadas aunque dos peticiones lleguen en el mismo milisegundo; el error `23505` se devuelve como `409` |
| **Pool de conexiones** | Hasta `DB_POOL_MAX` conexiones sobre el pooler (PgBouncer) de Neon |
| **Transacciones con reintentos** | `transaction()` reintenta los errores `40001` (serialización) y `40P01` (deadlock) con backoff de 100 → 200 → 400 ms |
| **Consultas en paralelo** | Las estadísticas y la exportación lanzan sus consultas con `Promise.all` |

### Análisis personalizado con IA

Cada vez que alguien envía una encuesta, `InsightListener` marca su análisis como `pending` y lo genera **en segundo plano**. Si la IA falla o tarda, el envío de la encuesta ya terminó y no se ve afectado.

| Aspecto | Decisión |
|---|---|
| Modelo | `gemini-3.1-flash-lite` (capa gratuita) por REST, sin SDK adicional |
| Datos enviados | Solo las respuestas del propio usuario (máx. 10 encuestas). **Nunca** el usuario, el email ni datos de otras personas |
| Salida | JSON validado con `responseSchema`: `summary` (2-4 frases) + `recommendations` (2-3) |
| Errores | Reintentos solo ante 429/503 (1,5 s → 3 s); el resto se guarda como `failed` con el motivo |
| Almacenamiento | Tabla `ai_insights`: un análisis vivo por usuario, que se actualiza en cada envío |
| Seguridad | La IA no tiene herramientas ni acceso a datos: solo redacta texto, que React muestra escapado |

---

## 🔒 Seguridad

La aplicación pasó una auditoría de seguridad que revisó control de acceso, asignación de campos, fuerza bruta, secretos, inyección y XSS. Todos los controles se ejecutan **en el servidor** y la mayoría están cubiertos por tests.

| Área | Control |
|---|---|
| Control de acceso | Las rutas de administración comprueban el rol en el servidor (`verifyAdmin`) · cada usuario solo puede ver, editar o borrar sus encuestas y consultar su propio perfil · el rol se lee de la base de datos, nunca del token |
| Asignación de campos | El dueño de una encuesta sale siempre de la sesión, nunca del body · el registro rechaza `role: admin` · solo el admin puede cambiar roles |
| Fuerza bruta | Login limitado a 5 intentos fallidos por cuenta y 30 por IP cada 15 min · también el registro, la edición de perfil y el cambio de contraseña · se lee la IP real detrás del proxy de Render |
| Contraseñas | bcrypt (10 rondas) · mínimo 8 caracteres con mayúscula, minúscula, número y carácter especial · cambiar datos sensibles exige la contraseña actual |
| Inyección SQL | Todas las consultas usan parámetros (`$1, $2…`) · los `SET` dinámicos solo admiten columnas de una lista fija |
| XSS | React escapa todo el texto · el servidor elimina etiquetas HTML de la entrada |
| Errores | En producción, los errores 5xx devuelven un mensaje genérico y el detalle va al log del servidor |
| Endpoints internos | `/api/metrics` solo para admin · `/api/health` no expone memoria ni entorno |
| Secretos | Todas las claves vienen de variables de entorno · `.env` está en `.gitignore` en todo el repo · la clave de Gemini nunca llega al navegador |
| CI/CD | El workflow del agente de IA de GitHub solo se activa con comentarios del dueño o de colaboradores |

> ¿Encontraste una vulnerabilidad? Escribe al desarrollador (ver [Desarrollador](#-desarrollador)) en lugar de abrir un issue público.

---

## 🗄️ Modelo de datos

```mermaid
erDiagram
    users ||--o{ student_surveys : "responde"
    users ||--o{ teacher_surveys : "responde"
    users ||--o| ai_insights : "tiene"

    users {
        serial id PK
        varchar username UK
        varchar email UK
        varchar password "bcrypt"
        varchar role "student | teacher | admin"
        timestamptz created_at
    }
    student_surveys {
        serial id PK
        int user_id FK
        boolean has_used_chatbot
        text_array chatbots_used
        varchar usage_frequency
        smallint usefulness_rating "1-5"
        text_array tasks_used_for
        smallint overall_experience "1-5"
        varchar preferred_chatbot
        boolean would_recommend
        text additional_comments
        timestamptz created_at
    }
    teacher_surveys {
        serial id PK
        int user_id FK
        boolean has_used_chatbot
        text_array chatbots_used
        text_array courses_used
        text_array purposes
        text_array challenges
        varchar likelihood_future_use
        text_array countries
        varchar institution_type
        text additional_comments
        timestamptz created_at
    }
    ai_insights {
        serial id PK
        int user_id FK "UNIQUE"
        varchar survey_type
        varchar status "pending | ready | failed"
        text summary
        text_array recommendations
        varchar model
        timestamptz updated_at
    }
```

**Restricciones en la base de datos:** reglas reales de PostgreSQL, así que los datos inválidos se rechazan aunque el código tenga un fallo.

| Tabla | Restricción |
|---|---|
| `users` | `username` y `email` únicos · `role IN ('student','teacher','admin')` |
| `student_surveys` | `usefulness_rating` y `overall_experience` entre 1 y 5 · una encuesta por usuario y día · se borran con su usuario (`ON DELETE CASCADE`) |
| `teacher_surveys` | Una encuesta por usuario y día · `ON DELETE CASCADE` |
| `ai_insights` | Un análisis por usuario · `status IN ('pending','ready','failed')` · `ON DELETE CASCADE` |

El esquema completo está en [`backend/databases/init.sql`](backend/databases/init.sql). Es idempotente (`IF NOT EXISTS`) y se aplica con `npm run migrate`.

---

## 🧰 Stack tecnológico

| Capa | Tecnología | Versión | Uso |
|---|---|---|---|
| UI | React · React Router | 19 · 7 | SPA y enrutado por rol |
| Estilos | Tailwind CSS | 4 | Diseño y tema claro/oscuro |
| Gráficos | Chart.js · react-chartjs-2 | 4 · 5 | Estadísticas y progreso |
| Excel | xlsx-js-style | 1.2 | Exportación con estilos |
| Build | Vite | 7 | Desarrollo y build del frontend |
| Runtime | Node.js | 22 | Backend y tests |
| API | Express | 5 | Servidor REST |
| Base de datos | PostgreSQL en Neon · `pg` | — · 8 | Datos relacionales sobre el pooler de Neon |
| Autenticación | jsonwebtoken · bcrypt | 9 · 6 | JWT y hash de contraseñas |
| Seguridad | express-rate-limit | 8 | Límite de intentos |
| IA | Google Gemini | Flash Lite | Insight personalizado |
| Tests | `node:test` | integrado en Node | Tests unitarios sin dependencias extra |
| CI | GitHub Actions | — | Tests, build y auditoría en cada push |
| Hosting | Vercel · Render · Neon | — | Frontend · API · base de datos |

---

## 🚀 Puesta en marcha

**Requisitos:** Node.js **22** o superior, npm, Git y una base de datos PostgreSQL (un proyecto gratuito en [Neon](https://neon.tech/) es suficiente). Opcional: una API key de [Gemini](https://aistudio.google.com/) para el insight con IA.

### Instalación local

```bash
git clone https://github.com/Kadir011/Sistema-de-Encuestas-para-Chatbots-Academicos.git
cd Sistema-de-Encuestas-para-Chatbots-Academicos

# Backend
cd backend
npm install
cp .env.example .env        # rellena tus valores (ver abajo)
npm run migrate             # crea tablas e índices
npm run seed                # crea el usuario administrador inicial
npm run dev                 # http://localhost:5000

# Frontend (en otra terminal)
cd frontend
npm install
echo "VITE_API_URL=http://localhost:5000/api" > .env
npm run dev                 # http://localhost:5173
```

> [!WARNING]
> `npm run seed` crea un administrador con credenciales iniciales (ver `backend/databases/seed.js`). Cambia su contraseña desde **Configuración** en cuanto entres, y siempre antes de desplegar.

En Linux o macOS también puedes usar `./setup.sh`, que instala las dependencias y prepara la base de datos.

### Variables de entorno

Copia `backend/.env.example` a `backend/.env`. **Nunca subas `.env` al repositorio:** está ignorado por Git.

| Variable | Obligatoria | Descripción |
|---|:---:|---|
| `DATABASE_URL` | ✅ | Connection string *pooled* de Neon (host con `-pooler`) |
| `JWT_SECRET` | ✅ | Clave larga y aleatoria para firmar los JWT, distinta en cada entorno |
| `FRONTEND_URL` | ✅ | Origen permitido por CORS, p. ej. `http://localhost:5173` o tu dominio de Vercel |
| `NODE_ENV` | ✅ | `development` en local (muestra el detalle de los errores) · `production` en Render |
| `JWT_EXPIRE` | ⚪ | Duración del token (por defecto `7d`) |
| `PORT` | ⚪ | Puerto de la API (por defecto `5000`) |
| `DB_POOL_MAX` · `DB_IDLE_TIMEOUT` · `DB_CONN_TIMEOUT` | ⚪ | Ajustes del pool (por defecto 10 · 30000 ms · 5000 ms) |
| `GEMINI_API_KEY` | ⚪ | Activa el insight con IA; sin ella el análisis queda como `failed` |
| `VITE_API_URL` | ✅ | **Frontend** (`frontend/.env`): URL de la API, p. ej. `http://localhost:5000/api` |

✅ obligatoria · ⚪ opcional (la función se desactiva o usa el valor por defecto)

### Scripts

| Carpeta | Comando | Qué hace |
|---|---|---|
| `backend` | `npm run dev` | API con recarga automática (nodemon) |
| `backend` | `npm start` | API en modo producción |
| `backend` | `npm run migrate` | Aplica `databases/init.sql` |
| `backend` | `npm run seed` | Crea el administrador inicial si no existe |
| `backend` · `frontend` | `npm test` | Tests unitarios |
| `frontend` | `npm run dev` · `npm run build` | Servidor de desarrollo · build de producción |
| `frontend` | `npm run lint` | ESLint |

---

## 📡 API

Todas las rutas usan el prefijo `/api`. Las marcadas con 🔒 necesitan la cabecera `Authorization: Bearer <token>`.

<details>
<summary><strong>🔑 Autenticación — <code>/api/auth</code></strong></summary>

| Método | Ruta | Acceso | Descripción |
|:---:|---|---|---|
| `POST` | `/register` | Público · rate limit | Registro como estudiante o docente (admite `Idempotency-Key`) |
| `POST` | `/login` | Público · rate limit | Inicio de sesión por rol; devuelve el JWT |
| `GET` | `/profile` | 🔒 | Perfil del usuario autenticado |
| `PUT` | `/profile` | 🔒 · rate limit | Cambiar usuario o email (pide la contraseña actual) |
| `PUT` | `/password` | 🔒 · rate limit | Cambiar contraseña |
| `POST` | `/logout` | 🔒 | Cerrar sesión |

</details>

<details>
<summary><strong>🎓 Encuestas de estudiantes — <code>/api/student-surveys</code></strong></summary>

| Método | Ruta | Acceso | Descripción |
|:---:|---|---|---|
| `POST` | `/` | 🔒 | Crear encuesta (una por día, admite `Idempotency-Key`) |
| `GET` | `/` | 🔒 Admin | Todas las encuestas |
| `GET` | `/my-surveys` | 🔒 | Mis encuestas |
| `GET` | `/statistics` | 🔒 | Globales para el admin, personales para el resto |
| `GET` | `/my-statistics` | 🔒 | Mis estadísticas |
| `GET` | `/my-progress` | 🔒 | Mi evolución y el promedio de la cohorte |
| `GET` | `/my-insight` | 🔒 | Mi análisis con IA |
| `GET` · `PUT` · `DELETE` | `/:id` | 🔒 Dueño o admin | Ver, editar o borrar una encuesta |

</details>

<details>
<summary><strong>👨‍🏫 Encuestas de docentes — <code>/api/teacher-surveys</code></strong></summary>

| Método | Ruta | Acceso | Descripción |
|:---:|---|---|---|
| `POST` | `/` | 🔒 Docente o admin | Crear encuesta (una por día, admite `Idempotency-Key`) |
| `GET` | `/` | 🔒 Admin | Todas las encuestas |
| `GET` | `/my-surveys` · `/my-progress` · `/my-insight` | 🔒 Docente o admin | Mis encuestas, mi evolución y mi análisis con IA |
| `GET` | `/statistics` · `/my-statistics` | 🔒 | Estadísticas (globales solo para el admin) |
| `GET` · `PUT` · `DELETE` | `/:id` | 🔒 Dueño o admin | Ver, editar o borrar una encuesta |

</details>

<details>
<summary><strong>👥 Usuarios, exportación y sistema</strong></summary>

| Método | Ruta | Acceso | Descripción |
|:---:|---|---|---|
| `GET` | `/users` · `/users/statistics` | 🔒 Admin | Listado y estadísticas de usuarios |
| `POST` | `/users` | 🔒 Admin | Crear usuario con cualquier rol |
| `GET` | `/users/:id` | 🔒 Dueño o admin | Ver un usuario |
| `PUT` | `/users/:id` | 🔒 Dueño o admin | Editar usuario (solo el admin cambia roles) |
| `DELETE` | `/users/:id` | 🔒 Admin | Eliminar usuario (no a sí mismo) |
| `GET` | `/export/student-surveys` · `/export/teacher-surveys` · `/export/statistics` | 🔒 Admin | Datos para el Excel (filtros `startDate`, `endDate`, `hasExperience`, `country`) |
| `GET` | `/health` | Público | Estado de la API y de la base de datos |
| `GET` | `/metrics` | 🔒 Admin | Contadores del patrón Observer |

</details>

---

## ✅ Tests y CI

```bash
cd backend  && npm test     # 60 tests
cd frontend && npm test     # 48 tests
```

Los tests usan el runner integrado de Node (`node:test`), con datos ficticios y **sin conectarse a la base de datos ni a Gemini**.

| Suite | Qué cubre |
|---|---|
| Backend · control de acceso | `verifyAdmin`, `verifyTeacher`, `verifyOwnership` y `verifyToken` (tokens falsos o caducados, rol leído de la BD) |
| Backend · encuestas | El `user_id` del body se ignora · otro usuario no puede ver, editar ni borrar una encuesta ajena |
| Backend · autenticación | No se puede registrar un admin · nunca se devuelve la contraseña · el mismo error exista o no el email |
| Backend · validación | Contraseña fuerte · roles válidos · ratings de 1 a 5 · limpieza de HTML |
| Backend · middlewares | 429 al 6.º intento fallido · caché de idempotencia separada por usuario · errores 5xx sin detalles |
| Frontend · utilidades | Validadores de formularios y encuestas · formatos · ordenar, filtrar y agrupar |

Cada push y pull request a `main` ejecuta [GitHub Actions](.github/workflows/ci.yml):

```mermaid
flowchart LR
    P["push / PR a main"] --> B & F
    subgraph B["Backend"]
        B1["npm install"] --> B2["npm test"] --> B3["npm audit<br/>(informativo)"]
    end
    subgraph F["Frontend"]
        F1["npm install"] --> F2["npm test"] --> F3["lint<br/>(informativo)"] --> F4["build"] --> F5["npm audit<br/>(informativo)"]
    end
```

| Job | Bloquea el merge | Informativo |
|---|---|---|
| **Backend** | Tests | `npm audit` |
| **Frontend** | Tests · build | ESLint · `npm audit` |

El CI usa valores ficticios para todos los secretos: nunca se conecta a Neon ni a Gemini.

---

## ☁️ Despliegue

| Parte | Plataforma | Pasos |
|---|---|---|
| Base de datos | **Neon** | Crear el proyecto y copiar el connection string *pooled* · aplicar el esquema con `npm run migrate` |
| API | **Render** (Web Service) | Root directory `backend` · build `npm install` · start `npm start` · variables de [la tabla](#variables-de-entorno) con `NODE_ENV=production` · health check en `/api/health` |
| Frontend | **Vercel** | Root directory `frontend` · `VITE_API_URL` apuntando a la API · `vercel.json` redirige las rutas de la SPA |

Después de desplegar, comprueba el login, el envío de una encuesta, *Mi progreso* y una exportación a Excel.

---

## 📁 Estructura del proyecto

```text
.
├── .github/workflows/
│   ├── ci.yml                      # tests, build y auditoría
│   └── opencode.yml                # agente de IA (solo dueño/colaboradores)
├── backend/
│   ├── config/database.js          # pg.Pool · transacciones con reintentos
│   ├── controllers/                # thin controllers (auth, survey, user, export)
│   ├── databases/                  # init.sql · migrate.js · seed.js
│   ├── listeners/                  # Observer: Audit · Metrics · Insight
│   ├── middlewares/
│   │   ├── authMiddleware.js       # JWT · roles · propiedad
│   │   ├── rateLimitMiddleware.js  # límite de intentos
│   │   ├── idempotencyMiddleware.js
│   │   ├── errorMaskMiddleware.js  # errores 5xx sin detalles
│   │   └── validationMiddleware.js # Strategy + saneado
│   ├── models/                     # User · StudentSurvey · TeacherSurvey · AIInsight
│   ├── repositories/               # interfaces + implementaciones (Repository/Factory)
│   ├── routes/
│   ├── services/                   # Auth · Survey · Validation · EventEmitter · AIInsight
│   ├── tests/                      # 60 tests (node:test)
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/             # admin · auth · common · dashboard · layout · surveys
│   │   ├── contexts/               # Auth · Theme · Survey
│   │   ├── hooks/                  # useAuth · useForm · usePagination · useToast…
│   │   ├── pages/                  # Dashboard · MyProgress · Statistics · AdminPanel…
│   │   ├── services/               # api.js · authService · surveyService · exportService
│   │   └── utils/                  # validators · formatters · helpers · constants
│   ├── tests/                      # 48 tests (node:test)
│   └── vercel.json
└── setup.sh
```

---

## 📝 Changelog

### v4.1.0 — Auditoría de seguridad, tests y CI
- **Seguridad:** el dueño de una encuesta sale siempre de la sesión · `GET /users/:id` solo para el dueño o el admin · límite de intentos en login, registro, perfil y contraseña · caché de idempotencia separada por usuario · errores 5xx sin detalles internos · `/api/metrics` solo para admin · `.gitignore` en la raíz · workflow de IA de GitHub restringido a colaboradores
- **Calidad:** 108 tests unitarios (60 backend + 48 frontend) · CI en GitHub Actions con tests, build, lint y `npm audit`

<details>
<summary><strong>Versiones anteriores</strong></summary>

**v4.0 — PostgreSQL (Neon), Mi progreso e insight con IA**
- Vuelta de MongoDB a PostgreSQL serverless en Neon sin tocar servicios ni controladores
- Edición de perfil y cambio de contraseña con confirmación
- *Mi progreso* con comparación anónima por cohorte
- Insight personalizado con Gemini generado en segundo plano

**v3.0 — MongoDB Atlas**
- Migración temporal a MongoDB Atlas con Mongoose

**v2.0 — Arquitectura SOLID e idempotencia**
- Repository, Service Layer, Factory, Strategy y Observer
- Middleware `Idempotency-Key` e índice único por usuario y día

**v1.0 — Lanzamiento**
- Encuestas por rol, estadísticas y exportación a Excel

</details>

---

## 👤 Desarrollador

<div align="center">

**Kadir Barquet Bravo**

Full-Stack Developer — Guayaquil, Ecuador · *Open to remote opportunities*

[![LinkedIn](https://img.shields.io/badge/LinkedIn-kadir--barquet--bravo-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/kadir-barquet-bravo/)
[![GitHub](https://img.shields.io/badge/GitHub-Kadir011-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Kadir011)
[![Email](https://img.shields.io/badge/Email-barquetbravokadir%40gmail.com-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:barquetbravokadir@gmail.com)

<sub>React 19 · Express 5 · PostgreSQL (Neon) · Gemini · Vercel + Render · v4.1.0</sub>

</div>