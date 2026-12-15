<script setup>
import { Icon } from '@iconify/vue'
import { useRouter } from 'vue-router'
import { isAuthenticated } from '../services/auth-state'

const router = useRouter()

const values = [
  {
    icon: 'akar-icons:shield',
    title: 'Trust & Safety',
    description:
      'Every report is structured clearly so owners and finders can verify item details safely before meeting.',
  },
  {
    icon: 'akar-icons:people-group',
    title: 'Community First',
    description:
      'Built on everyday honesty—connecting neighbors, commuters, and campuses to help each other out.',
  },
  {
    icon: 'akar-icons:search',
    title: 'Fast & Organized',
    description:
      'Filter by category, location, and time so lost valuables are easier to spot in seconds.',
  },
]

const steps = [
  {
    step: '01',
    title: 'Post a Report',
    description:
      'Share details of the lost or found item, including photos, category, location, and approximate time.',
  },
  {
    step: '02',
    title: 'Search & Match',
    description:
      'Browse recent reports near your area using category filters to spot matching belongings quickly.',
  },
  {
    step: '03',
    title: 'Reconnect Safely',
    description:
      'Reach out through the report contact details, verify ownership, and bring the item back home.',
  },
]

const goToReport = () => {
  router.push('/report-items/create')
}

const goToBrowse = () => {
  router.push('/report-items')
}
</script>

<template>
  <div class="w-full pt-16 bg-[#F7FBFD] text-slate-800">
    <!-- Hero Section -->
    <section
      class="relative py-20 sm:py-24 px-6 sm:px-12 overflow-hidden bg-linear-to-br from-[#60C1E5]/15 via-[#F7FBFD] to-[#EDDA5E]/20"
    >
      <div
        class="pointer-events-none absolute -top-20 right-10 h-64 w-64 rounded-full bg-[#60C1E5]/20 blur-3xl"
      />
      <div
        class="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-[#EDDA5E]/25 blur-3xl"
      />

      <div class="relative z-10 max-w-3xl mx-auto text-center flex flex-col items-center gap-4">
        <span
          class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide bg-[#60C1E5]/15 text-[#1B7FA6] border border-[#60C1E5]/40"
        >
          About FindIt
        </span>

        <h1 class="font-extrabold text-4xl sm:text-5xl tracking-tight text-[#1E3A4C] leading-tight">
          Helping Lost Things Find Their Way <span class="text-[#D4B82A]">Home</span>
        </h1>

        <p class="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
          FindIt was created with a simple belief: losing something important shouldn't mean losing
          hope. We bridge the gap between people who lose belongings and kind strangers who find
          them.
        </p>
      </div>
    </section>

    <!-- Mission & Values -->
    <section class="py-16 sm:py-20 px-6 sm:px-12 lg:px-20">
      <div class="max-w-6xl mx-auto flex flex-col gap-12">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div class="flex flex-col gap-4">
            <span class="text-xs font-bold uppercase tracking-widest text-[#1B7FA6]">
              Our Mission
            </span>
            <h2 class="font-bold text-3xl sm:text-4xl text-[#1E3A4C] leading-snug">
              Turning Scattered Lost &amp; Found Notes Into One Reliable Hub
            </h2>
            <p class="text-slate-600 leading-relaxed">
              Every day, wallets, keys, pets, and personal documents go missing in public spaces.
              Information is often scattered across random social media posts or bulletin boards
              where owners rarely see it in time.
            </p>
            <p class="text-slate-600 leading-relaxed">
              FindIt organizes lost and found reports by category, location, and timestamp—making it
              effortless for anyone to report an item or search nearby sightings in one place.
            </p>
          </div>

          <!-- Highlight Card -->
          <div
            class="bg-white rounded-3xl p-8 border border-[#60C1E5]/30 shadow-md shadow-[#60C1E5]/10 flex flex-col gap-6"
          >
            <div class="flex items-center gap-4">
              <div
                class="w-12 h-12 rounded-2xl bg-[#EDDA5E] text-slate-900 flex items-center justify-center shrink-0"
              >
                <Icon icon="akar-icons:heart" class="text-2xl" />
              </div>
              <div>
                <h3 class="font-bold text-lg text-[#1E3A4C]">Simple, Open &amp; Accessible</h3>
                <p class="text-sm text-slate-500">Designed for fast reporting on mobile &amp; desktop</p>
              </div>
            </div>

            <div class="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-center">
              <div class="p-3 rounded-2xl bg-[#F7FBFD]">
                <p class="font-extrabold text-xl sm:text-2xl text-[#1B7FA6]">3</p>
                <p class="text-xs text-slate-500 mt-0.5">Main Categories</p>
              </div>
              <div class="p-3 rounded-2xl bg-[#F7FBFD]">
                <p class="font-extrabold text-xl sm:text-2xl text-[#D4B82A]">24/7</p>
                <p class="text-xs text-slate-500 mt-0.5">Live Listings</p>
              </div>
              <div class="p-3 rounded-2xl bg-[#F7FBFD]">
                <p class="font-extrabold text-xl sm:text-2xl text-[#1E3A4C]">100%</p>
                <p class="text-xs text-slate-500 mt-0.5">Community Driven</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Core Values Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="item in values"
            :key="item.title"
            class="bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-[#60C1E5] shadow-sm transition flex flex-col gap-3"
          >
            <div
              class="w-11 h-11 rounded-xl bg-[#60C1E5]/15 text-[#1B7FA6] flex items-center justify-center"
            >
              <Icon :icon="item.icon" class="text-xl" />
            </div>
            <h3 class="font-bold text-lg text-[#1E3A4C]">{{ item.title }}</h3>
            <p class="text-sm text-slate-600 leading-relaxed">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section class="py-16 sm:py-20 px-6 sm:px-12 lg:px-20 bg-white border-y border-slate-200/70">
      <div class="max-w-6xl mx-auto flex flex-col items-center gap-12">
        <div class="text-center flex flex-col items-center gap-2">
          <span class="text-xs font-bold uppercase tracking-widest text-[#1B7FA6]">
            Simple Process
          </span>
          <h2 class="font-bold text-3xl sm:text-4xl text-[#1E3A4C]">How FindIt Works</h2>
          <div class="h-1.5 w-20 rounded-full bg-linear-to-r from-[#60C1E5] to-[#EDDA5E] mt-1" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          <div
            v-for="item in steps"
            :key="item.step"
            class="relative rounded-2xl p-6 bg-[#F7FBFD] border border-slate-200/80 flex flex-col gap-3"
          >
            <span
              class="w-10 h-10 rounded-full bg-[#EDDA5E] text-slate-900 font-extrabold text-sm flex items-center justify-center shadow-xs"
            >
              {{ item.step }}
            </span>
            <h3 class="font-bold text-lg text-[#1E3A4C]">{{ item.title }}</h3>
            <p class="text-sm text-slate-600 leading-relaxed">{{ item.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Call To Action -->
    <section class="py-16 sm:py-20 px-6 sm:px-12">
      <div
        class="max-w-4xl mx-auto rounded-3xl p-8 sm:p-12 bg-linear-to-r from-[#60C1E5] to-[#46add4] text-white text-center flex flex-col items-center gap-5 shadow-lg shadow-[#60C1E5]/25"
      >
        <h2 class="font-extrabold text-2xl sm:text-4xl tracking-tight">
          Lost Something or Found an Item?
        </h2>
        <p class="text-white/90 max-w-xl text-sm sm:text-base leading-relaxed">
          Start browsing recent reports in your area or create a new listing in less than a minute.
        </p>
        <div class="flex flex-wrap justify-center gap-4 pt-2">
          <button
            v-if="isAuthenticated"
            @click="goToReport"
            class="px-8 py-3 rounded-full bg-[#EDDA5E] text-slate-900 font-bold text-sm hover:bg-[#e3ce46] transition shadow-md cursor-pointer"
          >
            + Report an Item
          </button>
          <router-link
            v-else
            to="/auth"
            class="px-8 py-3 rounded-full bg-[#EDDA5E] text-slate-900 font-bold text-sm hover:bg-[#e3ce46] transition shadow-md"
          >
            Login
          </router-link>
          <button
            @click="goToBrowse"
            class="px-8 py-3 rounded-full bg-white text-[#1E3A4C] font-bold text-sm hover:bg-slate-100 transition cursor-pointer"
          >
            Browse Reports
          </button>
        </div>
      </div>
    </section>
  </div>
</template>