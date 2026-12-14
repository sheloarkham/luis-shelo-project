import { useEffect, useRef, useState } from 'react'
import { isWebImageRef, readAndCompressImage } from '../utils/imageUpload'
import './OcioItemForm.css'

const OcioItemForm = ({ config, item, onCancel, onSave }) => {
  const isNew = !item
  const fileRef = useRef(null)
  const [draft, setDraft] = useState(() => ({ ...(item ?? config.blankItem) }))
  const [link, setLink] = useState('')
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onCancel()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  const setField = (name, value) => {
    setDraft((current) => ({ ...current, [name]: value }))
  }

  const preview = isWebImageRef(link) ? link.trim() : draft.image

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploading(true)
    setError('')

    try {
      const dataUrl = await readAndCompressImage(file)
      setLink('')
      setDraft((current) => ({ ...current, image: dataUrl }))
    } catch (err) {
      setError(err.message || 'No se pudo usar esa imagen')
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const typedLink = link.trim()

    if (typedLink && !isWebImageRef(typedLink)) {
      setError('El enlace tiene que empezar con https:// o ser una ruta del sitio')
      return
    }

    const image = typedLink || draft.image || ''
    const result = onSave({ ...draft, image })
    if (result) setError(result)
  }

  return (
    <div className="ocio-item-form__backdrop" onClick={onCancel} role="presentation">
      <form
        className="ocio-item-form"
        onClick={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h3>{isNew ? config.addLabel : `Editar ${config.title.toLowerCase()}`}</h3>
        <p className="ocio-item-form__note">
          Se guarda en este navegador. No se escribe en el código del proyecto.
        </p>

        <div className="ocio-item-form__preview">
          {preview ? (
            <img src={preview} alt="" />
          ) : (
            <span>Sin imagen</span>
          )}
        </div>

        <label className="ocio-item-form__field">
          Enlace de la imagen
          <input
            type="text"
            inputMode="url"
            value={link}
            placeholder="https://..."
            onChange={(event) => setLink(event.target.value)}
          />
        </label>

        <div className="ocio-item-form__image-actions">
          <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? 'Preparando imagen…' : 'Subir desde tu equipo'}
          </button>
          {preview && (
            <button
              type="button"
              onClick={() => {
                setLink('')
                setDraft((current) => ({ ...current, image: '' }))
              }}
            >
              Quitar imagen
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleFile}
          />
        </div>

        {config.fields.map((field) => (
          <label key={field.name} className="ocio-item-form__field">
            {field.label}
            {field.multiline ? (
              <textarea
                rows={3}
                value={draft[field.name] ?? ''}
                required={field.required}
                onChange={(event) => setField(field.name, event.target.value)}
              />
            ) : (
              <input
                value={draft[field.name] ?? ''}
                required={field.required}
                onChange={(event) => setField(field.name, event.target.value)}
              />
            )}
          </label>
        ))}

        <label className="ocio-item-form__field">
          Estado
          <select
            value={draft.Estado ?? config.blankItem.Estado}
            onChange={(event) => setField('Estado', event.target.value)}
          >
            {config.menuItems.map((menuItem) => (
              <option key={menuItem.status} value={menuItem.status}>
                {menuItem.label.replace(/^Marcar como /, '')}
              </option>
            ))}
          </select>
        </label>

        {error && <p className="ocio-item-form__error">{error}</p>}

        <div className="ocio-item-form__actions">
          <button type="button" onClick={onCancel}>
            Cancelar
          </button>
          <button type="submit" className="ocio-item-form__save" disabled={uploading}>
            Guardar
          </button>
        </div>
      </form>
    </div>
  )
}

export default OcioItemForm
