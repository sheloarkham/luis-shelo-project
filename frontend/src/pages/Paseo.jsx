import { useCallback, useEffect, useRef, useState } from 'react'
import { apagar, fijarSonido, intentarSonido, reproducir } from './paseoAmbiente'
import './Paseo.css'

const PORTADA = '/paseo/portada.jpg'

const PAGINAS_CAP_1 = [
  {
    src: '/paseo/01.jpg',
    alt: 'Capítulo 1. El bus sale de General Pinto al anochecer, rumbo a Chiloé.',
    sonidos: [
      { en: 0.06, id: 'bus' },
      { en: 0.3, id: 'bosque' },
      { en: 0.55, id: 'micro' },
      { en: 0.8, id: 'escalofrio' },
    ],
  },
  {
    src: '/paseo/02.jpg',
    alt: 'En la micro, y luego el transbordador hasta la isla de Chiloé.',
    sonidos: [
      { en: 0.08, id: 'micro' },
      { en: 0.42, id: 'bus' },
      { en: 0.75, id: 'ferry' },
    ],
  },
  {
    src: '/paseo/03.jpg',
    alt: 'Llegan a la cabaña. De noche, una mano golpea la ventana.',
    sonidos: [
      { en: 0.06, id: 'bus' },
      { en: 0.32, id: 'pasos' },
      { en: 0.55, id: 'lluvia' },
      { en: 0.82, id: 'golpe' },
    ],
  },
  {
    src: '/paseo/04.jpg',
    alt: 'Hernán llama desde afuera. Algo revienta la pared.',
    sonidos: [
      { en: 0.06, id: 'telefono' },
      { en: 0.32, id: 'tension' },
      { en: 0.58, id: 'escopeta' },
      { en: 0.82, id: 'pasos' },
    ],
  },
  {
    src: '/paseo/05.jpg',
    alt: 'María, una coordinadora, pide que vuelvan a dar la luz. Un grito recorre el pasillo.',
    sonidos: [
      { en: 0.08, id: 'click' },
      { en: 0.4, id: 'escalofrio' },
      { en: 0.58, id: 'escopetas' },
      { en: 0.58, id: 'grito' },
      { en: 0.82, id: 'corrida' },
    ],
  },
  {
    src: '/paseo/06.jpg',
    alt: 'Los celulares no sirven. Golpean la puerta y el grupo se esconde.',
    sonidos: [
      { en: 0.08, id: 'tension' },
      { en: 0.38, id: 'golpes' },
      { en: 0.55, id: 'portazo' },
      { en: 0.8, id: 'estampida' },
    ],
  },
  {
    src: '/paseo/07.jpg',
    alt: 'Un hacha rompe la puerta. Escapan por la ventana y empieza la cacería.',
    sonidos: [
      { en: 0.08, id: 'pasos' },
      { en: 0.34, id: 'hacha' },
      { en: 0.58, id: 'madera' },
      { en: 0.82, id: 'vidrio' },
      { en: 0.82, id: 'grito' },
      { en: 0.82, id: 'corrida' },
    ],
  },
  {
    src: '/paseo/08.jpg',
    alt: 'Corren por el bosque. Continuará en el capítulo 2, Despertar.',
    sonidos: [
      { en: 0.08, id: 'corrida' },
      { en: 0.38, id: 'caida' },
      { en: 0.62, id: 'bosque' },
      { en: 0.84, id: 'presencia' },
      { en: 0.84, id: 'gritoLejos' },
    ],
  },
]

const PAGINAS_CAP_2 = [
  {
    src: '/paseo/c2-01.jpg',
    alt: 'Capítulo 2. Nacho despierta en el bosque y una figura de ojos rojos se le acerca.',
    sonidos: [
      { en: 0.1, id: 'lluvia' },
      { en: 0.1, id: 'gritoLejos' },
      { en: 0.48, id: 'bosque' },
      { en: 0.78, id: 'presencia' },
      { en: 0.78, id: 'grito' },
    ],
  },
  {
    src: '/paseo/c2-02.jpg',
    alt: 'El grupo encuentra a Nacho herido en el suelo del bosque.',
    sonidos: [
      { en: 0.08, id: 'grito' },
      { en: 0.08, id: 'corrida' },
      { en: 0.45, id: 'pasos' },
      { en: 0.78, id: 'tension' },
    ],
  },
  {
    src: '/paseo/c2-03.jpg',
    alt: 'Examinan una mordida en la cabeza de Nacho.',
    sonidos: [
      { en: 0.1, id: 'bosque' },
      { en: 0.45, id: 'tension' },
      { en: 0.78, id: 'escalofrio' },
    ],
  },
  {
    src: '/paseo/c2-04.jpg',
    alt: 'Se refugian junto a una cabaña y hablan de Samuel y de lo que los persigue.',
    sonidos: [
      { en: 0.1, id: 'bosque' },
      { en: 0.42, id: 'grito' },
      { en: 0.42, id: 'corrida' },
      { en: 0.78, id: 'tension' },
    ],
  },
]

const CAPITULOS = [
  {
    id: '1',
    numero: '01',
    titulo: 'En lo oscuro',
    listo: true,
    cierre: 'En lo oscuro cierra aquí. El siguiente es Despertar.',
    paginas: PAGINAS_CAP_1,
  },
  {
    id: '2',
    numero: '02',
    titulo: 'Despertar',
    listo: true,
    cierre: 'Despertar cierra aquí.',
    paginas: PAGINAS_CAP_2,
  },
]

const ZOOM_MIN = 1
const ZOOM_MAX = 2.5

function acercarZoom(actual, delta) {
  const siguiente = Math.round((actual + delta) * 100) / 100
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, siguiente))
}

function Lector({ src, alt, sonidos, onSonido }) {
  const marcoRef = useRef(null)
  const arrastre = useRef(null)
  const [zoom, setZoom] = useState(1)

  const zoomPrevio = useRef(zoom)

  useEffect(() => {
    const marco = marcoRef.current
    if (!marco) return undefined
    const alRueda = (evento) => {
      if (!evento.ctrlKey && !evento.metaKey) return
      evento.preventDefault()
      setZoom((actual) => acercarZoom(actual, evento.deltaY < 0 ? 0.15 : -0.15))
    }
    marco.addEventListener('wheel', alRueda, { passive: false })
    return () => marco.removeEventListener('wheel', alRueda)
  }, [])

  useEffect(() => {
    const marco = marcoRef.current
    if (!marco) return
    marco.scrollTop = 0
    marco.scrollLeft = 0
  }, [src])

  useEffect(() => {
    const marco = marcoRef.current
    const imagen = marco?.querySelector('img')
    if (!marco || !imagen || !sonidos?.length || !onSonido) return undefined
    const tocados = new Set()
    const cola = []
    let reloj = null
    let muerto = false

    const bombear = () => {
      if (muerto) return
      const id = cola.shift()
      if (!id) {
        reloj = null
        return
      }
      onSonido(id)
      reloj = window.setTimeout(bombear, 420)
    }

    const revisar = () => {
      if (!imagen.clientHeight) return
      const cabeEntera = marco.scrollHeight <= marco.clientHeight + 12
      const progreso = cabeEntera
        ? 1
        : marco.scrollTop / Math.max(1, marco.scrollHeight - marco.clientHeight)
      const linea = Math.max(0.2, progreso)
      sonidos.forEach((cue, indiceCue) => {
        if (tocados.has(indiceCue) || cue.en > linea + 0.03) return
        tocados.add(indiceCue)
        cola.push(cue.id)
      })
      if (cola.length && !reloj) bombear()
    }

    revisar()
    marco.addEventListener('scroll', revisar, { passive: true })
    imagen.addEventListener('load', revisar)
    const observador = new ResizeObserver(revisar)
    observador.observe(marco)
    observador.observe(imagen)
    return () => {
      muerto = true
      window.clearTimeout(reloj)
      marco.removeEventListener('scroll', revisar)
      imagen.removeEventListener('load', revisar)
      observador.disconnect()
    }
  }, [onSonido, sonidos, src])

  useEffect(() => {
    const marco = marcoRef.current
    const antes = zoomPrevio.current
    zoomPrevio.current = zoom
    if (!marco || antes === zoom) return
    const factor = zoom / antes
    const centroX = marco.scrollLeft + marco.clientWidth / 2
    const centroY = marco.scrollTop + marco.clientHeight / 2
    marco.scrollLeft = centroX * factor - marco.clientWidth / 2
    marco.scrollTop = centroY * factor - marco.clientHeight / 2
  }, [zoom])

  const alBajar = (evento) => {
    if (evento.pointerType !== 'mouse' || evento.button !== 0) return
    const marco = marcoRef.current
    if (!marco) return
    arrastre.current = {
      x: evento.clientX,
      y: evento.clientY,
      left: marco.scrollLeft,
      top: marco.scrollTop,
    }
    marco.setPointerCapture(evento.pointerId)
    marco.classList.add('is-arrastrando')
  }

  const alMover = (evento) => {
    const drag = arrastre.current
    const marco = marcoRef.current
    if (!drag || !marco) return
    marco.scrollLeft = drag.left - (evento.clientX - drag.x)
    marco.scrollTop = drag.top - (evento.clientY - drag.y)
  }

  const alSoltar = (evento) => {
    arrastre.current = null
    const marco = marcoRef.current
    marco?.classList.remove('is-arrastrando')
    if (marco?.hasPointerCapture?.(evento.pointerId)) {
      marco.releasePointerCapture(evento.pointerId)
    }
  }

  return (
    <>
      <div
        ref={marcoRef}
        className="paseo-marco"
        onPointerDown={alBajar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
      >
        <img
          className="paseo-hoja"
          style={{ width: `${zoom * 100}%`, maxWidth: `${Math.round(zoom * 1100)}px` }}
          src={src}
          alt={alt}
          draggable={false}
        />
      </div>
      <div className="paseo-zoom" role="group" aria-label="Zoom de la página">
        <button type="button" onClick={() => setZoom((actual) => acercarZoom(actual, -0.25))} disabled={zoom <= ZOOM_MIN}>
          −
        </button>
        <button type="button" onClick={() => setZoom(1)}>
          {Math.round(zoom * 100)}%
        </button>
        <button type="button" onClick={() => setZoom((actual) => acercarZoom(actual, 0.25))} disabled={zoom >= ZOOM_MAX}>
          +
        </button>
      </div>
    </>
  )
}

function Escena({ tono }) {
  return (
    <div className={`paseo-escena paseo-escena--${tono}`}>
      <img className="paseo-portada__fondo" src={PORTADA} alt="" />
      <div className="paseo-niebla" />
      <div className="paseo-niebla paseo-niebla--lenta" />
      <div className="paseo-portada__velo" />
    </div>
  )
}

function Paseo() {
  const [fase, setFase] = useState('portada')
  const [capituloId, setCapituloId] = useState('1')
  const [indice, setIndice] = useState(0)

  const capitulo = CAPITULOS.find((item) => item.id === capituloId) || CAPITULOS[0]
  const paginas = capitulo.paginas
  const pagina = paginas[indice]

  useEffect(() => {
    const tituloAnterior = document.title
    document.title = 'Un Paseo de la Muni'
    const fuentes = [PORTADA, ...CAPITULOS.flatMap((item) => item.paginas.map((hoja) => hoja.src))]
    fuentes.forEach((src) => {
      const imagen = new Image()
      imagen.src = src
    })
    return () => {
      document.title = tituloAnterior
    }
  }, [])

  useEffect(() => {
    intentarSonido()
    const soltar = () => intentarSonido()
    window.addEventListener('pointerdown', soltar, true)
    window.addEventListener('keydown', soltar, true)
    return () => {
      window.removeEventListener('pointerdown', soltar, true)
      window.removeEventListener('keydown', soltar, true)
      apagar()
    }
  }, [])

  useEffect(() => {
    fijarSonido(fase === 'portada')
  }, [fase])

  const alSonido = useCallback((id) => {
    intentarSonido()
    reproducir(id)
  }, [])

  const irAlMenu = useCallback(() => {
    setFase('menu')
  }, [])

  const entrar = useCallback(() => {
    intentarSonido()
    irAlMenu()
  }, [irAlMenu])

  const iniciarHistoria = useCallback(() => {
    setCapituloId('1')
    setIndice(0)
    setFase('lectura')
  }, [])

  const abrirCapitulo = useCallback((id) => {
    const elegido = CAPITULOS.find((item) => item.id === id)
    if (!elegido?.listo) return
    setCapituloId(id)
    setIndice(0)
    setFase('lectura')
  }, [])

  const avanzar = useCallback(() => {
    if (fase !== 'lectura') return
    if (indice >= paginas.length - 1) {
      setFase('fin')
      return
    }
    setIndice((actual) => actual + 1)
  }, [fase, indice, paginas.length])

  const retroceder = useCallback(() => {
    if (fase === 'fin') {
      setIndice(Math.max(paginas.length - 1, 0))
      setFase('lectura')
      return
    }
    if (fase !== 'lectura') return
    if (indice === 0) {
      irAlMenu()
      return
    }
    setIndice((actual) => actual - 1)
  }, [fase, indice, irAlMenu, paginas.length])

  useEffect(() => {
    if (fase !== 'portada') return undefined

    const abrirMenu = (evento) => {
      if (evento.key === 'Tab' || evento.metaKey || evento.ctrlKey || evento.altKey) return
      evento.preventDefault()
      entrar()
    }

    window.addEventListener('keydown', abrirMenu)
    return () => window.removeEventListener('keydown', abrirMenu)
  }, [entrar, fase])

  useEffect(() => {
    const alTeclado = (evento) => {
      if (evento.key === 'Escape' && (fase === 'info' || fase === 'capitulos' || fase === 'fin')) {
        evento.preventDefault()
        setFase('menu')
        return
      }

      if (fase !== 'lectura') return
      const etiqueta = evento.target?.tagName
      const escribe = etiqueta === 'INPUT' || etiqueta === 'TEXTAREA' || evento.target?.isContentEditable
      if (escribe) return

      if (evento.key === 'ArrowRight' || (evento.key === ' ' && etiqueta !== 'BUTTON' && etiqueta !== 'A')) {
        evento.preventDefault()
        avanzar()
      } else if (evento.key === 'ArrowLeft' || evento.key === 'Escape') {
        evento.preventDefault()
        if (evento.key === 'Escape') irAlMenu()
        else retroceder()
      }
    }

    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [avanzar, fase, irAlMenu, retroceder])

  return (
    <div className="paseo">
      {fase !== 'lectura' && fase !== 'portada' && (
        <Escena tono={fase === 'menu' ? 'menu' : 'denso'} />
      )}

      {fase === 'portada' && (
        <section className="paseo-cartelera" onClick={entrar}>
          <div className="paseo-viento" aria-hidden="true">
            <span className="paseo-bruma" />
            <span className="paseo-bruma paseo-bruma--lenta" />
            <span className="paseo-lluvia" />
          </div>
          <img src={PORTADA} alt="Un Paseo de la Muni, basado en el libro de Luis Shelo Rosales." />
          <span className="paseo-bruma paseo-bruma--sobre" aria-hidden="true" />
          <p className="paseo-pulsa">Pulsa cualquier tecla</p>
        </section>
      )}

      {fase === 'menu' && (
        <section className="paseo-portada paseo-portada--abajo">
          <div className="paseo-portada__texto">
            <p className="paseo-kicker">Menú</p>
            <div className="paseo-menu">
              <button type="button" className="paseo-btn paseo-menu__btn" onClick={iniciarHistoria}>
                Iniciar nueva historia
              </button>
              <button type="button" className="paseo-btn paseo-btn--ghost paseo-menu__btn" onClick={() => setFase('capitulos')}>
                Selección de capítulos
              </button>
              <button type="button" className="paseo-btn paseo-btn--ghost paseo-menu__btn" onClick={() => setFase('info')}>
                Información
              </button>
            </div>
          </div>
        </section>
      )}

      {fase === 'info' && (
        <section className="paseo-portada paseo-portada--nota">
          <div className="paseo-portada__texto paseo-nota">
            <p className="paseo-kicker">Información</p>
            <p>
              Hola a todos. Este cómic lo hice con inteligencia artificial. La verdad, solo quería
              otra forma de contar esta historia, que empecé a crear cuando tenía como 13 años,
              entre recreos en el colegio. Está basada en un libro que sigo escribiendo y que espero
              publicar algún día. No busco fama ni ganancias con esto. Solo quiero llevar adelante
              una historia que sea divertida e interesante.
            </p>
            <p className="paseo-firma">Luis Shelo Rosales</p>
            <p className="paseo-nota__tip">
              En cada página puedes acercar con + y moverte arrastrando, o bajar con la rueda.
            </p>
            <button type="button" className="paseo-btn paseo-btn--ghost" onClick={irAlMenu}>
              Volver al menú
            </button>
          </div>
        </section>
      )}

      {fase === 'capitulos' && (
        <section className="paseo-portada">
          <div className="paseo-portada__texto paseo-caps">
            <p className="paseo-kicker">Capítulos</p>
            <h1>Elige uno</h1>
            <ul className="paseo-lista">
              {CAPITULOS.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="paseo-cap"
                    disabled={!item.listo}
                    onClick={() => abrirCapitulo(item.id)}
                  >
                    <span className="paseo-cap__num">{item.numero}</span>
                    <span className="paseo-cap__titulo">{item.titulo}</span>
                    <span className="paseo-cap__meta">
                      {item.listo ? `${item.paginas.length} páginas` : 'Próximamente'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="paseo-btn paseo-btn--ghost paseo-caps__volver" onClick={irAlMenu}>
              Volver al menú
            </button>
          </div>
        </section>
      )}

      {fase === 'lectura' && pagina && (
        <>
          <header className="paseo-bar">
            <button type="button" className="paseo-salir" onClick={irAlMenu}>
              Menú
            </button>
            <p className="paseo-bar__titulo">{capitulo.numero} · {capitulo.titulo}</p>
            <p className="paseo-count" aria-live="polite">
              Página {indice + 1} de {paginas.length}
            </p>
          </header>

          <main className="paseo-visor">
            <Lector src={pagina.src} alt={pagina.alt} sonidos={pagina.sonidos} onSonido={alSonido} />
          </main>

          <footer className="paseo-dock">
            <button type="button" className="paseo-btn paseo-btn--ghost paseo-dock__atras" onClick={retroceder}>
              Atrás
            </button>
            <p className="paseo-pista">Rueda para bajar. Arrastra para moverte.</p>
            <button type="button" className="paseo-btn paseo-dock__avanzar" onClick={avanzar}>
              Avanzar
            </button>
          </footer>
        </>
      )}

      {fase === 'fin' && (
        <section className="paseo-portada">
          <div className="paseo-portada__texto">
            <p className="paseo-kicker">Capítulo {capitulo.numero}</p>
            <h1>Continuará</h1>
            <p className="paseo-linea">{capitulo.cierre}</p>
            <div className="paseo-fin-acciones">
              <button type="button" className="paseo-btn paseo-btn--ghost" onClick={retroceder}>
                Volver a la página
              </button>
              <button type="button" className="paseo-btn" onClick={irAlMenu}>
                Menú
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default Paseo
