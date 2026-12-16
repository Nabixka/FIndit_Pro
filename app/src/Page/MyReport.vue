<script setup>
import { Icon } from '@iconify/vue'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { formatDate } from '../utils'
import { isAuthenticated } from '../services/auth-state'
import api from '../services/api'
import LocationMap from '../components/LocationMap.vue'
import ErrorState from '../components/ErrorState.vue'
import { getApiErrorMessage, getApiErrorStatus } from '../utils/api-error'

const router = useRouter()

const activeStatus = ref('All')
const selectedReport = ref(null)
const baseUrl = import.meta.env.VITE_API_URL
const isLoading = ref(false)
const errorMessage = ref("")
const errorStatus = ref(null)
const loadErrorMessage = ref('')
const loadErrorStatus = ref(null)

const listReport = ref([])

const statuses = ['All', 'Lost', 'Found']

const getReport = async () => {
  isLoading.value = true
  loadErrorMessage.value = ''
  loadErrorStatus.value = null
  try{
    const res = await api('/report-items/user')
    if(!Array.isArray(res.data?.data)){
      throw new Error('The report data returned by the server is invalid.')
    }
    listReport.value = res.data.data
  } catch(err){
    console.error('Failed to load reports:', err)
    loadErrorMessage.value = getApiErrorMessage(err, 'Unable to load reports. Please try again.')
    loadErrorStatus.value = getApiErrorStatus(err)
  }
  finally{
    isLoading.value = false
  }
}


const stats = computed(() => {
  const total = listReport.value.length
  const lost = listReport.value.filter((item) => item.status === 'lost').length
  const found = listReport.value.filter((item) => item.status === 'found').length
  return { total, lost, found }
})

const filteredReports = computed(() => {
  if(activeStatus.value === 'All'){
    return listReport.value
  }
  return listReport.value.filter(
    (item) => item.status.toLowerCase() === activeStatus.value.toLowerCase()
  )
})

const toggleStatus = (report) => {
  report.status = report.status === 'lost' ? 'found' : 'lost'
}

const deleteReport = async (uuid) => {
  isLoading.value = true
  errorMessage.value = ''
  errorStatus.value = null
  try{
    await api.delete(`/report-items/${uuid}`)
    await getReport()
  } catch(err){
    console.error('Failed to delete the report:', err)
    errorMessage.value = getApiErrorMessage(err, 'Unable to delete the report. Please try again.')
    errorStatus.value = getApiErrorStatus(err)
  }
  finally{
    isLoading.value = false
  }
}

const openDetail = (report) => {
  selectedReport.value = report
}

const closeDetail = () => {
  selectedReport.value = null
}

const goToCreate = () => {
  router.push('/report-items/create')
}

const goToEdit = (uuid) => {
  router.push(`/report-items/${uuid}/edit`)
}

onMounted(() => {
    getReport()
})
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
            Personal Dashboard
          </span>
          <h1 class="font-extrabold text-3xl sm:text-4xl text-[#1E3A4C]">
            My <span class="text-[#D4B82A]">Reports</span>
          </h1>
          <p class="text-sm sm:text-base text-slate-600 max-w-xl">
            Manage all lost and found reports you have submitted, update their status, or post a new
            report.
          </p>
        </div>

        <button
          v-if="isAuthenticated"
          @click="goToCreate"
          class="self-start md:self-auto px-7 py-3 rounded-full bg-[#EDDA5E] hover:bg-[#e3ce46] text-slate-900 font-bold text-sm transition shadow-md shadow-[#EDDA5E]/40 cursor-pointer shrink-0"
        >
          + New Report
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

    <!-- Main Content -->
    <section class="py-10 px-6 sm:px-12 lg:px-20">
      <div class="max-w-6xl mx-auto flex flex-col gap-8">
        <div
          v-if="isLoading"
          role="status"
          aria-label="Loading reports"
          class="flex flex-col gap-8"
        >
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div
              v-for="n in 3"
              :key="`summary-${n}`"
              class="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-5"
            >
              <div class="h-3 w-24 rounded bg-slate-200" />
              <div class="mt-3 h-8 w-16 rounded bg-[#60C1E5]/20" />
            </div>
          </div>
          <div class="flex items-center justify-between">
            <div class="h-10 w-48 animate-pulse rounded-2xl bg-slate-200" />
            <div class="h-4 w-24 animate-pulse rounded bg-slate-200" />
          </div>
          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div
              v-for="n in 6"
              :key="`report-${n}`"
              class="animate-pulse rounded-2xl border border-slate-200/80 bg-white p-4"
            >
              <div class="aspect-video w-full rounded-xl bg-[#60C1E5]/15" />
              <div class="mt-4 h-5 w-3/4 rounded bg-slate-200" />
              <div class="mt-2 h-3.5 w-full rounded bg-slate-100" />
              <div class="mt-2 h-3.5 w-2/3 rounded bg-slate-100" />
            </div>
          </div>
        </div>
        <ErrorState
          v-else-if="loadErrorMessage"
          :message="loadErrorMessage"
          :status="loadErrorStatus"
          retryable
          @retry="getReport"
        />
        <template v-else>
        <ErrorState
          v-if="errorMessage"
          :message="errorMessage"
          :status="errorStatus"
          compact
        />

        <!-- Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Reports</p>
              <p class="text-3xl font-extrabold text-[#1E3A4C] mt-1">{{ stats.total }}</p>
            </div>
            <div class="w-11 h-11 rounded-2xl bg-[#60C1E5]/15 text-[#1B7FA6] flex items-center justify-center">
              <Icon icon="akar-icons:file" class="text-xl" />
            </div>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Lost Items</p>
              <p class="text-3xl font-extrabold text-rose-500 mt-1">{{ stats.lost }}</p>
            </div>
            <div class="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
              <Icon icon="akar-icons:search" class="text-xl" />
            </div>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Found Items</p>
              <p class="text-3xl font-extrabold text-[#1B7FA6] mt-1">{{ stats.found }}</p>
            </div>
            <div class="w-11 h-11 rounded-2xl bg-[#EDDA5E]/30 text-[#1E3A4C] flex items-center justify-center">
              <Icon icon="akar-icons:check" class="text-xl" />
            </div>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-2xs">
            <button
              v-for="status in statuses"
              :key="status"
              @click="activeStatus = status"
              :class="
                activeStatus === status
                  ? 'bg-[#60C1E5] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#1E3A4C]'
              "
              class="px-5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              {{ status }}
            </button>
          </div>

          <p class="text-xs sm:text-sm text-slate-500 font-medium">
            Showing <span class="font-bold text-[#1E3A4C]">{{ filteredReports.length }}</span>
            {{ filteredReports.length === 1 ? 'report' : 'reports' }}
          </p>
        </div>

        <!-- Empty State -->
        <div
          v-if="filteredReports.length === 0"
          class="bg-white rounded-3xl p-12 text-center border border-[#60C1E5]/30 flex flex-col items-center gap-3"
        >
          <div class="w-12 h-12 rounded-full bg-[#60C1E5]/15 text-[#1B7FA6] flex items-center justify-center">
            <Icon icon="akar-icons:file" class="text-xl" />
          </div>
          <h3 class="font-bold text-lg text-[#1E3A4C]">No reports in this filter</h3>
          <p class="text-sm text-slate-500 max-w-md">
            You haven't created any report with this status yet, or you can create a new one now.
          </p>
          <button
            v-if="isAuthenticated"
            @click="goToCreate"
            class="mt-2 px-7 py-2.5 rounded-full bg-[#EDDA5E] text-slate-900 font-bold text-xs hover:bg-[#e3ce46] transition cursor-pointer"
          >
            + Create Report
          </button>
          <router-link
            v-else
            to="/auth"
            class="mt-2 px-7 py-2.5 rounded-full bg-[#EDDA5E] text-slate-900 font-bold text-xs hover:bg-[#e3ce46] transition"
          >
            Login
          </router-link>
        </div>

        <!-- Report Cards Grid -->
        <div
          v-else
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-12"
        >
          <article
            v-for="report in filteredReports"
            :key="report.uuid"
            class="group bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#60C1E5] shadow-sm hover:shadow-lg hover:shadow-[#60C1E5]/15 transition flex flex-col gap-3.5"
          >
            <!-- Image & Badges -->
            <div
              @click="openDetail(report)"
              class="relative aspect-video w-full overflow-hidden rounded-xl bg-[#60C1E5]/10 cursor-pointer"
            >
              <img
                :src="`${baseUrl}${report.items_image}`"
                :alt="report.report_title"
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
            <div @click="openDetail(report)" class="flex flex-col gap-1.5 flex-1 cursor-pointer">
              <div class="flex items-start justify-between gap-2">
                <h2 class="font-bold text-lg text-[#1E3A4C] line-clamp-1 group-hover:text-[#1B7FA6] transition">
                  {{ report.report_title }}
                </h2>
              </div>
              <p class="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                {{ report.report_description }}
              </p>

              <div
                v-if="report.reward"
                class="mt-1 inline-flex items-center gap-1.5 w-fit px-2.5 py-0.5 rounded-lg bg-[#EDDA5E]/25 text-[#1E3A4C] text-xs font-semibold"
              >
                <Icon icon="akar-icons:gift" class="text-[#D4B82A]" />
                <span>Reward: {{ report.reward }}</span>
              </div>
            </div>

            <!-- Metadata -->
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

            <!-- Action Buttons -->
            <div class="pt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                @click="goToEdit(report.uuid)"
                class="flex-1 py-2 px-3 rounded-xl bg-[#EDDA5E]/40 hover:bg-[#EDDA5E]/60 text-slate-800 font-bold text-xs transition cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                @click="toggleStatus(report)"
                class="flex-1 py-2 px-3 rounded-xl bg-[#60C1E5]/15 hover:bg-[#60C1E5]/25 text-[#1B7FA6] font-bold text-xs transition cursor-pointer"
              >
                Switch to {{ report.status === 'lost' ? 'Found' : 'Lost' }}
              </button>
              <button
                type="button"
                @click="deleteReport(report.uuid)"
                aria-label="Delete report"
                class="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition cursor-pointer"
              >
                <Icon icon="akar-icons:trash-can" class="text-base" />
              </button>
            </div>
          </article>
        </div>
        </template>
      </div>
    </section>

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
            :src="`${baseUrl}${selectedReport.items_image}`"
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
                selectedReport.status === 'Lost'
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