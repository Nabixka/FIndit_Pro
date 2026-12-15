<script setup>
import { ref } from 'vue'
import { Icon } from '@iconify/vue'
import { isAuthenticated } from '../services/auth-state'

const isMenuOpen = ref(false)

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Lost & Found', path: '/report-items' },
  { name: 'About us', path: '/about' },
]

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}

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