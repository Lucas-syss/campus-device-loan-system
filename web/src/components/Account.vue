<script setup lang="ts">
import { useAuth0 } from '@auth0/auth0-vue'
import { ref, watch } from 'vue'

const { isLoading, isAuthenticated, user, error, loginWithRedirect, logout, getAccessTokenSilently } = useAuth0()
const emit = defineEmits<{ roles: [roles: string[]] }>()
const message = ref('')

async function signIn() {
  try {
    await loginWithRedirect()
  } catch {
    message.value = 'Sign-in failed. Please try again.'
  }
}

async function signOut() {
  try {
    await logout({ logoutParams: { returnTo: window.location.origin } })
  } catch {
    message.value = 'Sign-out failed. Please try again.'
  }
}

async function checkAccount() {
  message.value = 'Checking your account…'
  try {
    const token = await getAccessTokenSilently()
    const response = await fetch('/api/me', {
      headers: { Authorization: 'Bearer ' + token },
    })

    if (!response.ok) throw new Error('Account check failed')
    const { roles }: { roles: string[] } = await response.json()
    emit('roles', roles)
    const access = roles.length ? roles.join(', ') : 'catalogue only'
    message.value = `Signed in as ${user.value?.name || 'campus user'} (${access})`
  } catch {
    message.value = 'The Loans API could not verify your account. Try signing in again.'
  }
}

watch(isAuthenticated, signedIn => {
  emit('roles', [])
  if (signedIn) checkAccount()
  else message.value = ''
}, { immediate: true })
</script>

<template>
  <div class="account">
    <small role="status">{{ error ? 'Unable to sign in. Please try again.' : message }}</small>
    <button v-if="isAuthenticated" @click="signOut">Sign out</button>
    <button v-else :disabled="isLoading" @click="signIn">Sign in</button>
  </div>
</template>
