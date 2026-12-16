const ARCHIVOS = {
  escopeta: '/paseo/audio/escopeta.wav',
  grito: '/paseo/audio/grito.mp3',
  puerta: '/paseo/audio/puerta.ogg',
  pasos: '/paseo/audio/pasos.ogg',
  carrera: '/paseo/audio/carrera.ogg',
  vidrio: '/paseo/audio/vidrio.ogg',
  madera: '/paseo/audio/madera.ogg',
  golpe: '/paseo/audio/golpe.ogg',
  agua: '/paseo/audio/agua.ogg',
  aire: '/paseo/audio/aire.ogg',
  motor: '/paseo/audio/motor.ogg',
  calle: '/paseo/audio/calle.ogg',
  trueno: '/paseo/audio/trueno.ogg',
  click: '/paseo/audio/click.ogg',
  impacto: '/paseo/audio/impacto.ogg',
  explosion: '/paseo/audio/explosion.mp3',
}

const VOLUMEN = 0.5
const AMBIENTE = 0.1

let contexto = null
let efectos = null
let tema = null
let buffers = null
let carga = null
let agache = null
let ambienteNodo = null
let ambienteGanancia = null
let quiereMusica = true
const recientes = new Map()
const espera = []

function asegurar() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  if (contexto) return contexto
  contexto = new AudioCtx()
  efectos = contexto.createGain()
  efectos.gain.value = 1
  efectos.connect(contexto.destination)
  return contexto
}

function asegurarTema() {
  if (tema) return tema
  tema = new Audio('/paseo/audio/musica.mp3')
  tema.loop = true
  tema.preload = 'auto'
  tema.volume = 0
  return tema
}

function cargar() {
  if (carga) return carga
  const audio = asegurar()
  if (!audio) {
    carga = Promise.resolve()
    return carga
  }
  carga = Promise.all(Object.entries(ARCHIVOS).map(async ([id, url]) => {
    const respuesta = await fetch(url)
    const datos = await respuesta.arrayBuffer()
    return [id, await audio.decodeAudioData(datos.slice(0))]
  })).then((pares) => {
    buffers = Object.fromEntries(pares)
    const pendientes = espera.splice(0)
    pendientes.forEach((id) => RECETAS[id]?.())
    aplicarCapa()
  }).catch(() => {
    buffers = buffers || {}
  })
  return carga
}

function pararAmbiente() {
  if (ambienteNodo) {
    try {
      ambienteNodo.stop()
    } catch {
      /* ya estaba detenido */
    }
    ambienteNodo = null
    ambienteGanancia = null
  }
}

function empezarAmbiente() {
  if (!buffers?.aire || !contexto || contexto.state !== 'running') return
  if (ambienteNodo) return
  const fuente = contexto.createBufferSource()
  const ganancia = contexto.createGain()
  fuente.buffer = buffers.aire
  fuente.loop = true
  ganancia.gain.value = AMBIENTE
  fuente.connect(ganancia)
  ganancia.connect(efectos)
  fuente.start()
  ambienteNodo = fuente
  ambienteGanancia = ganancia
}

function aplicarCapa() {
  const musica = asegurarTema()
  if (quiereMusica) {
    pararAmbiente()
    const play = musica.play()
    play.then(() => {
      if (quiereMusica && !musica.paused) musica.volume = VOLUMEN
    }).catch(() => {})
    return
  }
  musica.pause()
  musica.volume = 0
  empezarAmbiente()
}

function agachar() {
  const musica = asegurarTema()
  if (!musica.paused) {
    musica.volume = 0.14
    window.clearTimeout(agache)
    agache = window.setTimeout(() => {
      if (tema && !tema.paused && quiereMusica) tema.volume = VOLUMEN
    }, 1000)
  }
  if (ambienteGanancia && contexto) {
    const ahora = contexto.currentTime
    ambienteGanancia.gain.cancelScheduledValues(ahora)
    ambienteGanancia.gain.setValueAtTime(0.02, ahora)
    ambienteGanancia.gain.linearRampToValueAtTime(AMBIENTE, ahora + 1)
  }
}

function clip(id, volumen, esperaSeg = 0, corte) {
  const buffer = buffers?.[id]
  const audio = contexto
  if (!buffer || !audio || audio.state !== 'running') return
  const cuando = audio.currentTime + esperaSeg
  const fuente = audio.createBufferSource()
  const ganancia = audio.createGain()
  fuente.buffer = buffer
  ganancia.gain.setValueAtTime(volumen, cuando)
  if (corte) {
    const filtro = audio.createBiquadFilter()
    filtro.type = 'lowpass'
    filtro.frequency.value = corte
    fuente.connect(filtro)
    filtro.connect(ganancia)
  } else {
    fuente.connect(ganancia)
  }
  ganancia.connect(efectos)
  fuente.start(cuando)
  fuente.stop(cuando + buffer.duration + 0.03)
}

function tramo(id, volumen, segundos, esperaSeg = 0) {
  const buffer = buffers?.[id]
  const audio = contexto
  if (!buffer || !audio || audio.state !== 'running') return
  const cuando = audio.currentTime + esperaSeg
  const fuente = audio.createBufferSource()
  const ganancia = audio.createGain()
  fuente.buffer = buffer
  fuente.loop = true
  ganancia.gain.setValueAtTime(0.001, cuando)
  ganancia.gain.exponentialRampToValueAtTime(Math.max(volumen, 0.001), cuando + 0.08)
  ganancia.gain.setValueAtTime(volumen, cuando + Math.max(0.1, segundos - 0.25))
  ganancia.gain.exponentialRampToValueAtTime(0.001, cuando + segundos)
  fuente.connect(ganancia)
  ganancia.connect(efectos)
  fuente.start(cuando)
  fuente.stop(cuando + segundos + 0.05)
}

const RECETAS = {
  bus: () => tramo('calle', 0.32, 1.8),
  bosque: () => tramo('aire', 0.22, 1.6),
  micro: () => tramo('motor', 0.18, 1.4),
  ferry: () => tramo('agua', 0.28, 2.2),
  lluvia: () => tramo('agua', 0.2, 1.8),
  golpe: () => {
    clip('golpe', 0.9)
    clip('golpe', 0.75, 0.26)
  },
  golpes: () => {
    ;[0, 0.16, 0.32, 0.5].forEach((esperaSeg) => clip('puerta', 0.9, esperaSeg))
  },
  portazo: () => clip('puerta', 1),
  telefono: () => {
    clip('click', 0.8)
    clip('click', 0.7, 0.24)
  },
  escopeta: () => {
    agachar()
    clip('escopeta', 1)
  },
  escopetas: () => {
    agachar()
    clip('escopeta', 1)
    clip('escopeta', 0.95, 0.32)
  },
  grito: () => {
    agachar()
    clip('grito', 0.85)
  },
  gritoLejos: () => clip('grito', 0.32, 0, 900),
  pasos: () => {
    ;[0, 0.24, 0.46].forEach((esperaSeg) => clip('pasos', 0.8, esperaSeg))
  },
  corrida: () => {
    ;[0, 0.13, 0.26, 0.39, 0.52, 0.65].forEach((esperaSeg) => clip('carrera', 0.75, esperaSeg))
  },
  hacha: () => {
    clip('golpe', 1)
    clip('madera', 0.8, 0.16)
  },
  madera: () => clip('madera', 0.9),
  vidrio: () => clip('vidrio', 0.9),
  estampida: () => {
    agachar()
    clip('explosion', 0.7)
    clip('trueno', 0.65, 0.12)
  },
  click: () => clip('click', 0.7),
  escalofrio: () => tramo('aire', 0.16, 1.1),
  presencia: () => clip('trueno', 0.7),
  caida: () => clip('impacto', 0.9),
  tension: () => clip('trueno', 0.35),
}

export function fijarSonido(enPortada) {
  quiereMusica = enPortada
  return intentarSonido()
}

export function intentarSonido() {
  const audio = asegurar()
  cargar()
  const resume = !audio || audio.state === 'running' ? Promise.resolve() : audio.resume()
  return resume.catch(() => false).then(() => {
    aplicarCapa()
    return quiereMusica ? Boolean(tema && !tema.paused) : true
  })
}

export function apagar() {
  window.clearTimeout(agache)
  pararAmbiente()
  if (tema) {
    tema.pause()
    tema.volume = 0
  }
}

export function reproducir(id) {
  if (!RECETAS[id]) return
  const ahora = performance.now()
  if (ahora - (recientes.get(id) || 0) < 450) return
  recientes.set(id, ahora)
  if (!buffers) {
    espera.push(id)
    cargar()
    return
  }
  if (contexto?.state !== 'running') {
    intentarSonido().then(() => {
      if (contexto?.state === 'running') RECETAS[id]()
    })
    return
  }
  RECETAS[id]()
}
