<script setup>
import { Icon } from '@iconify/vue'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { formatDate } from '../utils'
import api from '../services/api'
import LocationMap from '../components/LocationMap.vue'
import { isAuthenticated } from '../services/auth-state'
import ErrorState from '../components/ErrorState.vue'
import { getApiErrorMessage, getApiErrorStatus } from '../utils/api-error'

const router = useRouter()
const route = useRoute()
const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/'

const searchQuery = ref('')
const activeCategory = ref('All')
const activeStatus = ref('All')
const selectedReport = ref(null)
const listReport = ref([])
const isLoading = ref(false)
const detailLoading = ref(false)
const detailError = ref('')
const detailErrorStatus = ref(null)
const errorMessage = ref('')
const errorStatus = ref(null)
let detailRequestId = 0

const categories = ['All', 'Animal', 'Person', 'Items']
const statuses = ['All', 'Lost', 'Found']

const getImageSrc = (imagePath) => {
  if(!imagePath){
    return '/src/assets/vite.svg'
  }
  if(/^https?:\/\//i.test(imagePath)) {
    return imagePath
  }
  return `${baseUrl.replace(/\/+$/, '')}/${String(imagePath).replace(/^\/+/, '')}`
}

const getCurrentCoordinates = () => new Promise((resolve) => {
  if(!navigator.geolocation){
    resolve(null)
    return
  }
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => resolve({
      latitude: coords.latitude,
      longitude: coords.longitude
    }),
    () => resolve(null),
    { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
  )
})

// Load Report List
const getReport = async () => {
  isLoading.value = true
  errorMessage.value = ''
  errorStatus.value = null
  try{
    const coordinates = await getCurrentCoordinates()
    const res = await api.get('/report-items', {
      params: coordinates || undefined
    })
    if(!Array.isArray(res.data?.data)){
      throw new Error('The report data returned by the server is invalid.')
    }
    listReport.value = res.data.data
  }
  catch(err){
    console.error('Failed to load reports:', err)
    errorMessage.value = getApiErrorMessage(err, 'Unable to load reports. Please try again.')
    errorStatus.value = getApiErrorStatus(err)
  }
  finally{
    isLoading.value = false
  }
}

const filteredReports = computed(() => {
  return listReport.value.filter((item) => {
    const matchCategory =
      activeCategory.value === 'All' ||
      item.category.toLowerCase() === activeCategory.value.toLowerCase()

    const matchStatus =
      activeStatus.value === 'All' ||
      item.status.toLowerCase() === activeStatus.value.toLowerCase()

    const keyword = searchQuery.value.trim().toLowerCase()
    const matchSearch =
      !keyword ||
      item.report_title.toLowerCase().includes(keyword) ||
      item.report_description.toLowerCase().includes(keyword) ||
      item.location.toLowerCase().includes(keyword)

    return matchCategory && matchStatus && matchSearch
  })
})

const resetFilters = () => {
  searchQuery.value = ''
  activeCategory.value = 'All'
  activeStatus.value = 'All'
}

const openDetail = (report) => {
  selectedReport.value = report
  if(route.query.report !== report.uuid){
    router.replace({ path: route.path, query: { ...route.query, report: report.uuid } })
  }
}

const closeDetail = () => {
  selectedReport.value = null
  if(route.query.report){
    const query = { ...route.query }
    delete query.report
    router.replace({ path: route.path, query })
  }
}

// Load Report Detail from Notification URL
const openReportFromRoute = async (reportUuid) => {
  const requestId = ++detailRequestId
  if(typeof reportUuid !== 'string' || !reportUuid){
    selectedReport.value = null
    detailLoading.value = false
    detailError.value = ''
    detailErrorStatus.value = null
    return
  }

  const listedReport = listReport.value.find((report) => report.uuid === reportUuid)
  if(listedReport){
    selectedReport.value = listedReport
    detailLoading.value = false
    detailError.value = ''
    detailErrorStatus.value = null
    return
  }

  selectedReport.value = null
  detailLoading.value = true
  detailError.value = ''
  detailErrorStatus.value = null
  try{
    const { data } = await api.get(`/report-items/${encodeURIComponent(reportUuid)}`)
    if(requestId !== detailRequestId){
      return
    }
    if(!data?.data || data.data.uuid !== reportUuid){
      throw new Error('The report details returned by the server are invalid.')
    }
    selectedReport.value = data.data
  }
  catch(error){
    if(requestId === detailRequestId){
      detailError.value = getApiErrorMessage(error, 'Unable to load report details.')
      detailErrorStatus.value = getApiErrorStatus(error)
    }
  }
  finally{
    if(requestId === detailRequestId){
      detailLoading.value = false
    }
  }
}

const goToCreate = () => {
  router.push('/report-items/create')
}

onMounted(() => {
  getReport()
})

watch(() => route.query.report, openReportFromRoute, { immediate: true })
</script>

<template>
  <div class="w-full min-h-screen pt-16 bg-[#F7FBFD] text-slate-800">
    <!-- Header Banner -->
    <section
      class="bg-linear-to-r from-[#60C1E5]/20 via-[#F7FBFD] to-[#EDDA5E]/25 border-b border-slate-200/70 py-12 px-6 sm:px-12 lg:px-20"
    >
      <div class="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="flex flex-col gap-2">
          <span class="text-xs font-bold uppercase tracking-widest text-[#1B7FA6]">
            Community Directory
          </span>
          <h1 class="font-extrabold text-3xl sm:text-4xl text-[#1E3A4C]">
            Lost &amp; Found Reports
          </h1>
          <p class="text-sm sm:text-base text-slate-600 max-w-xl">
            Browse active lost and found reports, filter by category, or post a new report to help
            reunite items with their owners.
          </p>
        </div>

        <button
          v-if="isAuthenticated"
          @click="goToCreate"
          class="self-start md:self-auto px-7 py-3 rounded-full bg-[#EDDA5E] hover:bg-[#e3ce46] text-slate-900 font-bold text-sm transition shadow-md shadow-[#EDDA5E]/40 cursor-pointer shrink-0"
        >
          + Create Report
        </button>
        <router-link
          v-else
          to="/auth"
          class="self-start md:self-auto px-7 py-3 rounded-full bg-[#EDDA5E] hover:bg-[#e3ce46] text-slate-900 font-bold text-sm transition shadow-md shadow-[#EDDA5E]/40 shrink-0"
        >
          Login
        </router-link>
      </div>
    </section>

    <!-- Search & Filter Bar -->
    <section class="py-8 px-6 sm:px-12 lg:px-20">
      <div class="max-w-6xl mx-auto flex flex-col gap-6">
        <div
          class="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col lg:flex-row gap-4 justify-between"
        >
          <!-- Search Input -->
          <div class="relative flex-1">
            <Icon
              icon="akar-icons:search"
              class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg"
            />
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search title, description, or location..."
              class="w-full pl-11 pr-4 py-2.5 rounded-xl bg-[#F7FBFD] border border-slate-200 text-sm focus:outline-none focus:border-[#60C1E5] transition"
            />
          </div>

          <!-- Status Toggle (All / Lost / Found) -->
          <div class="flex items-center gap-2 bg-[#F7FBFD] p-1 rounded-xl border border-slate-200 self-start">
            <button
              v-for="status in statuses"
              :key="status"
              @click="activeStatus = status"
              :class="
                activeStatus === status
                  ? 'bg-[#60C1E5] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#1E3A4C]'
              "
              class="px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              {{ status }}
            </button>
          </div>
        </div>

        <!-- Category Pills + Result Counter -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap gap-2.5">
            <button
              v-for="cat in categories"
              :key="cat"
              @click="activeCategory = cat"
              :class="
                activeCategory === cat
                  ? 'bg-[#60C1E5] text-white border-[#60C1E5] shadow-sm shadow-[#60C1E5]/30'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#EDDA5E] hover:bg-[#EDDA5E]/20'
              "
              class="px-5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition cursor-pointer"
            >
              {{ cat }}
            </button>
          </div>

          <p class="text-xs sm:text-sm text-slate-500 font-medium">
            Showing <span class="font-bold text-[#1E3A4C]">{{ filteredReports.length }}</span>
            {{ filteredReports.length === 1 ? 'report' : 'reports' }}
          </p>
        </div>

        <div
          v-if="isLoading"
          role="status"
          aria-label="Loading reports"
          class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div
            v-for="n in 6"
            :key="n"
            class="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <div class="aspect-video w-full rounded-xl bg-[#60C1E5]/15" />
            <div class="mt-4 h-5 w-3/4 rounded bg-slate-200" />
            <div class="mt-2 h-3.5 w-full rounded bg-slate-100" />
            <div class="mt-2 h-3.5 w-2/3 rounded bg-slate-100" />
            <div class="mt-4 border-t border-slate-100 pt-3">
              <div class="h-3 w-1/2 rounded bg-slate-100" />
              <div class="mt-2 h-3 w-1/3 rounded bg-slate-100" />
            </div>
          </div>
        </div>

        <ErrorState
          v-else-if="errorMessage"
          :message="errorMessage"
          :status="errorStatus"
          retryable
          @retry="getReport"
        />

        <!-- Empty State -->
        <div
          v-else-if="filteredReports.length === 0"
          class="bg-white rounded-2xl p-12 text-center border border-[#60C1E5]/30 flex flex-col items-center gap-3 my-4"
        >
          <div
            class="w-12 h-12 rounded-full bg-[#60C1E5]/15 text-[#1B7FA6] flex items-center justify-center"
          >
            <Icon icon="akar-icons:search" class="text-xl" />
          </div>
          <h3 class="font-bold text-lg text-[#1E3A4C]">No matching reports found</h3>
          <p class="text-sm text-slate-500 max-w-md">
            Try changing your search term, status, or category filter to find more items.
          </p>
          <button
            @click="resetFilters"
            class="mt-2 px-6 py-2 rounded-full bg-[#EDDA5E] text-slate-900 font-semibold text-xs hover:bg-[#e3ce46] transition cursor-pointer"
          >
            Reset Filters
          </button>
        </div>

        <!-- Report Cards Grid -->
        <div
          v-else
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-12"
        >
          <article
            v-for="report in filteredReports"
            :key="report.id"
            @click="openDetail(report)"
            class="group bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#60C1E5] shadow-sm hover:shadow-lg hover:shadow-[#60C1E5]/15 transition flex flex-col gap-3.5 cursor-pointer"
          >
            <!-- Image & Badges -->
            <div class="relative aspect-video w-full overflow-hidden rounded-xl bg-[#60C1E5]/10">
              <img
                :src="getImageSrc(report.items_image)"
                class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <span
                class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#EDDA5E] text-slate-900 shadow-xs"
              >
                {{ report.category }}
              </span>
              <span
                :class="
                  report.status === 'lost'
                    ? 'bg-rose-500 text-white'
                    : 'bg-[#1E3A4C] text-[#EDDA5E]'
                "
                class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase shadow-xs"
              >
                {{ report.status }}
              </span>
            </div>

            <!-- Content -->
            <div class="flex flex-col gap-1.5 flex-1">
              <h2 class="font-bold text-lg text-[#1E3A4C] line-clamp-1 group-hover:text-[#1B7FA6] transition">
                {{ report.report_title }}
              </h2>
              <p class="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                {{ report.report_description }}
              </p>
            </div>

            <!-- Footer Metadata -->
            <div class="pt-3 border-t border-slate-100 flex flex-col gap-1.5 text-xs text-slate-500">
              <span class="flex gap-2 items-center truncate">
                <Icon icon="akar-icons:location" class="text-[#60C1E5] shrink-0 text-sm" />
                <span class="truncate">{{ report.location }}</span>
              </span>
              <span class="flex gap-2 items-center">
                <Icon icon="andrsrxn:clock-time" class="text-[#D4B82A] shrink-0 text-sm" />
                <span>{{ formatDate(report.items_time, 'datetime') }}</span>
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <div
      v-if="detailLoading || detailError"
      role="dialog"
      aria-modal="true"
      aria-label="Report details"
      class="fixed inset-0 z-10001 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div class="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
        <div
          v-if="detailLoading"
          role="status"
          aria-label="Loading report details"
          class="animate-pulse"
        >
          <div class="mx-auto h-14 w-14 rounded-full bg-[#60C1E5]/15" />
          <div class="mx-auto mt-4 h-4 w-3/4 rounded bg-slate-200" />
          <div class="mt-3 h-3 w-full rounded bg-slate-100" />
          <div class="mx-auto mt-2 h-3 w-2/3 rounded bg-slate-100" />
        </div>
        <template v-else>
          <ErrorState :message="detailError" :status="detailErrorStatus" compact />
          <button
            type="button"
            @click="closeDetail"
            class="mt-4 rounded-full bg-[#EDDA5E] px-5 py-2 text-sm font-bold text-slate-900 hover:bg-[#e3ce46]"
          >
            Close
          </button>
        </template>
      </div>
    </div>

    <!-- Detail Modal -->
    <div
      v-if="selectedReport"
      @click.self="closeDetail"
      class="fixed inset-0 z-10001 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        class="bg-white overscroll-y-none rounded-3xl max-h-[90vh] max-w-lg w-full overflow-y-auto shadow-2xl border border-slate-200 animate-fadeIn"
      >
        <div class="relative aspect-video w-full bg-slate-100">
          <img
            :src="getImageSrc(selectedReport.items_image)"
            :alt="selectedReport.report_title"
            class="w-full h-full object-cover"
          />
          <button
            @click="closeDetail"
            aria-label="Close modal"
            class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md cursor-pointer"
          >
            <Icon icon="akar-icons:cross" />
          </button>
          <div class="absolute bottom-3 left-3 flex gap-2">
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#EDDA5E] text-slate-900">
              {{ selectedReport.category }}
            </span>
            <span
              :class="
                selectedReport.status?.toLowerCase() === 'lost'
                  ? 'bg-rose-500 text-white'
                  : 'bg-[#1E3A4C] text-[#EDDA5E]'
              "
              class="px-3 py-1 rounded-full text-xs font-bold"
            >
              {{ selectedReport.status }}
            </span>
          </div>
        </div>

        <div class="p-6 flex flex-col gap-4">
          <div>
            <h3 class="font-extrabold text-xl text-[#1E3A4C]">
              {{ selectedReport.report_title }}
            </h3>
            <p class="text-sm text-slate-600 mt-2 leading-relaxed">
              {{ selectedReport.report_description }}
            </p>
          </div>

          <div class="bg-[#F7FBFD] rounded-2xl p-4 border border-slate-200/70 flex flex-col gap-2 text-xs sm:text-sm">
            <div class="flex items-center gap-2.5 text-slate-700">
              <Icon icon="akar-icons:location" class="text-[#60C1E5] text-base shrink-0" />
              <span><strong>Location:</strong> {{ selectedReport.location }}</span>
            </div>
            <div class="flex items-center gap-2.5 text-slate-700">
              <Icon icon="andrsrxn:clock-time" class="text-[#D4B82A] text-base shrink-0" />
              <span><strong>Time:</strong> {{ formatDate(selectedReport.items_time, 'datetime') }}</span>
            </div>
            <div class="flex items-center gap-2.5 text-slate-700">
              <Icon icon="akar-icons:person" class="text-[#1B7FA6] text-base shrink-0" />
              <span><strong>Reported by:</strong> {{ selectedReport.reporter_name }}</span>
            </div>
          </div>

          <section>
            <h4 class="mb-2 text-sm font-bold text-[#1E3A4C]">Location on the map</h4>
            <LocationMap
              v-if="selectedReport.latitude != null && selectedReport.longitude != null"
              :latitude="selectedReport.latitude"
              :longitude="selectedReport.longitude"
              show-distance
            />
            <p v-else class="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              A map is not available for this report.
            </p>
          </section>

          <div class="flex items-center justify-between gap-3 pt-1">
            <a
              :href="`tel:${selectedReport.contact}`"
              class="flex-1 py-3 rounded-full bg-[#60C1E5] hover:bg-[#4eb2d7] text-white font-bold text-sm text-center transition shadow-sm"
            >
              Contact: {{ selectedReport.contact }}
            </a>
            <button
              @click="closeDetail"
              class="px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>