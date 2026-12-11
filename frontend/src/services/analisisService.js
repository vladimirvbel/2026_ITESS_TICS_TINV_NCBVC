import axios from 'axios'

/**
 * Capa de acceso a la API (SRP: solo HTTP). Recibe el cliente por constructor (DIP).
 */
export class AnalisisService {
  constructor(client) {
    this.client = client
  }

  async analizar(file, onProgress) {
    const form = new FormData()
    form.append('file', file)
    const { data } = await this.client.post('/api/analisis', form, {
      onUploadProgress: (e) => onProgress?.(e.total ? Math.round((e.loaded * 100) / e.total) : 0),
    })
    return data
  }
}

export function normalizeError(err) {
  const body = err?.response?.data
  if (body?.error) return { error: body.error, detalle: body.detalle ?? '' }
  if (err?.code === 'ERR_NETWORK') {
    return { error: 'Sin conexión con el servidor', detalle: 'Verifica que el backend este corriendo en http://localhost:8080.' }
  }
  return { error: 'Error inesperado', detalle: err?.message ?? 'Intenta de nuevo.' }
}

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
  timeout: 60000,
})

export const analisisService = new AnalisisService(http)
