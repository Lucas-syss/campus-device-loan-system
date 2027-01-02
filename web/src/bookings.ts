import { auth } from './auth'

export type Booking = {
  id: string
  deviceId: string
  deviceModelId: string
  dueAt: string
  status: 'reserved' | 'on-loan'
}

async function apiRequest(path: string, method: string, body?: string) {
  if (!auth) throw new Error('Sign-in is unavailable')
  const token = await auth.getAccessTokenSilently()
  return fetch('/api/' + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body,
  })
}

export function bookingsRequest(deviceModelId?: string) {
  if (!deviceModelId) return apiRequest('reservations', 'GET')
  return apiRequest('reservations', 'POST', JSON.stringify({ deviceModelId }))
}

export function staffLoans() {
  return apiRequest('staff/loans', 'GET')
}

export function updateLoan(id: string, action: 'collect' | 'return') {
  return apiRequest('staff/loans/' + encodeURIComponent(id) + '/' + action, 'POST')
}

export function deadline(date: string) {
  return new Date(date).toLocaleString('en-GB', {
    dateStyle: 'medium', timeStyle: 'short',
  })
}
