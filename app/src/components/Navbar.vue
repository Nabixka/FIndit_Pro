<script setup>
import { computed, ref, watch } from 'vue'
import { Icon } from '@iconify/vue'
import { useRouter } from 'vue-router'
import { formatDate } from '../utils'
import api from '../services/api'
import ErrorState from './ErrorState.vue'
import { getApiErrorMessage, getApiErrorStatus } from '../utils/api-error'
import { isAuthenticated, userRole } from '../services/auth-state'

const router = useRouter()
const isMenuOpen = ref(false)
const notificationsOpen = ref(false)
const notificationsLoading = ref(false)
const notificationsError = ref('')
const notificationsErrorStatus = ref(null)
const notifications = ref([])
const unreadNotificationCount = computed(
  () => notifications.value.filter((notification) => !notification.is_read).length
)

// Load Notif
const loadNotifications = async () => {
  if(!isAuthenticated.value || userRole.value !== 'member'){
    notifications.value = []
    return
  }

  notificationsLoading.value = true
  notificationsError.value = ''
  notificationsErrorStatus.value = null
  try{
    const { data } = await api.get('/notifications')
    if(!Array.isArray(data?.data)){
      throw new Error('The notifications returned by the server are invalid.')
    }
    notifications.value = data.data
  }
  catch(error){
    notificationsError.value = getApiErrorMessage(error, 'Unable to load notifications.')
    notificationsErrorStatus.value = getApiErrorStatus(error)
  }
  finally{
    notificationsLoading.value = false
  }
}

// Mark Notif as Read
const markNotificationRead = async (notification) => {
  if(notification.is_read){
    return
  }
  try{
    await api.patch(`/notifications/${notification.uuid}/read`)
    notification.is_read = true
  }
  catch(error){
    notificationsError.value = getApiErrorMessage(error, 'Unable to update the notification.')
    notificationsErrorStatus.value = getApiErrorStatus(error)
  }
}

// Toggle Notif
const toggleNotifications = () => {
  notificationsOpen.value = !notificationsOpen.value
  if(notificationsOpen.value){
    loadNotifications()
  }
}

// Open Report Detail from Notif
const openNotificationReport = async (notification, reportUuid) => {
  await markNotificationRead(notification)
  notificationsOpen.value = false
  await router.push({ path: '/report-items', query: { report: reportUuid } })
}

watch([isAuthenticated, userRole], loadNotifications, { immediate: true })

// List Nav Items
const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Lost & Found', path: '/report-items' },
  { name: 'About us', path: '/about' },
]

// Toggle Mobile Menu
const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}

// Close Mobile Menu
const closeMenu = () => {
  isMenuOpen.value = false
}
</script>

<template>
  <header class="fixed top-0 left-0 right-0 z-10000 bg-[#60C1E5] shadow-md shadow-[#60C1E5]/20">
    <div class="max-w-7xl mx-auto px-5 sm:px-10 lg:px-15 py-3 flex justify-between items-center">
      <!-- Brand -->
      <router-link
        to="/"
        @click="closeMenu"
        class="font-extrabold text-2xl sm:text-3xl tracking-tight text-white flex items-center"
      >
        Find<span class="text-[#EDDA5E]">It</span>
      </router-link>

      <!-- Desktop Nav -->
      <nav class="hidden md:flex items-center gap-8 font-semibold text-white">
        <router-link
          v-for="item in navItems"
          :key="item.name"
          :to="item.path"
          active-class="text-[#EDDA5E]"
          class="hover:text-[#EDDA5E] transition cursor-pointer"
        >
          {{ item.name }}
        </router-link>

        <router-link
          v-if="isAuthenticated"
          to="/my-report"
          active-class="text-[#EDDA5E]"
          class="hover:text-[#EDDA5E] transition cursor-pointer"
        >
          My Report
        </router-link>

        <router-link
          v-if="isAuthenticated"
          to="/report-items/create"
          class="px-5 py-2 rounded-full bg-[#EDDA5E] text-slate-900 font-bold text-sm hover:bg-[#e3ce46] transition shadow-xs"
        >
          + Report Item
        </router-link>
        <router-link
          v-else
          to="/auth"
          class="px-5 py-2 rounded-full bg-[#EDDA5E] text-slate-900 font-bold text-sm hover:bg-[#e3ce46] transition shadow-xs"
        >
          Login
        </router-link>
      </nav>

      <div v-if="isAuthenticated && userRole === 'member'" class="relative">
        <button
          type="button"
          aria-label="Notifications"
          :aria-expanded="notificationsOpen"
          @click="toggleNotifications"
          class="relative flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15"
        >
          <Icon icon="akar-icons:bell" class="text-xl" />
          <span
            v-if="unreadNotificationCount"
            class="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#EDDA5E] px-1 text-[10px] font-extrabold text-slate-900"
          >
            {{ unreadNotificationCount }}
          </span>
        </button>

        <section
          v-if="notificationsOpen"
          aria-label="Match notifications"
          class="fixed left-3 right-3 top-16 z-50 max-h-[75vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 text-slate-800 shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-96"
        >
          <div class="mb-3 flex items-center justify-between gap-2">
            <h2 class="font-extrabold text-[#1E3A4C]">Notifications</h2>
            <button
              type="button"
              @click="loadNotifications"
              :disabled="notificationsLoading"
              class="text-xs font-bold text-[#1B7FA6] hover:underline disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          <ErrorState
            v-if="notificationsError"
            :message="notificationsError"
            :status="notificationsErrorStatus"
            compact
            class="mb-3"
          />
          <div
            v-if="notificationsLoading"
            role="status"
            aria-label="Loading notifications"
            class="flex flex-col gap-2"
          >
            <div v-for="n in 2" :key="n" class="animate-pulse rounded-xl border border-slate-100 p-3">
              <div class="h-3 w-40 rounded bg-slate-200" />
              <div class="mt-3 h-3 w-3/4 rounded bg-slate-100" />
              <div class="mt-2 h-3 w-1/2 rounded bg-slate-100" />
            </div>
          </div>
          <p
            v-else-if="!notificationsError && !notifications.length"
            class="py-6 text-center text-xs text-slate-500"
          >
            No match suggestions from the admin yet.
          </p>

          <article
            v-for="notification in notifications"
            :key="notification.uuid"
            class="mb-2 rounded-xl border p-3 last:mb-0"
            :class="notification.is_read ? 'border-slate-100 bg-white' : 'border-[#60C1E5]/40 bg-[#60C1E5]/10'"
          >
            <div class="flex items-start justify-between gap-2">
              <p class="text-xs font-extrabold text-[#1E3A4C]">Report match suggestion</p>
              <span class="shrink-0 text-[10px] text-slate-400">
                {{ formatDate(notification.created_at, 'datetime') }}
              </span>
            </div>
            <button
              type="button"
              @click="openNotificationReport(notification, notification.lost.uuid)"
              class="mt-2 block text-left text-xs text-slate-600 hover:text-[#1B7FA6]"
            >
              LOST: <strong>{{ notification.lost.report_title }}</strong>
            </button>
            <button
              type="button"
              @click="openNotificationReport(notification, notification.found.uuid)"
              class="mt-1 block text-left text-xs text-slate-600 hover:text-[#1B7FA6]"
            >
              FOUND: <strong>{{ notification.found.report_title }}</strong>
            </button>
            <p class="mt-2 text-[11px] text-slate-500">
              {{ notification.lost.location }} · {{ notification.found.location }}
            </p>
            <button
              v-if="!notification.is_read"
              type="button"
              @click="markNotificationRead(notification)"
              class="mt-2 text-[11px] font-bold text-[#1B7FA6] hover:underline"
            >
              Mark as read
            </button>
          </article>
        </section>
      </div>

      <!-- Mobile Hamburger Button -->
      <button
        @click="toggleMenu"
        :aria-expanded="isMenuOpen"
        aria-label="Toggle navigation menu"
        class="md:hidden p-2 rounded-lg text-white hover:bg-white/15 transition cursor-pointer"
      >
        <Icon :icon="isMenuOpen ? 'akar-icons:cross' : 'akar-icons:three-line-horizontal'" class="text-2xl" />
      </button>
    </div>

    <!-- Mobile Dropdown Menu -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <nav
        v-if="isMenuOpen"
        class="md:hidden bg-[#52b3d8] border-t border-white/20 px-5 py-4 flex flex-col gap-3 font-semibold text-white shadow-lg"
      >
        <router-link
          v-for="item in navItems"
          :key="item.name"
          :to="item.path"
          @click="closeMenu"
          active-class="bg-white/15 text-[#EDDA5E]"
          class="px-3 py-2.5 rounded-xl hover:bg-white/15 hover:text-[#EDDA5E] transition"
        >
          {{ item.name }}
        </router-link>

        <router-link
          v-if="isAuthenticated"
          to="/my-report"
          @click="closeMenu"
          active-class="bg-white/15 text-[#EDDA5E]"
          class="px-3 py-2.5 rounded-xl hover:bg-white/15 hover:text-[#EDDA5E] transition"
        >
          My Report
        </router-link>

        <router-link
          v-if="isAuthenticated"
          to="/report-items/create"
          @click="closeMenu"
          class="mt-1 py-2.5 text-center rounded-full bg-[#EDDA5E] text-slate-900 font-bold text-sm hover:bg-[#e3ce46] transition shadow-xs"
        >
          + Report Item
        </router-link>
        <router-link
          v-else
          to="/auth"
          @click="closeMenu"
          class="mt-1 py-2.5 text-center rounded-full bg-[#EDDA5E] text-slate-900 font-bold text-sm hover:bg-[#e3ce46] transition shadow-xs"
        >
          Login
        </router-link>
      </nav>
    </Transition>
  </header>
</template>