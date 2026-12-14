import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import geminiAPI from '../services/geminiAPI'
import { lookupCatalog } from '../services/ocioCatalog'
import { readDetailCache, requestFreakFact, writeDetailCache } from '../services/freakFact'
import './OcioDetailModal.css'

const OcioDetailModal = ({ item, kind, onClose }) => {
  const cached = readDetailCache(kind, item.title)
  const [details, setDetails] = useState(cached?.details || null)
  const [fact, setFact] = useState(cached?.fact || '')
  const [loadingDetails, setLoadingDetails] = useState(!cached?.details && kind !== 'games')
  const [loadingFact, setLoadingFact] = useState(!cached?.fact)
  const [needsKey, setNeedsKey] = useState(false)
  const [factError, setFactError] = useState('')
  const [apiKeyInput, setApiKeyInput] = useState('')

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  useEffect(() => {
    let cancelled = false
    if (cached?.fact) return undefined

    const load = async () => {
      let nextDetails = cached?.details || null
      if (!nextDetails && kind !== 'games') {
        try {
          nextDetails = await lookupCatalog(kind, item.title)
        } catch {
          nextDetails = null
        }
      }

      if (cancelled) return
      setDetails(nextDetails)
      setLoadingDetails(false)

      const result = await requestFreakFact({ title: item.title, kind, context: nextDetails })
      if (cancelled) return

      setFact(result.fact)
      setNeedsKey(result.needsKey)
      setFactError(result.error)
      setLoadingFact(false)

      if (result.fact || nextDetails) {
        writeDetailCache(kind, item.title, {
          fact: result.fact || cached?.fact || '',
          details: nextDetails,
        })
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [kind, item.title])

  const saveKeyAndRetry = async (event) => {
    event.preventDefault()
    const key = apiKeyInput.trim()
    if (!key) return

    geminiAPI.setApiKey(key)
    setApiKeyInput('')
    setNeedsKey(false)
    setFactError('')
    setLoadingFact(true)

    const result = await requestFreakFact({ title: item.title, kind, context: details })
    setFact(result.fact)
    setNeedsKey(result.needsKey)
    setFactError(result.error)
    setLoadingFact(false)

    if (result.fact) {
      writeDetailCache(kind, item.title, { fact: result.fact, details })
    }
  }

  const image = details?.image || item.image
  const synopsis = details?.synopsis || item.synopsis || ''
  const meta = [
    details?.year || item.year || item.releaseYear,
    details?.creator || item.studio || item.author || item.developer,
    details?.score,
    details?.extra,
  ].filter(Boolean)

  return createPortal(
    <div className="ocio-detail__backdrop" onClick={onClose} role="presentation">
      <article
        className="ocio-detail"
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="ocio-detail__close" onClick={onClose}>
          Cerrar
        </button>

        <div className="ocio-detail__layout">
          <div className="ocio-detail__poster">
            {image ? <img src={image} alt="" /> : <span>Sin imagen</span>}
          </div>

          <div className="ocio-detail__copy">
            <h3>{details?.title || item.title}</h3>
            {meta.length > 0 && <p className="ocio-detail__meta">{meta.join(' · ')}</p>}
            {details?.source && <p className="ocio-detail__source">Ficha de {details.source}</p>}
            {loadingDetails && <p className="ocio-detail__status">Buscando la ficha…</p>}
            {synopsis && <p className="ocio-detail__synopsis">{synopsis}</p>}

            <h4>Dato freak</h4>
            {loadingFact && <p className="ocio-detail__status">Armando el dato…</p>}
            {fact && <p className="ocio-detail__fact">{fact}</p>}
            {factError && <p className="ocio-detail__error">{factError}</p>}
            {needsKey && (
              <form className="ocio-detail__key" onSubmit={saveKeyAndRetry}>
                <p>
                  Para el dato curioso hace falta una clave gratis de Groq. Es la misma del chat.
                  En Vercel también puede ir como variable GROQ_API_KEY, y así no queda en la página.
                </p>
                <input
                  type="password"
                  value={apiKeyInput}
                  placeholder="Pega la clave de Groq"
                  onChange={(event) => setApiKeyInput(event.target.value)}
                />
                <button type="submit">Pedir el dato</button>
              </form>
            )}
          </div>
        </div>
      </article>
    </div>,
    document.body
  )
}

export default OcioDetailModal
