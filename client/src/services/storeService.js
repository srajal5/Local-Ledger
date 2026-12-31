import { getToken } from './authService'

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

const getHeaders = () => {
  const token = getToken()
  return {
    'Content-Type': 'application/json',
    Authorization: token ? `Bearer ${token}` : '',
  }
}

/**
 * Get all stores with search, sort, and pagination
 * @param {Object} params - { search, sortBy, sortOrder, page, limit }
 */
export const getStores = async (params = {}) => {
  const query = new URLSearchParams()
  if (params.search) query.append('search', params.search)
  if (params.sortBy) query.append('sortBy', params.sortBy)
  if (params.sortOrder) query.append('sortOrder', params.sortOrder)
  if (params.page) query.append('page', params.page)
  if (params.limit) query.append('limit', params.limit)

  const queryString = query.toString() ? `?${query.toString()}` : ''
  const response = await fetch(`${API_BASE}/stores${queryString}`, {
    method: 'GET',
    headers: getHeaders(),
  })

  const data = await response.json()
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to fetch stores list')
  }
  return data
}

/**
 * Get store details by ID
 */
export const getStoreById = async (id) => {
  const response = await fetch(`${API_BASE}/stores/${id}`, {
    method: 'GET',
    headers: getHeaders(),
  })

  const data = await response.json()
  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to fetch store details')
  }
  return data.store
}

export const createStore = async (store) => {
  const response = await fetch(`${API_BASE}/stores`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(store),
  })
  const data = await response.json()
  if (!response.ok || !data.success) throw new Error(data.message || 'Failed to publish store')
  return data.store
}

export const updateStore = async (id, store) => {
  const response = await fetch(`${API_BASE}/stores/${id}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(store) })
  const data = await response.json()
  if (!response.ok || !data.success) throw new Error(data.message || 'Failed to update store')
  return data.store
}

export const getStorePhotos = async (id) => {
  const response = await fetch(`${API_BASE}/stores/${id}/photos`)
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || 'Could not load photos')
  return data.photos
}

export const uploadStorePhoto = async (id, file) => {
  const response = await fetch(`${API_BASE}/stores/${id}/photos`, {
    method: 'POST', headers: { Authorization: `Bearer ${getToken()}`, 'Content-Type': file.type }, body: file,
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || 'Could not upload photo')
  return data.photo
}

export const removeStorePhoto = async (id, photoId) => {
  const response = await fetch(`${API_BASE}/stores/${id}/photos/${photoId}`, { method: 'DELETE', headers: getHeaders() })
  const data = await response.json()
  if (!response.ok) throw new Error(data.message || 'Could not remove photo')
}
