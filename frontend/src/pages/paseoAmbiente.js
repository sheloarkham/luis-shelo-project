const PIANO = 0.42
const GRILLOS = 0.045

let piano = null
let grillos = null
let quierePiano = true

function asegurarPiano() {
  if (piano) return piano
  piano = new Audio('/paseo/audio/piano.mp3')
  piano.loop = true
  piano.preload = 'auto'
  piano.volume = 0
  return piano
}

function asegurarGrillos() {
  if (grillos) return grillos
  grillos = new Audio('/paseo/audio/grillos.mp3')
  grillos.loop = true
  grillos.preload = 'auto'
  grillos.volume = 0
  return grillos
}

function aplicarCapa() {
  const tema = asegurarPiano()
  const campo = asegurarGrillos()
  if (quierePiano) {
    campo.pause()
    campo.volume = 0
    tema.play().then(() => {
      if (quierePiano && !tema.paused) tema.volume = PIANO
    }).catch(() => {})
    return
  }
  tema.pause()
  tema.volume = 0
  campo.play().then(() => {
    if (!quierePiano && !campo.paused) campo.volume = GRILLOS
  }).catch(() => {})
}

export function fijarSonido(enPortada) {
  quierePiano = enPortada
  aplicarCapa()
}

export function intentarSonido() {
  aplicarCapa()
}

export function apagar() {
  if (piano) {
    piano.pause()
    piano.volume = 0
  }
  if (grillos) {
    grillos.pause()
    grillos.volume = 0
  }
}
