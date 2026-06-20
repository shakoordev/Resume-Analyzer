/**
 * Normalizes FastAPI `detail` field for display.
 */
export function formatApiDetail(detail) {
  if (detail == null) return null
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail
      .map((e) => (typeof e === 'string' ? e : e.msg || e.message || JSON.stringify(e)))
      .filter(Boolean)
      .join(' ')
  }
  if (typeof detail === 'object' && detail.message != null) return String(detail.message)
  return null
}

/**
 * Builds a human-readable message from any Axios error (network, CORS, 4xx/5xx).
 */
export function formatAxiosError(error) {
  const detailMsg = formatApiDetail(error.response?.data?.detail)
  if (detailMsg) return detailMsg

  const status = error.response?.status
  const raw = typeof error.response?.data === 'string' ? error.response.data : null

  if (status === 413) return 'File too large for the server.'
  if (status && raw) return `Server error (${status}): ${raw.slice(0, 240)}`

  if (!error.response) {
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return 'Request timed out. Is the backend running and is your resume very large?'
    }
    if (
      error.code === 'ERR_NETWORK' ||
      error.message === 'Network Error' ||
      error.message?.includes('Network Error')
    ) {
      return (
        'Cannot reach the API at http://localhost:8000. Start the backend (see RUN.md): ' +
        'cd ai-resume-analyzer/backend, set PYTHONPATH=., run ' +
        'python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000'
      )
    }
    return error.message || 'Request failed (no response from server).'
  }

  return error.message || `Request failed (${status ?? '?'})`
}
