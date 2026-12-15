<script setup>
import { Icon } from '@iconify/vue'
import { isAuthenticated } from '../services/auth-state'

const currentYear = new Date().getFullYear()

const quickLinks = [
  { name: 'Home', path: '/' },
  { name: 'Lost & Found', path: '/report-items' },
  { name: 'About Us', path: '/about' },
]

const categories = [
  { name: 'Semua Laporan', path: '/report-items' },
  { name: 'Animal', path: '/report-items' },
    { name: 'Person', path: '/report-items' },
    { name: 'Items', path: '/report-items' },
]
</script>

<template>
  <footer class="bg-[#1E3A4C] text-slate-200 border-t-4 border-[#EDDA5E] w-full">
    <div class="max-w-7xl mx-auto px-5 sm:px-10 lg:px-15 py-12 sm:py-14">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <!-- Brand & Deskripsi -->
        <div class="flex flex-col gap-4 lg:col-span-2">
          <router-link to="/" class="font-extrabold text-3xl tracking-tight text-white w-fit">
            Find<span class="text-[#EDDA5E]">It</span>
          </router-link>
          <p class="text-sm text-slate-300 leading-relaxed max-w-md">
            A community-driven lost &amp; found platform helping people report missing belongings,
            browse found items, and reunite valuables with their rightful owners.
          </p>
          <div class="flex items-center gap-3 pt-1">
            <a
              href="#"
              aria-label="Instagram"
              class="w-9 h-9 rounded-full bg-white/10 hover:bg-[#60C1E5] text-white flex items-center justify-center transition"
            >
              <Icon icon="akar-icons:instagram-fill" class="text-base" />
            </a>
            <a
              href="#"
              aria-label="Twitter / X"
              class="w-9 h-9 rounded-full bg-white/10 hover:bg-[#60C1E5] text-white flex items-center justify-center transition"
            >
              <Icon icon="akar-icons:twitter-fill" class="text-base" />
            </a>
            <a
              href="#"
              aria-label="Email"
              class="w-9 h-9 rounded-full bg-white/10 hover:bg-[#60C1E5] text-white flex items-center justify-center transition"
            >
              <Icon icon="akar-icons:envelope" class="text-base" />
            </a>
          </div>
        </div>

        <!-- Navigasi -->
        <div class="flex flex-col gap-3">
          <h4 class="font-bold text-sm uppercase tracking-wider text-[#EDDA5E]">
            Navigation
          </h4>
          <ul class="flex flex-col gap-2.5 text-sm">
            <li v-for="link in quickLinks" :key="link.name">
              <router-link
                :to="link.path"
                class="text-slate-300 hover:text-[#60C1E5] transition"
              >
                {{ link.name }}
              </router-link>
            </li>
            <li v-if="isAuthenticated">
              <router-link
                to="/report-items/create"
                class="text-slate-300 hover:text-[#60C1E5] transition"
              >
                Report Item
              </router-link>
            </li>
            <li v-else>
              <router-link to="/auth" class="text-slate-300 hover:text-[#60C1E5] transition">
                Login
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Kategori -->
        <div class="flex flex-col gap-3">
          <h4 class="font-bold text-sm uppercase tracking-wider text-[#EDDA5E]">
            Categories
          </h4>
          <ul class="flex flex-col gap-2.5 text-sm">
            <li v-for="cat in categories" :key="cat.name">
              <router-link
                :to="cat.path"
                class="text-slate-300 hover:text-[#60C1E5] transition"
              >
                {{ cat.name }}
              </router-link>
            </li>
          </ul>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div
        class="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-400"
      >
        <p>&copy; {{ currentYear }} FindIt. All rights reserved.</p>
        <div class="flex items-center gap-5">
          <router-link to="/privacy" class="hover:text-[#60C1E5] transition">
            Privacy Policy
          </router-link>
          <router-link to="/terms" class="hover:text-[#60C1E5] transition">
            Terms of Service
          </router-link>
        </div>
      </div>
    </div>
  </footer>
</template>