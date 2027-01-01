<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { auth } from './auth'
import { bookingsRequest, deadline, type Booking } from './bookings'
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

const student = ref(false)
const bookings = ref<Booking[]>([])
const loadingBookings = ref(false)
const bookingsFailed = ref(false)
const pending = ref('')
const confirmation = ref('')
const problem = ref('')

function setRoles(roles: string[]) {
  student.value = roles.includes('student')
  bookings.value = []
  confirmation.value = ''
  problem.value = ''
  if (student.value) loadBookings()
}

function modelName(id: string) {
  const item = catalogue.value.find(model => model.id === id)
  return item ? item.brand + ' ' + item.model : id
}

async function loadBookings() {
  loadingBookings.value = true
  bookingsFailed.value = false
  try {
    const response = await bookingsRequest()
    if (!response.ok) throw new Error('Booking lookup failed')
    bookings.value = await response.json()
  } catch {
    bookingsFailed.value = true
  } finally {
    loadingBookings.value = false
  }
}

async function refresh() {
  await Promise.all([loadCatalogue(), student.value && loadBookings()])
}

async function reserve(item: CatalogueItem) {
  if (pending.value || !item.availableStock) return
  pending.value = item.id
  problem.value = ''
  confirmation.value = ''
  try {
    const response = await bookingsRequest(item.id)
    if (response.status === 409) {
      problem.value = 'The last device was just reserved. Please choose another model.'
    } else if (response.status === 401 || response.status === 403) {
      problem.value = 'Please sign in again with a student account.'
    } else if (response.ok) {
      const { dueAt } = await response.json()
      confirmation.value = `${item.brand} ${item.model} reserved. Return by ${deadline(dueAt)}.`
    } else {
      throw new Error('Reservation failed')
    }
  } catch {
    problem.value = 'We couldn’t confirm the reservation. Check My bookings before trying again.'
  } finally {
    await refresh()
    pending.value = ''
  }
}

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
    <Account v-if="auth" @roles="setRoles" />
    <header>
      <h1>Device catalogue</h1>
      <button :disabled="loading || loadingBookings || !!pending" @click="refresh">
        {{ failed ? 'Try again' : 'Refresh' }}
      </button>
    </header>

    <p v-if="student">Reserve a device for 48 hours. Times are shown in your local time.</p>
    <p v-if="confirmation" class="confirmation" role="status">{{ confirmation }}</p>
    <p v-if="problem" role="alert">{{ problem }}</p>

    <p v-if="loading" role="status">Loading devices…</p>
    <p v-else-if="failed" role="alert">Couldn’t load the catalogue. Please try again.</p>
    <p v-else-if="!catalogue.length">No device models to show.</p>
    <ul v-else>
      <li v-for="item in catalogue" :key="item.id">
        <div>
          <small>{{ item.category }}</small>
          <h2>{{ item.brand }} {{ item.model }}</h2>
        </div>
        <div class="stock">
          <span :class="{ empty: !item.availableStock }">{{ item.availableStock }} of {{ item.totalStock }} available</span>
          <button v-if="student" :disabled="!!pending || !item.availableStock"
            :aria-label="'Reserve ' + item.brand + ' ' + item.model" @click="reserve(item)">
            {{ pending === item.id ? 'Reserving…' : item.availableStock ? 'Reserve' : 'Unavailable' }}
          </button>
        </div>
      </li>
    </ul>

    <section v-if="student">
      <h2>My bookings</h2>
      <p v-if="loadingBookings" role="status">Loading bookings…</p>
      <p v-else-if="bookingsFailed" role="alert">Couldn’t load your bookings. Use Refresh to try again.</p>
      <p v-else-if="!bookings.length">You have no active bookings.</p>
      <ul v-else>
        <li v-for="booking in bookings" :key="booking.id">
          <div>
            <small>{{ booking.status === 'reserved' ? 'Reserved' : 'On loan' }} · {{ booking.deviceId }}</small>
            <h3>{{ modelName(booking.deviceModelId) }}</h3>
          </div>
          <div>Return by <time :datetime="booking.dueAt">{{ deadline(booking.dueAt) }}</time></div>
        </li>
      </ul>
    </section>
  </main>
</template>
