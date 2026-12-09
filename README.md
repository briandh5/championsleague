# La Previa · Champions con tus amigos

App #4 del reto de 100 apps. Coordina con tus amigos dónde ver cada partido de la
Champions: mapa ilustrado con pines y hashtags, calendario por fases con marcador en vivo,
recordatorios, compartir plan, Google Calendar, chat por plan y un chat en vivo general.
Con Supabase conectado, todo lo que alguien agrega se ve al momento en todos los dispositivos.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS 3 · SVG con d3-geo ·
Framer Motion · Lucide · Supabase (Postgres + Realtime). Toda la interfaz vive en un solo componente:
[`components/LaPrevia.tsx`](components/LaPrevia.tsx).

## Qué hace

| Parte | Detalle |
| --- | --- |
| Mapa caricatura | Dibujo SVG del mundo (Natural Earth + estados de EE. UU. incluidos en la app, sin APIs ni mosaicos). Arranca con el mundo completo dividido solo en continentes; al tocar uno, el mapa se acerca solo a esa zona (o pellizcas con dos dedos) y entonces aparecen los países. Ya en países se nombran todos los países del mundo (los 236 de Natural Earth, en español), según el espacio y su tamaño, y arriba un letrero dice en qué país (y estado, al acercar más) está el centro del mapa. Ya en países, tocar uno lo encuadra y, más cerca, tocar un estado o provincia lo encuadra a él. Al acercar se cambian solas las costas y fronteras por las de Natural Earth 1:50m y aparecen los estados y provincias de todos los países con su nombre (archivos propios en `public/mapas`, se bajan solo la primera vez que acercas). El pellizco con dos dedos va suave y ya no brinca al soltar un dedo. Países vecinos con colores distintos y nombres que aparecen al acercar. México por regiones (El norte, CDMX, Veracruz, Oaxaca y sus playas, Riviera Maya y alrededores, Resto del sur) y EE. UU. por regiones (West Coast, Lo robado, Norte, East Coast). Francia en dorado con dos estrellas y el escudo del PSG; España con la Copa de fondo; al acercar, el escudo oficial de cada club en su estadio (CDN de ESPN; el PSG queda una sola vez, en Francia); al tocarlo sale una burbuja con su historia en la Champions (títulos con año y estrella, o su mejor resultado). |
| Pin personalizado | "Poner mi pin" → aparece un pin fijo al centro del mapa: mueves el mapa debajo (o tocas un lugar y se centra solo), un letrero dice el país y estado de ese punto, y "Clavar aquí" lo confirma (no usa tu ubicación) → formulario con partido, País, Estado, Ciudad (se llenan solos: país y estado de EE. UU. desde el propio dibujo, y estado y ciudad con OpenStreetMap solo para ese punto; todo se puede corregir), tipo de lugar, nombre del lugar, `#Hashtag` único y anfitrión. |
| Cinta deportiva | Tira tipo noticiero abajo (arriba de la barra en celular) que se desliza despacio hacia la izquierda con los juegos del día: fútbol (Liga MX, Liga MX Femenil, Leagues Cup y Concacaf Champions Cup), béisbol (MLB) y básquetbol (NBA). Las ligas sin juegos se juntan en un solo aviso. Al tocarla se abre "Hoy en los deportes" con botones de categoría (Fútbol, Béisbol, Básquetbol) y, en fútbol, una fila de ligas; cada partido abre su detalle con marcador, goleadores y minuto (fútbol), estadio, notas de ESPN que mencionan a los equipos, la ficha completa en ESPN y una búsqueda en Google Noticias. Datos del marcador público de ESPN vía `/api/ligas` y `/api/ligas/noticias` (sin llave), cada minuto. |
| Buscador flotante | Filtra los pines por hashtag, nombre de amigo, lugar o ciudad. Muestra los hashtags más populares. |
| Calendario | Abre en el día de hoy si hay partidos. Resultados reales con goleadores (minuto, penal o autogol) bajo cada marcador. Fases (Fase de liga, Play-off, Octavos, Cuartos, Semifinal, Final), tira de días y tarjetas con escudos, estado **En vivo** con marcador y minuto o **Próximamente** con hora local. |
| Recordatorios | 1 día y 1 hora antes, configurables por plan. Aviso dentro de la app y notificación del navegador. El botón **.ics** descarga el evento con las dos alarmas para que lleguen aunque la app esté cerrada. |
| Invitar amigos | Al crear un plan aparece **Invitar amigos** con los nombres de quienes ya abrieron la página y pusieron su nombre (con Supabase). Los que activaron los avisos (campana del encabezado) llevan 🔔 y les llega una notificación al cel aunque tengan la página cerrada (Web Push con service worker, en Chrome de Android y escritorio; en iPhone solo si agregan la app a la pantalla de inicio). Al tocarla se abre el plan. Los demás ven la invitación en el centro de avisos al abrir la página. Solo el cel que creó el plan puede mandar el aviso, una vez. |
| Compartir plan | Enlace corto y fácil de leer: un plan se comparte con su hashtag (`/ChampionsXalapa`) y un partido con sus equipos y fecha en hora de Madrid (`/bayernVsBarcelona4noviembre`). Los enlaces viejos con `?plan=` siguen funcionando; sin Supabase el plan viaja dentro del enlace. Enlace dinámico con el mensaje "¿Qué plan para Equipo A vs Equipo B?". Quien lo abre ve el pin y puede apuntarse. WhatsApp, Telegram, X o copiar. En celular usa el menú nativo de compartir. |
| Google Calendar | Botón que abre el evento con fecha, hora, lugar y lista de amigos ya llenos. |
| Confirmados y chat | "¡Me apunto!", chat rápido por plan y botón para borrar el plan (solo desde el dispositivo que lo creó). El mapa arranca vacío: solo aparecen los planes que alguien agrega. |
| Stats | Arriba, "Partidos de hoy" (o la última fecha jugada) con marcador, minuto en vivo, goleadores y la posición de cada club; en la tabla, ▲▼ con los lugares que subió o bajó cada uno con esos partidos. Tabla de la fase de liga (36 clubes) calculada con los resultados oficiales y el marcador en vivo: PJ, G, E, P, DG y puntos, con zonas de octavos, play-off y eliminados. En Partidos, bajo cada equipo se ve su posición y puntos para saber qué lugares se enfrentan. |
| Mi calendario y avisos | El icono de la copa en el encabezado abre tu día de hoy (tus planes, tus eventos personales y los partidos) y deja agregar eventos con enlace a Google Calendar. Un punto rojo cuenta las invitaciones a planes y los mensajes nuevos en los planes donde participas. Los eventos personales y lo ya leído se guardan en tu dispositivo. |
| Chat en vivo | Desliza un mensaje a la derecha (o doble clic) para responderlo; la respuesta muestra el mensaje citado. Toca un mensaje tuyo para editarlo o borrarlo (solo desde el dispositivo que lo mandó). Manda fotos con la cámara o desde la galería; se achican antes de subir. Sala general para ponerse de acuerdo en el momento, con cuántas personas están conectadas y sus nombres. |

## Datos

- **Calendario oficial UEFA 2026/27** tomado de uefa.com: los 144 partidos de la fase de liga
  (36 clubes, 8 jornadas) con fecha y hora, resultados hasta el 8 de diciembre de 2026 (jornadas 1 a 5 y la primera noche de la 6), y las fechas de
  play-off, octavos, cuartos, semifinales y la final (5 de junio de 2027, Metropolitano). Vive en
  `FASE_LIGA` dentro del componente; para cargar un resultado nuevo se agrega `=goles:goles` al cruce.
- El estado (Próximamente / En vivo / Final) se calcula con la hora del partido. Los **resultados reales,
  el minuto y los goleadores** llegan del marcador público de **ESPN** (`app/api/partidos/route.ts`, sin
  llave) y se actualizan cada minuto; la tabla de Stats se recalcula con ellos. Si ESPN no responde se usa
  TheSportsDB (solo marcador, llave opcional `THESPORTSDB_KEY`), y si nada responde la tarjeta dice
  "en juego" o "resultado pendiente" sin inventar marcador.
- Escudos en alta resolución desde el CDN de API-Football; si alguno no carga se dibuja un
  escudo con los colores del club.
- **Con Supabase** (variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`): pines,
  confirmados, chat de cada plan y chat en vivo se guardan en la base y llegan al instante a todos
  los dispositivos (Supabase Realtime). Tablas y permisos en [`supabase/schema.sql`](supabase/schema.sql).
  Cada pin tiene una llave secreta que solo conoce el dispositivo que lo creó, y solo con ella se borra.
- **Sin Supabase** la app funciona igual, pero todo se queda en el navegador (LocalStorage).
- Tu nombre, tus recordatorios y las llaves de tus pines siempre se guardan en tu dispositivo.

**Modo demo:** abre `/?demo=vivo` para adelantar el reloj al siguiente partido y ver
un marcador en vivo simulado.

## Correr en local

```bash
npm install
npm run dev
```

## Calidad

```bash
npm run typecheck   # TypeScript estricto
npm run lint        # ESLint: reglas de Next, TypeScript y accesibilidad (jsx-a11y)
npm test            # pruebas unitarias (Vitest)
npm run build       # build de producción
```

La lógica que no depende de React vive en [`lib/dominio`](lib/dominio) y tiene pruebas:
tabla de posiciones con los 8 criterios de desempate del reglamento UEFA 2026/27 (art. 18), estado y minuto del partido, conversión de hora de Madrid
(comparada día por día con la zona `Europe/Madrid`), enlaces cortos, hashtags, Google Calendar,
citas del chat y el emparejamiento de nombres de clubes con ESPN. GitHub Actions corre las cuatro
revisiones en cada pull request ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

Accesibilidad: la página usa regiones (`header`, `main`, `nav`, `footer`) y un `h1`; las hojas y
modales son diálogos que reciben el foco y lo devuelven al cerrarse, y los pines del mapa se pueden
enfocar con Tab y abrir con Enter. La revisión automática con axe-core (WCAG 2.1 AA) en escritorio y
celular no reporta problemas.

## Publicar en Vercel

1. Sube este proyecto a un repo vacío de GitHub.
2. En Vercel: **Add New → Project → Import** ese repo.
3. Para compartir en tiempo real entre dispositivos (opcional):
   1. Crea un proyecto en [supabase.com](https://supabase.com) (plan gratis).
   2. **SQL Editor → New query**, pega [`supabase/schema.sql`](supabase/schema.sql) y dale **Run**.
   3. En **Project Settings → API** copia la *Project URL* y la llave *anon public*.
   4. En Vercel → **Settings → Environment Variables** agrega `NEXT_PUBLIC_SUPABASE_URL` y
      `NEXT_PUBLIC_SUPABASE_ANON_KEY` con esos valores y vuelve a desplegar (**Redeploy**).
4. Para los avisos al cel de las invitaciones: agrega también `VAPID_PRIVATE_KEY` (la llave privada
   que va con la pública de `lib/push.ts`; se crea con `npx web-push generate-vapid-keys`). Si cambias el par,
   pon la pública en `NEXT_PUBLIC_VAPID_PUBLIC_KEY`. Sin esa variable, las invitaciones igual salen en la app.

