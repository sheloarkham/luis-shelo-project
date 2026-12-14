import geminiAPI from './geminiAPI'

const CACHE_KEY = 'ocio-detail-cache'

const KIND_LABEL = {
  anime: 'el anime',
  series: 'la serie',
  books: 'el libro',
  games: 'el videojuego',
}

const cacheId = (kind, title) => `${kind}:${title}`

export function readDetailCache(kind, title) {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    return all[cacheId(kind, title)] || null
  } catch {
    return null
  }
}

export function writeDetailCache(kind, title, entry) {
  try {
    const all = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    all[cacheId(kind, title)] = entry
    localStorage.setItem(CACHE_KEY, JSON.stringify(all))
  } catch {
    // Si el navegador se queda sin espacio, el dato igual se muestra esta vez.
  }
}

const buildPrompt = (title, kind, context) => {
  const label = KIND_LABEL[kind] || 'esta obra'
  const extra = context
    ? `Contexto: ${[context.year, context.creator].filter(Boolean).join(', ')}.`
    : ''

  return `Dame 2 datos freak o curiosidades poco conocidas sobre ${label} "${title}". ${extra} Responde en español, en máximo 3 líneas, sin saludos.`
}

const askGroqInBrowser = async (prompt) => {
  if (!geminiAPI.hasApiKey()) return { fact: '', needsKey: true, error: '' }

  try {
    const fact = await geminiAPI.generateResponse(
      prompt,
      [],
      'Respondes en español, breve y concreto. Si no estás seguro de un dato, no lo inventes.'
    )
    return { fact, needsKey: false, error: '' }
  } catch (err) {
    return { fact: '', needsKey: false, error: err.message || 'No se pudo pedir el dato' }
  }
}

export async function requestFreakFact({ title, kind, context }) {
  const prompt = buildPrompt(title, kind, context)

  try {
    const response = await fetch('/api/freak-fact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        kind,
        context: [context?.year, context?.creator].filter(Boolean).join(', '),
      }),
    })

    if (response.ok) {
      const data = await response.json()
      if (data.fact) return { fact: data.fact, needsKey: false, error: '' }
    }
  } catch {
    // En local no existe la función de Vercel: se usa la clave guardada en el navegador.
  }

  return askGroqInBrowser(prompt)
}
