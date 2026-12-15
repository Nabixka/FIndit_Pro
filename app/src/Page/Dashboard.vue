<script setup>
import { Icon } from '@iconify/vue'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import { formatDate } from '../utils'
import LocationMap from '../components/LocationMap.vue'
import { getApiErrorMessage } from '../utils/api-error'

const listReport = ref([])
const router = useRouter()
const isLoading = ref(false)
const errorMessage = ref('')
const activeButton = ref('Semua')
const selectedReport = ref(null)
const baseUrl = import.meta.env.VITE_API_URL

const listButton = ref([
  { name: 'Semua', category: 'all' },
  { name: 'Animal', category: 'animal' },
  { name: 'Person', category: 'person' },
  { name: 'Items', category: 'items' },
])

const filteredReports = computed(() => {
  if(!Array.isArray(listReport.value)){
    return []
  }
  if(activeButton.value === 'Semua'){
    return listReport.value
  }

  return listReport.value.filter(
    (item) => item.category?.toLowerCase() === activeButton.value.toLowerCase()
  )
})

const getReport = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try{
    const res = await api('/report-items')
    if(!Array.isArray(res.data?.data)){
      throw new Error('Format data laporan dari server tidak valid.')
    }
    listReport.value = res.data.data
  } catch(err){
    console.error('Gagal memuat laporan:', err)
    errorMessage.value = getApiErrorMessage(err, 'Gagal memuat laporan. Silakan coba lagi.')
  }
  finally{
    isLoading.value = false
  }
}

const selectFilter = (btn) => {
  activeButton.value = btn.name
}

const openDetail = (report) => {
  selectedReport.value = report
}

const closeDetail = () => {
  selectedReport.value = null
}

const goToBrowse = () => {
  router.push('/report-items')
}

onMounted(() => {
  getReport()
})
</script>

<template>
  <div class="w-full bg-[#F7FBFD] text-slate-800">
    <!-- Landing -->
    <section
      class="relative min-h-screen flex flex-col justify-center items-center px-6 py-16 overflow-hidden bg-linear-to-br from-[#60C1E5]/15 via-[#F7FBFD] to-[#EDDA5E]/20"
    >
      <div
        class="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#60C1E5]/20 blur-3xl"
      />
      <div
        class="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#EDDA5E]/30 blur-3xl"
      />

      <div class="relative z-10 max-w-xl w-full flex items-center flex-col gap-5 text-center">
        <span
          class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide bg-[#60C1E5]/15 text-[#1B7FA6] border border-[#60C1E5]/40"
        >
          Lost &amp; Found Community
        </span>

        <h1 class="font-extrabold text-6xl sm:text-7xl tracking-tight text-[#1E3A4C]">
          Find<span class="text-[#D4B82A]">It</span>
        </h1>

        <p class="text-slate-600 font-medium text-base sm:text-lg leading-relaxed max-w-lg">
          Lost something valuable or found an item left behind? Easily report, search, and reconnect
          lost belongings with their rightful owners in just a few clicks.
        </p>

        <div class="mt-3 flex flex-wrap items-center justify-center gap-4">
          <button
            @click="goToBrowse"
            class="px-10 py-3.5 font-semibold text-slate-900 rounded-full bg-[#EDDA5E] hover:bg-[#e3ce46] active:scale-[0.99] transition shadow-md shadow-[#EDDA5E]/40 cursor-pointer"
          >
            Find My Items
          </button>

          <a
            href="#recent-reports"
            class="px-7 py-3.5 font-semibold text-[#1B7FA6] bg-white hover:bg-[#60C1E5]/10 rounded-full border border-[#60C1E5]/50 transition cursor-pointer"
          >
            Recent Reports
          </a>
        </div>
      </div>
    </section>

    <!-- Preview -->
    <section id="recent-reports" class="min-h-screen py-16 px-6 sm:px-12 lg:px-20">
      <div class="max-w-6xl mx-auto flex flex-col justify-center items-center gap-10">
        <!-- Title -->
        <div class="flex flex-col items-center gap-2 text-center">
          <span class="text-xs font-bold uppercase tracking-widest text-[#1B7FA6]">
            Live Updates
          </span>
          <h2 class="font-bold text-3xl sm:text-4xl text-[#1E3A4C]">
            Recent Report Near Your Distance
          </h2>
          <div class="h-1.5 w-20 rounded-full bg-linear-to-r from-[#60C1E5] to-[#EDDA5E] mt-1" />
        </div>

        <main class="w-full flex flex-col gap-8 items-center">
          <!-- Button Filter -->
          <div class="flex flex-wrap justify-center gap-3">
            <button
              v-for="btn in listButton"
              :key="btn.name"
              @click="selectFilter(btn)"
              :class="
                btn.name === activeButton
                  ? 'bg-[#60C1E5] text-white shadow-md shadow-[#60C1E5]/30 border-[#60C1E5]'
                  : 'bg-white text-slate-700 hover:bg-[#EDDA5E]/25 hover:border-[#EDDA5E] border-slate-200'
              "
              class="px-6 py-2 rounded-full font-semibold text-sm border transition cursor-pointer"
            >
              {{ btn.name }}
            </button>
          </div>

          <!-- Loading State -->
          <div v-if="isLoading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            <div
              v-for="n in 3"
              :key="n"
              class="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm animate-pulse flex flex-col gap-3.5"
            >
              <div class="aspect-video w-full rounded-xl bg-[#60C1E5]/15" />
              <div class="h-5 w-3/4 rounded bg-slate-200" />
              <div class="h-3.5 w-full rounded bg-slate-100" />
              <div class="h-3.5 w-2/3 rounded bg-slate-100" />
            </div>
          </div>

          <div
            v-else-if="errorMessage"
            role="alert"
            class="w-full max-w-md rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center"
          >
            <p class="font-semibold text-rose-700">{{ errorMessage }}</p>
            <button
              type="button"
              @click="getReport"
              class="mt-4 rounded-full bg-[#EDDA5E] px-6 py-2 text-sm font-bold text-slate-900 hover:bg-[#e3ce46]"
            >
              Coba lagi
            </button>
          </div>

          <!-- Empty State -->
          <div
            v-else-if="filteredReports.length === 0"
            class="w-full max-w-md bg-white rounded-2xl p-8 text-center border border-[#60C1E5]/30 shadow-sm flex flex-col items-center gap-2"
          >
            <p class="font-semibold text-[#1E3A4C]">Belum ada laporan untuk kategori ini</p>
            <p class="text-sm text-slate-500">
              Coba pilih filter lain atau periksa kembali beberapa saat lagi.
            </p>
          </div>

          <!-- List Report (Konsisten dengan report-items) -->
          <div
            v-else
            class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full"
          >
            <article
              v-for="report in filteredReports"
              :key="report.id ?? report.report_title"
              @click="openDetail(report)"
              class="group bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#60C1E5] shadow-sm hover:shadow-lg hover:shadow-[#60C1E5]/15 transition flex flex-col gap-3.5 cursor-pointer"
            >
              <div class="relative aspect-video w-full overflow-hidden rounded-xl bg-[#60C1E5]/10">
                <img
                  :src="`${baseUrl}${report.items_image}`"
                  :alt="report.report_title"
                  class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span
                  v-if="report.category"
                  class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#EDDA5E] text-slate-900 shadow-xs"
                >
                  {{ report.category }}
                </span>
                <span
                  v-if="report.status"
                  :class="
                    report.status?.toLowerCase() === 'lost'
                      ? 'bg-rose-500 text-white'
                      : 'bg-[#1E3A4C] text-[#EDDA5E]'
                  "
                  class="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase shadow-xs"
                >
                  {{ report.status }}
                </span>
              </div>

              <div class="flex flex-col gap-1.5 flex-1">
                <h3 class="font-bold text-lg text-[#1E3A4C] line-clamp-1 group-hover:text-[#1B7FA6] transition">
                  {{ report.report_title }}
                </h3>
                <p class="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {{ report.report_description }}
                </p>
              </div>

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
        </main>
      </div>
    </section>

    <!-- Detail Modal -->
    <div
      v-if="selectedReport"
      @click.self="closeDetail"
      class="fixed inset-0 z-10001 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        class="bg-white overscroll-y-none rounded-3xl max-h-[90vh] max-w-lg w-full overflow-y-auto shadow-2xl border border-slate-200"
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
            <span
              v-if="selectedReport.category"
              class="px-3 py-1 rounded-full text-xs font-bold bg-[#EDDA5E] text-slate-900"
            >
              {{ selectedReport.category }}
            </span>
            <span
              v-if="selectedReport.status"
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
            <div v-if="selectedReport.reporter_name" class="flex items-center gap-2.5 text-slate-700">
              <Icon icon="akar-icons:person" class="text-[#1B7FA6] text-base shrink-0" />
              <span><strong>Reported by:</strong> {{ selectedReport.reporter_name }}</span>
            </div>
          </div>

          <section>
            <h4 class="mb-2 text-sm font-bold text-[#1E3A4C]">Lokasi di peta</h4>
            <LocationMap
              v-if="selectedReport.latitude != null && selectedReport.longitude != null"
              :latitude="selectedReport.latitude"
              :longitude="selectedReport.longitude"
              show-distance
            />
            <p v-else class="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              Peta belum tersedia untuk laporan ini.
            </p>
          </section>

          <div class="flex items-center justify-between gap-3 pt-1">
            <a
              v-if="selectedReport.contact"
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