const MAX_EDGE = 640
const JPEG_QUALITY = 0.8

export function readAndCompressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file?.type?.startsWith('image/')) {
      reject(new Error('El archivo tiene que ser una imagen'))
      return
    }

    const reader = new FileReader()
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'))

    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('La imagen no se pudo abrir'))

      img.onload = () => {
        const scale = Math.min(1, MAX_EDGE / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const context = canvas.getContext('2d')
        if (!context) {
          reject(new Error('No se pudo procesar la imagen'))
          return
        }

        context.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY))
      }

      img.src = reader.result
    }

    reader.readAsDataURL(file)
  })
}

export function isWebImageRef(value) {
  const text = value.trim()
  if (!text) return false
  if (text.startsWith('/') && !text.startsWith('//')) return true

  try {
    const url = new URL(text)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
