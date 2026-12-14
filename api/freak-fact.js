const KIND_LABEL = {
  anime: 'el anime',
  series: 'la serie',
  books: 'el libro',
  games: 'el videojuego',
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Método no permitido' })
    return
  }

  const title = String(req.body?.title || '').trim().slice(0, 180)
  const kind = String(req.body?.kind || '').slice(0, 40)
  const context = String(req.body?.context || '').trim().slice(0, 240)

  if (!title) {
    res.status(400).json({ error: 'Falta el título' })
    return
  }

  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    res.status(503).json({ error: 'Falta GROQ_API_KEY' })
    return
  }

  const label = KIND_LABEL[kind] || 'esta obra'
  const extra = context ? ` Contexto: ${context}.` : ''

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0.7,
        max_tokens: 220,
        messages: [
          {
            role: 'system',
            content: 'Respondes en español, breve y concreto. Si no estás seguro de un dato, no lo inventes.',
          },
          {
            role: 'user',
            content: `Dame 2 datos freak o curiosidades poco conocidas sobre ${label} "${title}".${extra} Máximo 3 líneas, sin saludos.`,
          },
        ],
      }),
    })

    const data = await response.json()
    if (!response.ok) {
      res.status(response.status).json({ error: data.error?.message || 'Groq no respondió' })
      return
    }

    const fact = data.choices?.[0]?.message?.content?.trim() || ''
    res.status(200).json({ fact })
  } catch (err) {
    res.status(500).json({ error: err.message || 'No se pudo pedir el dato' })
  }
}
