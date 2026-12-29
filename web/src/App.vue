<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { auth } from './auth'
import Account from './components/Account.vue'

type CatalogueItem = {
  id: string
  brand: string
  model: string
  category: string
  totalStock: number
  availableStock: number
}

const catalogue = ref<CatalogueItem[]>([])
const loading = ref(true)
const failed = ref(false)

async function loadCatalogue() {
  loading.value = true
  failed.value = false

  try {
    const response = await fetch('/api/device-models')
    if (!response.ok) throw new Error('Catalogue request failed')

    catalogue.value = await response.json()
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

onMounted(loadCatalogue)
</script>

<template>
  <main>
    <Account v-if="auth" />
    <header>
      <h1>Device catalogue</h1>
      <button :disabled="loading" @click="loadCatalogue">
        {{ failed ? 'Try again' : 'Refresh' }}
      </button>
    </header>

    <p v-if="loading" role="status">Loading devices…</p>
    <p v-else-if="failed" role="alert">Couldn’t load the catalogue. Please try again.</p>
    <p v-else-if="!catalogue.length">No device models to show.</p>
    <ul v-else>
      <li v-for="item in catalogue" :key="item.id">
        <div>
          <small>{{ item.category }}</small>
          <h2>{{ item.brand }} {{ item.model }}</h2>
        </div>
        <span>{{ item.availableStock }} of {{ item.totalStock }} available</span>
      </li>
    </ul>
  </main>
</template>
