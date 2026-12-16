<p align="center">
  <img src="frontend/public/icon-512.png" alt="Luis Shelo" width="96" />
</p>

<h1 align="center">Luis Shelo Project</h1>

<p align="center">
  Sitio personal de <strong>Luis Shelo Rosales</strong>.<br>
  Tinta negra, rojo sangre y un lugar para el ocio, la carrera, el gym y el cómic.
</p>

<p align="center">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-111111?style=flat-square&logo=react&logoColor=white" />
  <img alt="Vite 5" src="https://img.shields.io/badge/Vite-5-111111?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Material UI" src="https://img.shields.io/badge/MUI-7-111111?style=flat-square&logo=mui&logoColor=white" />
  <img alt="Español" src="https://img.shields.io/badge/idioma-español-6e1c1c?style=flat-square" />
</p>

---

Un solo sitio, sin cuentas y sin base de datos. Lo que se anota (series, juegos, gastos, rutina, notas) queda en el navegador. La portada abre con un saludo corto y el resto del sitio se recorre con una barra que se esconde al bajar.

El look es de tinta y sangre: fondo negro, acento `#d24a4a`, tipografía Copperplate / Cinzel. El cursor deja un ascua, y el panel de personalización cambia el color de esa luz.

## Mapa

| Ruta | Qué es |
| --- | --- |
| `/` | Inicio. Anillos de progreso de series, anime, juegos y libros, más lo que está en curso. |
| `/ocio` | Listas de anime, series, videojuegos y libros. Búsqueda, estado y alta de fichas propias. |
| `/presupuestos` | Gastos 2026 en tres pestañas: presupuesto, CMR y Juna. |
| `/proyectos` | Hub con cuatro puertas: Fullstack, Autito, Escritos y Gym. |
| `/proyectos/fullstack` | Roadmap de cursos, con el porcentaje de lo ya recorrido. |
| `/proyectos/autito` | Proyecto en preparación. |
| `/proyectos/escritos` | Biblioteca. Hoy vive ahí *Paseo Fatal*, la novela en Wattpad. |
| `/carrera` | Calculadora de notas de la carrera. |
| `/gym` | Plan de entrenamiento por día, con kilos y una guía de cada ejercicio. |
| `/yeni` | Página aparte, con su propia entrada. |
| `/chat` | Conversación con Gemini. La clave se guarda solo en este navegador. No está en el menú. |
| `/paseo` | *Un Paseo de la Muni*, el cómic a pantalla completa. Tampoco está en el menú. |

`/proyecto` redirige a `/proyectos` y `/books` a `/proyectos/escritos`.

## Un Paseo de la Muni

Cómic visual que empezó como libro. Se abre en `/paseo`, fuera de la barra del sitio, a pantalla completa.

La portada se ve entera. Cualquier tecla o un clic abre el menú: Información, iniciar la historia o elegir capítulo.

| Capítulo | Título | Páginas |
| --- | --- | --- |
| 01 | En lo oscuro | 8 |
| 02 | Despertar | 4 |

En la lectura la página se puede acercar (de 1× a 2.5×), arrastrar y recorrer con la rueda. En el teléfono el desplazamiento es el nativo.

El piano suena solo en la portada. Al salir de ella se corta y queda un ambiente de grillos, muy bajo. No hay golpes ni disparos.

## Cómo correrlo

Hace falta Node 18 o más nuevo.

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). El script de desarrollo libera el puerto 3000 si quedó tomado.

```bash
npm run build
npm run preview
```

`build` deja el sitio en `frontend/dist`.

## Claves

| Dónde | Para qué |
| --- | --- |
| `GROQ_API_KEY` | En Vercel. La usa `api/freak-fact.js` para un dato freak al abrir una ficha de ocio. Sin la clave, esa ficha sigue funcionando. |
| Clave de Gemini | Se escribe dentro de `/chat` y queda en `localStorage`. No va en el repositorio. |

## Stack

- **React 18** y **React Router 6**, con las páginas pesadas en carga diferida.
- **Vite 5** en el puerto 3000.
- **MUI 7** para la barra, los formularios y las tarjetas.
- **localStorage** como única persistencia.
- **Vercel**: el front sale de `frontend/dist` y `api/freak-fact.js` es una función serverless.
- En producción se registra un service worker.

## Estructura

```
luis-shelo-project/
├── api/
│   └── freak-fact.js          # curiosidad de una ficha, vía Groq
├── frontend/
│   ├── public/
│   │   ├── paseo/             # portada, páginas y audio del cómic
│   │   └── service-worker.js
│   └── src/
│       ├── components/        # barra, cursor, listas de ocio, chat
│       ├── pages/             # cada ruta, incluido Paseo y Yeni
│       ├── data/              # plan de gym y catálogo de ocio
│       └── services/          # Gemini y la caché del dato freak
├── vercel.json
└── README.md
```

## Qué queda en el navegador

| Clave | Contenido |
| --- | --- |
| `series-list` | Series |
| `anime-list` | Anime |
| `games-list` | Videojuegos |
| `books-list` | Libros del ocio |
| `presupuestos-gastos` | Gastos |
| `grade-calculator-subjects` | Ramos y notas |
| `luis-shelo-gym-plan` | Días y kilos del gym |
| `luis-shelo-app-settings` | Color del cursor y ajustes del sitio |

Borrar los datos del sitio en el navegador vacía esas listas.

## Audio del cómic

Los dos archivos de `frontend/public/paseo/audio/` son CC0.

| Archivo | Obra | Autor |
| --- | --- | --- |
| `piano.mp3` | Vampire's Piano | TAD |
| `grillos.mp3` | Crickets Ambient Noise | Wolfgang_ / Ted Kerr |

## Despliegue

`main` es la rama que se publica. Vercel instala y construye dentro de `frontend/`, y las rutas del sitio vuelven a `index.html` para que el router funcione al recargar.

## Licencia

ISC.
