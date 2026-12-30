import { createAuth0 } from '@auth0/auth0-vue'

const domain = import.meta.env.VITE_AUTH0_DOMAIN
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID
const audience = import.meta.env.VITE_AUTH0_AUDIENCE

const tabCache = {
  set(key: string, value: unknown) {
    sessionStorage.setItem('campus:' + key, JSON.stringify(value))
  },
  get<T>(key: string): T | undefined {
    const value = sessionStorage.getItem('campus:' + key)
    return value ? JSON.parse(value) : undefined
  },
  remove(key: string) {
    sessionStorage.removeItem('campus:' + key)
  },
  allKeys() {
    return Object.keys(sessionStorage).filter(key => key.startsWith('campus:')).map(key => key.slice(7))
  },
}

export const auth = domain && clientId && audience
  ? createAuth0({
      domain,
      clientId,
      cache: import.meta.env.DEV ? tabCache : undefined,
      authorizationParams: {
        audience,
        redirect_uri: window.location.origin,
      },
    })
  : null
