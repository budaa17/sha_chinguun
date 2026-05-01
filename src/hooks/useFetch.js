import { useCallback, useEffect, useState } from 'react'

export function useFetch(fetcher) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refetch = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const result = await fetcher()
      setData(result)
      return result
    } catch (fetchError) {
      setError(fetchError.message || 'Алдаа гарлаа.')
      throw fetchError
    } finally {
      setLoading(false)
    }
  }, [fetcher])

  useEffect(() => {
    let mounted = true

    const run = async () => {
      try {
        const result = await fetcher()
        if (mounted) {
          setData(result)
          setError('')
        }
      } catch (fetchError) {
        if (mounted) {
          setError(fetchError.message || 'Алдаа гарлаа.')
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    run().catch(() => {})

    return () => {
      mounted = false
    }
  }, [fetcher])

  return { data, loading, error, refetch }
}
