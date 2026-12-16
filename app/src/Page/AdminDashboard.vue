<script setup>
import { Icon } from '@iconify/vue'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { formatDate } from '../utils'
import api from '../services/api'
import ErrorState from '../components/ErrorState.vue'
import { getApiErrorMessage, getApiErrorStatus } from '../utils/api-error'

const route = useRoute()
const router = useRouter()
const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/'

const activeSection = computed(() => route.path.split('/')[2] || 'overview')
const loading = ref(false)
const actionId = ref('')
const errorMessage = ref('')
const errorStatus = ref(null)
const loadErrorMessage = ref('')
const loadErrorStatus = ref(null)
const successMessage = ref('')
const overview = ref(null)
const recentReports = ref([])
const reports = ref([])
const matches = ref([])
const sentMatchKeys = ref([])
const members = ref([])
const reportSearch = ref('')
const reportStatus = ref('all')
const reportCategory = ref('all')
const memberSearch = ref('')
const adminForm = reactive({ username: '', email: '', password: '' })

const sections = [
  { key: 'overview', label: 'Overview', path: '/admin', icon: 'akar-icons:dashboard' },
  { key: 'reports', label: 'Reports', path: '/admin/reports', icon: 'akar-icons:file' },
  { key: 'matches', label: 'Matching', path: '/admin/matches', icon: 'akar-icons:link-chain' },
  { key: 'members', label: 'Members', path: '/admin/members', icon: 'akar-icons:people-group' },
  { key: 'admins', label: 'Add Admin', path: '/admin/admins', icon: 'akar-icons:person-add' },
]

const sectionTitle = computed(
  () => sections.find((section) => section.key === activeSection.value)?.label ?? 'Admin'
)

const filteredReports = computed(() => {
  const query = reportSearch.value.trim().toLowerCase()
  return reports.value.filter((report) => {
    const matchesSearch =
      !query ||
      [report.report_title, report.location, report.reporter_name].some((value) =>
        value?.toLowerCase().includes(query)
      )
    const matchesStatus = reportStatus.value === 'all' || report.status === reportStatus.value
    const matchesCategory =
      reportCategory.value === 'all' || report.category === reportCategory.value
    return matchesSearch && matchesStatus && matchesCategory
  })
})

const filteredMembers = computed(() => {
  const query = memberSearch.value.trim().toLowerCase()
  if(!query){
    return members.value
  }
  return members.value.filter((member) =>
    [member.username, member.email].some((value) => value?.toLowerCase().includes(query))
  )
})

const getImageSrc = (imagePath) => {
  if(!imagePath){
    return '/src/assets/vite.svg'
  }
  if(/^https?:\/\//i.test(imagePath)) {
    return imagePath
  }
  return `${baseUrl.replace(/\/+$/, '')}/${String(imagePath).replace(/^\/+/, '')}`
}

const getMatchKey = (match) => `${match.lost.uuid}:${match.found.uuid}`
const getMatchSignals = (match) => [
  ['Gambar', match.signals.image],
  ['Judul', match.signals.title],
  ['Deskripsi', match.signals.description],
  ['Location', match.signals.location],
]

const loadSection = async () => {
  loading.value = true
  errorMessage.value = ''
  errorStatus.value = null
  loadErrorMessage.value = ''
  loadErrorStatus.value = null
  successMessage.value = ''
  // Load the selected admin section
  try{
    if(activeSection.value === 'overview'){
      const [overviewResponse, reportsResponse] = await Promise.all([
        api.get('/admin/overview'),
        api.get('/admin/reports'),
      ])
      const overviewData = overviewResponse.data?.data
      const reportData = reportsResponse.data?.data
      if(!overviewData || typeof overviewData !== 'object' || !Array.isArray(reportData)){
        throw new Error('The dashboard data returned by the server is invalid.')
      }
      overview.value = overviewData
      recentReports.value = reportData.slice(0, 5)
    }
    else if(activeSection.value === 'reports'){
      const { data } = await api.get('/admin/reports')
      if(!Array.isArray(data?.data)){
        throw new Error('The report data returned by the server is invalid.')
      }
      reports.value = data.data
    }
    else if(activeSection.value === 'members'){
      const { data } = await api.get('/admin/members')
      if(!Array.isArray(data?.data)){
        throw new Error('The member data returned by the server is invalid.')
      }
      members.value = data.data
    }
    else if(activeSection.value === 'matches'){
      const { data } = await api.get('/admin/matches')
      if(!Array.isArray(data?.data)){
        throw new Error('The matching results returned by the server are invalid.')
      }
      matches.value = data.data
    }
  }
  catch(error){
    loadErrorMessage.value = getApiErrorMessage(
      error,
      `Unable to load ${sectionTitle.value.toLowerCase()}.`
    )
    loadErrorStatus.value = getApiErrorStatus(error)
  }
  finally{
    loading.value = false
  }
}

const sendMatchToUsers = async (match) => {
  const key = getMatchKey(match)
  actionId.value = `match:${key}`
  errorMessage.value = ''
  successMessage.value = ''
  // Send the suggested pair to both report owners
  try{
    const { data } = await api.post('/admin/matches/send', {
      lost_uuid: match.lost.uuid,
      found_uuid: match.found.uuid,
    })
    const count = data?.data?.recipient_count
    if(!Number.isInteger(count) || count < 1){
      throw new Error('The matching delivery response from the server is invalid.')
    }
    if(!sentMatchKeys.value.includes(key)){
      sentMatchKeys.value = [...sentMatchKeys.value, key]
    }
    successMessage.value = `The match suggestion was sent to ${count} related users.`
  }
  catch(error){
    errorMessage.value = getApiErrorMessage(error, 'Unable to send the match suggestion.')
    errorStatus.value = getApiErrorStatus(error)
  }
  finally{
    actionId.value = ''
  }
}

const updateReportStatus = async (report) => {
  actionId.value = report.uuid
  errorMessage.value = ''
  successMessage.value = ''
  try{
    const status = report.status === 'lost' ? 'found' : 'lost'
    await api.patch(`/admin/reports/${report.uuid}/status`, { status })
    report.status = status
    successMessage.value = 'Report status updated successfully.'
  }
  catch(error){
    errorMessage.value = getApiErrorMessage(error, 'Unable to update the report status.')
    errorStatus.value = getApiErrorStatus(error)
  }
  finally{
    actionId.value = ''
  }
}

const editReport = (uuid) => {
  router.push(`/admin/reports/${uuid}/edit`)
}

const deleteReport = async (report) => {
  if(
    !window.confirm(
      `Delete the report "${report.report_title}"? This action cannot be undone.`
    )
  ){
    return
  }

  actionId.value = report.uuid
  errorMessage.value = ''
  successMessage.value = ''
  try{
    await api.delete(`/admin/reports/${report.uuid}`)
    reports.value = reports.value.filter((item) => item.uuid !== report.uuid)
    recentReports.value = recentReports.value.filter((item) => item.uuid !== report.uuid)
    if(overview.value){
      overview.value.total_reports = Math.max(0, Number(overview.value.total_reports) - 1)
      const statusKey = report.status === 'lost' ? 'lost_reports' : 'found_reports'
      overview.value[statusKey] = Math.max(0, Number(overview.value[statusKey]) - 1)
    }
    successMessage.value = 'Report deleted successfully.'
  }
  catch(error){
    errorMessage.value = getApiErrorMessage(error, 'Unable to delete the report.')
    errorStatus.value = getApiErrorStatus(error)
  }
  finally{
    actionId.value = ''
  }
}

const updateMemberStatus = async (member) => {
  actionId.value = member.uuid
  errorMessage.value = ''
  successMessage.value = ''
  try{
    const isActive = !member.is_active
    const { data } = await api.patch(`/admin/members/${member.uuid}/status`, { is_active: isActive })
    member.is_active = data?.data?.is_active ?? isActive
    if(overview.value){
      overview.value.active_members = Math.max(
        0,
        Number(overview.value.active_members) + (isActive ? 1 : -1)
      )
      overview.value.inactive_members = Math.max(
        0,
        Number(overview.value.inactive_members) + (isActive ? -1 : 1)
      )
    }
    successMessage.value = `The account for ${member.username} was ${isActive ? 'activated' : 'deactivated'} successfully.`
  }
  catch(error){
    errorMessage.value = getApiErrorMessage(error, 'Unable to update the account status.')
    errorStatus.value = getApiErrorStatus(error)
  }
  finally{
    actionId.value = ''
  }
}

const createAdmin = async () => {
  actionId.value = 'create-admin'
  errorMessage.value = ''
  successMessage.value = ''
  try{
    await api.post('/admin/register', adminForm)
    adminForm.username = ''
    adminForm.email = ''
    adminForm.password = ''
    successMessage.value = 'Admin account created successfully.'
  }
  catch(error){
    errorMessage.value = getApiErrorMessage(error, 'Unable to create the admin account.')
    errorStatus.value = getApiErrorStatus(error)
  }
  finally{
    actionId.value = ''
  }
}

watch(() => route.path, loadSection)
onMounted(loadSection)
</script>

<template>
  <main class="w-full min-h-screen pt-20 pb-14 px-4 sm:px-8 lg:px-12 bg-[#F7FBFD] text-slate-800">
    <div class="max-w-7xl mx-auto flex flex-col gap-7">
      <!-- Header Banner -->
      <header
        class="bg-white rounded-3xl p-6 sm:p-8 border border-[#60C1E5]/35 border-t-4 border-t-[#EDDA5E] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-5"
      >
        <div class="flex flex-col gap-1.5">
          <span
            class="inline-flex items-center gap-2 w-fit px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#60C1E5]/15 text-[#1B7FA6] border border-[#60C1E5]/35"
          >
            FindIt Administration
          </span>
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#1E3A4C]">
            Admin <span class="text-[#D4B82A]">Dashboard</span>
          </h1>
          <p class="max-w-xl text-sm text-slate-600">
            Monitor reports, manage member accounts, and keep FindIt information accurate.
          </p>
        </div>

        <div
          class="flex items-center gap-3 rounded-2xl border border-slate-200 bg-[#F7FBFD] px-4 py-3 self-start sm:self-auto"
        >
          <span
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDDA5E] text-[#1E3A4C] shrink-0"
          >
            <Icon icon="akar-icons:shield" class="text-xl" />
          </span>
          <div>
            <p class="text-xs text-slate-500 font-medium">Signed in as</p>
            <p class="text-sm font-extrabold text-[#1E3A4C]">Administrator</p>
          </div>
        </div>
      </header>

      <!-- Section Tabs -->
      <nav
        aria-label="Admin sections"
        class="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xs"
      >
        <router-link
          v-for="section in sections"
          :key="section.key"
          :to="section.path"
          class="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition"
          :class="
            activeSection === section.key
              ? 'bg-[#60C1E5] text-white shadow-xs'
              : 'text-slate-600 hover:bg-[#EDDA5E]/20 hover:text-[#1E3A4C]'
          "
        >
          <Icon :icon="section.icon" class="text-base" />
          <span>{{ section.label }}</span>
        </router-link>
      </nav>

      <!-- Alert Banners -->
      <ErrorState
        v-if="errorMessage"
        :message="errorMessage"
        :status="errorStatus"
        compact
      />

      <div
        v-if="successMessage"
        role="status"
        class="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm font-medium text-emerald-700 flex items-center gap-2.5"
      >
        <Icon icon="akar-icons:circle-check" class="text-lg shrink-0" />
        <span>{{ successMessage }}</span>
      </div>

      <!-- Skeleton Loading State -->
      <div v-if="loading && activeSection !== 'matches'" role="status" class="flex flex-col gap-5" aria-label="Loading data">
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div
            v-for="n in 4"
            :key="n"
            class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs animate-pulse flex flex-col gap-3"
          >
            <div class="h-3.5 w-24 rounded bg-slate-200" />
            <div class="h-8 w-16 rounded bg-[#60C1E5]/20" />
          </div>
        </div>
        <div class="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs animate-pulse flex flex-col gap-3">
          <div class="h-4 w-40 rounded bg-slate-200" />
          <div class="h-12 w-full rounded-xl bg-slate-100" />
          <div class="h-12 w-full rounded-xl bg-slate-100" />
        </div>
      </div>

      <ErrorState
        v-else-if="loadErrorMessage"
        :message="loadErrorMessage"
        :status="loadErrorStatus"
        retryable
        @retry="loadSection"
      />

      <!-- OVERVIEW SECTION -->
      <template v-else-if="activeSection === 'overview'">
        <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <article class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div class="flex items-center justify-between">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total reports</p>
              <span class="w-8 h-8 rounded-lg bg-[#60C1E5]/15 text-[#1B7FA6] flex items-center justify-center">
                <Icon icon="akar-icons:file" />
              </span>
            </div>
            <p class="mt-3 text-3xl font-extrabold text-[#1E3A4C]">{{ overview?.total_reports ?? 0 }}</p>
          </article>

          <article class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div class="flex items-center justify-between">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Lost reports</p>
              <span class="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center">
                <Icon icon="akar-icons:search" />
              </span>
            </div>
            <p class="mt-3 text-3xl font-extrabold text-rose-500">{{ overview?.lost_reports ?? 0 }}</p>
          </article>

          <article class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div class="flex items-center justify-between">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Found reports</p>
              <span class="w-8 h-8 rounded-lg bg-[#60C1E5]/15 text-[#1B7FA6] flex items-center justify-center">
                <Icon icon="akar-icons:check" />
              </span>
            </div>
            <p class="mt-3 text-3xl font-extrabold text-[#1B7FA6]">{{ overview?.found_reports ?? 0 }}</p>
          </article>

          <article class="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div class="flex items-center justify-between">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Active members</p>
              <span class="w-8 h-8 rounded-lg bg-[#EDDA5E]/35 text-[#1E3A4C] flex items-center justify-center">
                <Icon icon="akar-icons:people-group" />
              </span>
            </div>
            <p class="mt-3 text-3xl font-extrabold text-[#1E3A4C]">{{ overview?.active_members ?? 0 }}</p>
            <p class="mt-1 text-xs text-slate-500">
              {{ overview?.inactive_members ?? 0 }} inactive accounts · {{ overview?.active_admins ?? 0 }} admins
            </p>
          </article>
        </section>

        <section class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
          <div class="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 class="font-extrabold text-[#1E3A4C]">Recent reports</h2>
              <p class="text-xs text-slate-500">The five most recently created reports</p>
            </div>
            <router-link
              to="/admin/reports"
              class="text-xs font-bold text-[#1B7FA6] hover:underline"
            >
              All reports
            </router-link>
          </div>

          <div v-if="recentReports.length" class="divide-y divide-slate-100">
            <div
              v-for="report in recentReports"
              :key="report.uuid"
              class="flex items-center gap-3.5 px-5 py-3.5 hover:bg-[#F7FBFD] transition"
            >
              <img
                :src="getImageSrc(report.items_image)"
                :alt="report.report_title"
                class="h-12 w-16 shrink-0 rounded-xl object-cover border border-slate-200/70 bg-[#60C1E5]/10"
              />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-bold text-[#1E3A4C]">{{ report.report_title }}</p>
                <p class="truncate text-xs text-slate-500">
                  {{ report.reporter_name }} · {{ report.location }}
                </p>
              </div>
              <span
                class="rounded-full px-3 py-1 text-[10px] font-bold uppercase shrink-0"
                :class="
                  report.status === 'lost'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-[#EDDA5E] text-slate-900'
                "
              >
                {{ report.status }}
              </span>
            </div>
          </div>

          <p v-else class="px-5 py-10 text-center text-sm text-slate-500">There are no reports yet.</p>
        </section>
      </template>

      <!-- REPORTS SECTION -->
      <section v-else-if="activeSection === 'reports'" class="flex flex-col gap-5">
        <div class="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs lg:flex-row lg:items-center">
          <div class="relative flex-1 min-w-48">
            <Icon
              icon="akar-icons:search"
              class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base"
            />
            <input
              v-model="reportSearch"
              type="search"
              placeholder="Search title, location, or reporter..."
              class="w-full rounded-xl border border-slate-200 bg-[#F7FBFD] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#60C1E5] transition"
            />
          </div>

          <select
            v-model="reportStatus"
            class="rounded-xl border border-slate-200 bg-[#F7FBFD] px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-[#60C1E5] cursor-pointer"
          >
            <option value="all">All statuses</option>
            <option value="lost">LOST</option>
            <option value="found">FOUND</option>
          </select>

          <select
            v-model="reportCategory"
            class="rounded-xl border border-slate-200 bg-[#F7FBFD] px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-[#60C1E5] cursor-pointer"
          >
            <option value="all">All categories</option>
            <option value="animal">ANIMAL</option>
            <option value="person">PERSON</option>
            <option value="items">ITEMS</option>
            <option value="other">OTHER</option>
          </select>

          <span class="text-xs font-semibold text-slate-500 shrink-0 px-1">
            {{ filteredReports.length }} reports
          </span>
        </div>

        <div v-if="filteredReports.length" class="grid gap-4 lg:grid-cols-2">
          <article
            v-for="report in filteredReports"
            :key="report.uuid"
            class="rounded-2xl border border-slate-200/80 hover:border-[#60C1E5] bg-white p-4 shadow-xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div class="flex gap-4">
              <img
                :src="getImageSrc(report.items_image)"
                :alt="report.report_title"
                class="h-24 w-28 shrink-0 rounded-xl object-cover border border-slate-200/70 bg-[#60C1E5]/10"
              />
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap gap-1.5">
                  <span class="rounded-full bg-[#EDDA5E] px-2.5 py-0.5 text-[10px] font-bold uppercase text-slate-900">
                    {{ report.category }}
                  </span>
                  <span
                    class="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase"
                    :class="
                      report.status === 'lost'
                        ? 'bg-rose-500 text-white'
                        : 'bg-[#1E3A4C] text-[#EDDA5E]'
                    "
                  >
                    {{ report.status }}
                  </span>
                </div>
                <h2 class="mt-2 truncate font-extrabold text-[#1E3A4C]">{{ report.report_title }}</h2>
                <p class="mt-1 truncate text-xs text-slate-500 flex items-center gap-1">
                  <Icon icon="akar-icons:location" class="text-[#60C1E5] shrink-0" />
                  <span class="truncate">{{ report.location }}</span>
                </p>
                <p class="mt-1 text-xs text-slate-500 flex items-center gap-1">
                  <Icon icon="andrsrxn:clock-time" class="text-[#D4B82A] shrink-0" />
                  <span>{{ report.reporter_name }} · {{ formatDate(report.items_time, 'datetime') }}</span>
                </p>
              </div>
            </div>

            <div class="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                :disabled="actionId === report.uuid"
                @click="updateReportStatus(report)"
                class="rounded-xl bg-[#60C1E5]/15 hover:bg-[#60C1E5]/25 px-3.5 py-2 text-xs font-bold text-[#1B7FA6] transition disabled:opacity-50 cursor-pointer"
              >
                {{ report.status === 'lost' ? 'Mark as Found' : 'Mark as Lost' }}
              </button>
              <button
                type="button"
                @click="editReport(report.uuid)"
                class="rounded-xl bg-[#EDDA5E] hover:bg-[#e3ce46] px-3.5 py-2 text-xs font-bold text-slate-900 transition cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                :disabled="actionId === report.uuid"
                @click="deleteReport(report)"
                class="rounded-xl bg-rose-50 hover:bg-rose-100 px-3.5 py-2 text-xs font-bold text-rose-600 transition disabled:opacity-50 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </article>
        </div>

        <div
          v-else
          class="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500"
        >
          No reports match these filters.
        </div>
      </section>

      <!-- MATCHES SECTION -->
      <section v-else-if="activeSection === 'matches'" class="flex flex-col gap-5">
        <div
          v-if="loading"
          role="status"
          class="rounded-2xl border border-[#60C1E5]/30 bg-white px-5 py-4 text-sm text-slate-600"
        >
          <p class="font-bold text-[#1E3A4C]">Calculating match suggestions on the server...</p>
          <p class="mt-1 text-xs">
            The first run may take longer while the server downloads the local model. You can
            continue using this page once the results are ready.
          </p>
        </div>
        <div class="flex flex-col gap-3 rounded-2xl border border-[#60C1E5]/30 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="font-extrabold text-[#1E3A4C]">LOST–FOUND match suggestions</h2>
            <p class="mt-1 max-w-3xl text-xs leading-relaxed text-slate-500">
              The model compares images, titles, descriptions, and locations. Scores rank similarity;
              they are not probabilities or automated decisions. Verify each pair manually.
            </p>
          </div>
          <button
            type="button"
            @click="loadSection"
            :disabled="loading"
            class="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#60C1E5]/15 px-4 py-2.5 text-xs font-bold text-[#1B7FA6] transition hover:bg-[#60C1E5]/25 disabled:opacity-50"
          >
            <Icon icon="akar-icons:arrow-cycle" />
            Recalculate
          </button>
        </div>

        <div
          v-if="loading"
          role="status"
          aria-label="Loading match suggestions"
          class="grid gap-4 xl:grid-cols-2"
        >
          <div
            v-for="n in 4"
            :key="n"
            class="animate-pulse overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4"
          >
            <div class="mb-4 h-6 w-24 rounded-full bg-[#EDDA5E]/50" />
            <div class="grid gap-3 sm:grid-cols-2">
              <div v-for="item in 2" :key="item" class="rounded-xl border border-slate-100 p-3">
                <div class="mb-3 flex items-center gap-2">
                  <div class="h-14 w-16 rounded-lg bg-[#60C1E5]/15" />
                  <div class="flex-1">
                    <div class="h-3 w-12 rounded bg-slate-200" />
                    <div class="mt-2 h-4 w-3/4 rounded bg-slate-200" />
                  </div>
                </div>
                <div class="h-3 w-full rounded bg-slate-100" />
                <div class="mt-2 h-3 w-2/3 rounded bg-slate-100" />
              </div>
            </div>
            <div class="mt-4 h-10 rounded-xl bg-slate-100" />
          </div>
        </div>

        <div v-else-if="matches.length" class="grid gap-4 xl:grid-cols-2">
          <article
            v-for="match in matches"
            :key="`${match.lost.uuid}-${match.found.uuid}`"
            class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
          >
            <header class="flex items-center justify-between gap-3 border-b border-slate-100 bg-[#F7FBFD] px-5 py-3">
              <span class="rounded-full bg-[#EDDA5E] px-3 py-1 text-[10px] font-bold uppercase text-slate-900">
                {{ match.lost.category }}
              </span>
              <span class="text-sm font-extrabold text-[#1B7FA6]">
                {{ Math.round(match.score * 100) }}% similarity score
              </span>
            </header>

            <div class="grid gap-3 p-4 sm:grid-cols-2">
              <div
                v-for="report in [match.lost, match.found]"
                :key="report.uuid"
                class="min-w-0 rounded-xl border border-slate-100 p-3"
              >
                <div class="mb-2 flex items-center gap-2">
                  <img
                    v-if="report.items_image"
                    :src="getImageSrc(report.items_image)"
                    :alt="report.report_title"
                    class="h-14 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                  />
                  <div class="min-w-0">
                    <span
                      class="text-[10px] font-extrabold uppercase"
                      :class="report.status === 'lost' ? 'text-rose-600' : 'text-[#1B7FA6]'"
                    >
                      {{ report.status }}
                    </span>
                    <h3 class="truncate text-sm font-bold text-[#1E3A4C]">{{ report.report_title }}</h3>
                  </div>
                </div>
                <p class="line-clamp-2 min-h-9 text-xs text-slate-600">
                  {{ report.report_description || 'No description provided.' }}
                </p>
                <p class="mt-2 flex items-start gap-1 text-xs text-slate-500">
                  <Icon icon="akar-icons:location" class="mt-0.5 shrink-0 text-[#60C1E5]" />
                  <span>{{ report.location || 'Location unavailable' }}</span>
                </p>
                <p class="mt-1 truncate text-[11px] text-slate-400">
                  {{ report.reporter_name }} · {{ formatDate(report.items_time, 'datetime') }}
                </p>
              </div>
            </div>

            <footer class="grid grid-cols-2 gap-2 border-t border-slate-100 px-5 py-3 text-xs sm:grid-cols-4">
              <div v-for="signal in getMatchSignals(match)" :key="signal[0]" class="rounded-lg bg-[#F7FBFD] px-2.5 py-2">
                <p class="text-[10px] text-slate-500">{{ signal[0] }}</p>
                <p class="font-bold text-[#1E3A4C]">
                  {{ signal[1] === null ? '—' : `${Math.round(signal[1] * 100)}%` }}
                </p>
              </div>
              <p v-if="match.signals.distance_km !== null" class="col-span-2 text-[11px] text-slate-500 sm:col-span-4">
                Coordinate distance: {{ match.signals.distance_km }} km
              </p>
              <button
                type="button"
                :disabled="actionId === `match:${getMatchKey(match)}`"
                @click="sendMatchToUsers(match)"
                class="col-span-2 mt-1 rounded-xl bg-[#EDDA5E] px-4 py-2.5 text-xs font-bold text-slate-900 transition hover:bg-[#e3ce46] disabled:opacity-50 sm:col-span-4"
              >
                {{
                  actionId === `match:${getMatchKey(match)}`
                    ? 'Sending...'
                    : sentMatchKeys.includes(getMatchKey(match))
                      ? 'Resend to users'
                      : 'Send suggestion to both users'
                }}
              </button>
            </footer>
          </article>
        </div>

        <div
          v-else-if="!loading"
          class="rounded-2xl border border-slate-200/80 bg-white p-10 text-center text-sm text-slate-500"
        >
          No LOST–FOUND pairs have a high enough score to display.
        </div>
      </section>

      <!-- MEMBERS SECTION -->
      <section
        v-else-if="activeSection === 'members'"
        class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
      >
        <div class="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 class="font-extrabold text-[#1E3A4C]">Member accounts</h2>
            <p class="text-xs text-slate-500">Deactivate accounts without deleting their owners' reports.</p>
          </div>
          <div class="relative w-full sm:w-72">
            <Icon
              icon="akar-icons:search"
              class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base"
            />
            <input
              v-model="memberSearch"
              type="search"
              placeholder="Search username or email..."
              class="w-full rounded-xl border border-slate-200 bg-[#F7FBFD] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#60C1E5] transition"
            />
          </div>
        </div>

        <div v-if="filteredMembers.length" class="divide-y divide-slate-100">
          <div
            v-for="member in filteredMembers"
            :key="member.uuid"
            class="flex flex-col justify-between gap-3 px-5 py-4 hover:bg-[#F7FBFD] transition sm:flex-row sm:items-center"
          >
            <div>
              <p class="font-bold text-[#1E3A4C]">{{ member.username }}</p>
              <p class="text-xs text-slate-500">{{ member.email }}</p>
              <p class="mt-1 text-[11px] text-slate-400">
                Joined {{ formatDate(member.created_at, 'date') }}
              </p>
            </div>
            <div class="flex items-center gap-3">
              <span
                class="rounded-full px-3 py-1 text-[10px] font-bold uppercase"
                :class="
                  member.is_active
                    ? 'bg-[#60C1E5]/20 text-[#1B7FA6]'
                    : 'bg-slate-100 text-slate-600'
                "
              >
                {{ member.is_active ? 'Active' : 'Inactive' }}
              </span>
              <button
                type="button"
                :disabled="actionId === member.uuid"
                @click="updateMemberStatus(member)"
                class="rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                :class="
                  member.is_active
                    ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                    : 'bg-[#EDDA5E] text-slate-900 hover:bg-[#e3ce46]'
                "
              >
                {{ member.is_active ? 'Deactivate' : 'Activate' }}
              </button>
            </div>
          </div>
        </div>

        <p v-else class="p-10 text-center text-sm text-slate-500">No matching members found.</p>
      </section>

      <!-- ADD ADMIN SECTION -->
      <section
        v-else-if="activeSection === 'admins'"
        class="mx-auto w-full max-w-2xl rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8"
      >
        <div class="mb-6">
          <span class="text-xs font-bold uppercase tracking-widest text-[#1B7FA6]">Admin accounts</span>
          <h2 class="mt-1 text-2xl font-extrabold text-[#1E3A4C]">Create an admin account</h2>
          <p class="mt-1.5 text-sm text-slate-500">
            This endpoint is only available to admins who are currently signed in.
          </p>
        </div>

        <form class="flex flex-col gap-4" @submit.prevent="createAdmin">
          <label class="flex flex-col gap-1.5 text-sm font-bold text-[#1E3A4C]">
            Username
            <input
              v-model.trim="adminForm.username"
              required
              autocomplete="username"
              class="rounded-xl border border-slate-200 bg-[#F7FBFD] px-4 py-3 font-normal outline-none focus:border-[#60C1E5] transition"
            />
          </label>

          <label class="flex flex-col gap-1.5 text-sm font-bold text-[#1E3A4C]">
            Email
            <input
              v-model.trim="adminForm.email"
              required
              type="email"
              autocomplete="email"
              class="rounded-xl border border-slate-200 bg-[#F7FBFD] px-4 py-3 font-normal outline-none focus:border-[#60C1E5] transition"
            />
          </label>

          <label class="flex flex-col gap-1.5 text-sm font-bold text-[#1E3A4C]">
            Password
            <input
              v-model="adminForm.password"
              required
              type="password"
              minlength="8"
              autocomplete="new-password"
              class="rounded-xl border border-slate-200 bg-[#F7FBFD] px-4 py-3 font-normal outline-none focus:border-[#60C1E5] transition"
            />
          </label>

          <button
            type="submit"
            :disabled="actionId === 'create-admin'"
            class="mt-2 rounded-full bg-[#EDDA5E] px-6 py-3.5 font-bold text-sm text-slate-900 shadow-sm shadow-[#EDDA5E]/40 transition hover:bg-[#e3ce46] disabled:opacity-50 cursor-pointer"
          >
            {{ actionId === 'create-admin' ? 'Creating account...' : 'Create Admin' }}
          </button>
        </form>
      </section>
    </div>
  </main>
</template>