import { auth } from './auth'

export type Booking = {
  id: string
  deviceId: string
  deviceModelId: string
  dueAt: string
  status: 'reserved' | 'on-loan'
}

export async function bookingsRequest(deviceModelId?: string) {
  if (!auth) throw new Error('Sign-in is unavailable')
  const token = await auth.getAccessTokenSilently()
  return fetch('/api/reservations', {
    method: deviceModelId ? 'POST' : 'GET',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
    body: deviceModelId ? JSON.stringify({ deviceModelId }) : undefined,
  })
}

export function deadline(date: string) {
  return new Date(date).toLocaleString('en-GB', {
    dateStyle: 'medium', timeStyle: 'short',
  })
}
