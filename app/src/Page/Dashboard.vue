<script setup>
import { Icon } from '@iconify/vue'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api'
import { formatDate } from '../utils'

const listReport = ref([])
const router = useRouter()
const isLoading = ref(false)
const activeButton = ref('Semua')

const listButton = ref([
  { name: 'Semua', category: 'all' },
  { name: 'Animal', category: 'animal' },
  { name: 'Person', category: 'person' },
  { name: 'Items', category: 'items' },
])

const filteredReports = computed(() => {
  if (!Array.isArray(listReport.value)) return []
  if (activeButton.value === 'Semua') return listReport.value

  return listReport.value.filter(
    (item) => item.category?.toLowerCase() === activeButton.value.toLowerCase()
  )
})

const getReport = async () => {
  isLoading.value = true
  try {
    const res = await api('/report-items')
    listReport.value = res.data?.data ?? []
  } catch (err) {
    console.error('Gagal memuat laporan:', err)
    listReport.value = []
  } finally {
    isLoading.value = false
  }
}

const selectFilter = (btn) => {
  activeButton.value = btn.name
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
          <div v-if="isLoading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            <div
              v-for="n in 4"
              :key="n"
              class="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm animate-pulse flex flex-col gap-3"
            >
              <div class="aspect-video w-full rounded-xl bg-[#60C1E5]/15" />
              <div class="h-4 w-3/4 rounded bg-slate-200" />
              <div class="h-3 w-full rounded bg-slate-100" />
              <div class="h-3 w-1/2 rounded bg-slate-100" />
            </div>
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

          <!-- List Report -->
          <div
            v-else
            class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full"
          >
            <article
              v-for="report in filteredReports"
              :key="report.id ?? report.report_title"
              class="group bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#60C1E5] shadow-sm hover:shadow-lg hover:shadow-[#60C1E5]/15 transition flex flex-col gap-3.5"
            >
              <div class="relative aspect-video w-full overflow-hidden rounded-xl bg-[#60C1E5]/10">
                <img
                  :src="report.image_url || '/src/assets/vite.svg'"
                  :alt="report.report_title"
                  class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span
                  v-if="report.category"
                  class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EDDA5E] text-slate-900 shadow-xs"
                >
                  {{ report.category }}
                </span>
              </div>

              <div class="flex flex-col gap-1.5 flex-1">
                <h3 class="font-bold text-lg text-[#1E3A4C] line-clamp-1">
                  {{ report.report_title }}
                </h3>
                <p class="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {{ report.report_description }}
                </p>
              </div>

              <div class="pt-2.5 border-t border-slate-100 flex flex-col gap-1.5 text-xs text-slate-500">
                <span class="flex gap-2 items-center truncate">
                  <Icon icon="akar-icons:location" class="text-[#60C1E5] shrink-0 text-sm" />
                  <span class="truncate">{{ report.location }}</span>
                </span>
                <span class="flex gap-2 items-center">
                  <Icon icon="andrsrxn:clock-time" class="text-[#D4B82A] shrink-0 text-sm" />
                  <span>{{ formatDate(report.items_time) }}</span>
                </span>
              </div>
            </article>
          </div>
        </main>
      </div>
    </section>
  </div>
</template>