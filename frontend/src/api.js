const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

async function request(path, options = {}) {
  const response = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  })
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body = await response.json()
      message = body.error || message
    } catch {}
    throw new Error(message)
  }
  if (response.status === 204) return null
  return response.json()
}

export const getProviders = () => request('/providers')
export const comparePrompts = (payload) => request('/compare', {
  method: 'POST', body: JSON.stringify(payload)
})
export const getHistory = () => request('/history')
export const getHistoryItem = (id) => request(`/history/${id}`)
export const deleteHistoryItem = (id) => request(`/history/${id}`, { method: 'DELETE' })
