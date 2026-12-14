import { useState, useEffect } from 'react'
import { OCIO_LIST_UPDATED_EVENT } from '../components/OcioCompletedArchive'
import { useOcioListSync } from './useOcioListSync'

export function useLocalList({
  storageKey,
  initialData,
  version,
  loadItems,
  onSync,
}) {
  const defaultLoad = () => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (!saved) {
        if (version != null) {
          localStorage.setItem(`${storageKey}-version`, String(version))
        }
        return initialData
      }
      return JSON.parse(saved)
    } catch {
      return initialData
    }
  }

  const load = loadItems ?? defaultLoad

  const [items, setItems] = useState(load)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    setItems(load())
    setIsLoaded(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hydrate once on mount
  }, [])

  useEffect(() => {
    if (!isLoaded) return

    if (!writeStoredList(storageKey, items, version)) return

    window.dispatchEvent(
      new CustomEvent(OCIO_LIST_UPDATED_EVENT, { detail: { storageKey } })
    )
  }, [items, isLoaded, storageKey, version])

  useOcioListSync(storageKey, onSync ?? ((updater) => {
    setItems((current) => (typeof updater === 'function' ? updater(current) : updater))
  }))

  const updateStatus = (title, newStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.title === title ? { ...item, Estado: newStatus } : item))
    )
  }

  const deleteItem = (title) => {
    setItems((prev) => prev.filter((item) => item.title !== title))
  }

  const addItem = (draft) => {
    const title = draft.title?.trim() ?? ''
    if (!title) return { ok: false, error: 'El título es obligatorio' }
    if (items.some((item) => item.title === title)) {
      return { ok: false, error: 'Ya existe uno con ese título' }
    }

    const next = [{ ...draft, title }, ...items]
    if (!writeStoredList(storageKey, next, version)) {
      return { ok: false, error: 'No se pudo guardar. Prueba con una imagen más chica.' }
    }

    setItems(next)
    return { ok: true, error: '' }
  }

  const updateItem = (originalTitle, draft) => {
    const title = draft.title?.trim() ?? ''
    if (!title) return { ok: false, error: 'El título es obligatorio' }
    if (items.some((item) => item.title === title && item.title !== originalTitle)) {
      return { ok: false, error: 'Ya existe otro con ese título' }
    }
    if (!items.some((item) => item.title === originalTitle)) {
      return { ok: false, error: 'No se encontró en la lista' }
    }

    const next = items.map((item) =>
      item.title === originalTitle ? { ...item, ...draft, title } : item
    )
    if (!writeStoredList(storageKey, next, version)) {
      return { ok: false, error: 'No se pudo guardar. Prueba con una imagen más chica.' }
    }

    setItems(next)
    return { ok: true, error: '' }
  }

  return { items, updateStatus, deleteItem, addItem, updateItem }
}

function writeStoredList(storageKey, items, version) {
  const previous = localStorage.getItem(storageKey)
  const previousVersion = localStorage.getItem(`${storageKey}-version`)

  try {
    localStorage.setItem(storageKey, JSON.stringify(items))
    if (version != null) {
      localStorage.setItem(`${storageKey}-version`, String(version))
    }
    return true
  } catch (err) {
    if (previous == null) localStorage.removeItem(storageKey)
    else localStorage.setItem(storageKey, previous)

    if (version != null) {
      if (previousVersion == null) localStorage.removeItem(`${storageKey}-version`)
      else localStorage.setItem(`${storageKey}-version`, previousVersion)
    }

    console.error(`No se pudo guardar ${storageKey}:`, err)
    return false
  }
}
