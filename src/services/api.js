const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

function buildUrl(path, params) {
  const url = new URL(`${BASE_URL}${path}`)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value)
      }
    })
  }

  return url.toString()
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(buildUrl(path), {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export function getList(resource, params) {
  return apiRequest(`/${resource}${params ? `?${new URLSearchParams(params)}` : ''}`)
}

export function getById(resource, id) {
  return apiRequest(`/${resource}/${id}`)
}

export function createItem(resource, payload) {
  return apiRequest(`/${resource}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateItem(resource, id, payload) {
  return apiRequest(`/${resource}/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteItem(resource, id) {
  return apiRequest(`/${resource}/${id}`, {
    method: 'DELETE',
  })
}

export function generateId(prefix = 'id') {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}
