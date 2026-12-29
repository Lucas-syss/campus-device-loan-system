import { createAuth0 } from '@auth0/auth0-vue'

const domain = import.meta.env.VITE_AUTH0_DOMAIN
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID
const audience = import.meta.env.VITE_AUTH0_AUDIENCE

export const auth = domain && clientId && audience
  ? createAuth0({
      domain,
      clientId,
      authorizationParams: {
        audience,
        redirect_uri: window.location.origin,
      },
    })
  : null
