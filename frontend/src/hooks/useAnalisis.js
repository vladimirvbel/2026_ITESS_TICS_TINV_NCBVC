import { useCallback, useState } from 'react'
import { analisisService, normalizeError } from '../services/analisisService'

/** Estados: idle | loading | success | error */
export function useAnalisis(service = analisisService) {
  const [status, setStatus] = useState('idle')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [progress, setProgress] = useState(0)

  const analizar = useCallback(
    async (file) => {
      setStatus('loading')
      setError(null)
      setProgress(0)
      try {
        const result = await service.analizar(file, setProgress)
        setData(result)
        setStatus('success')
      } catch (err) {
        setError(normalizeError(err))
        setStatus('error')
      }
    },
    [service],
  )

  const reset = useCallback(() => {
    setStatus('idle')
    setData(null)
    setError(null)
    setProgress(0)
  }, [])

  return { status, data, error, progress, analizar, reset }
}
