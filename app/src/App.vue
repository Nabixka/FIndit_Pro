<script setup lang="ts">
import { useRoute } from 'vue-router';
import Footer from './components/Footer.vue';
import Navbar from './components/Navbar.vue';

const route = useRoute()
</script>

<script setup></script>

<template>
  <div class="flex flex-col items-center justify-center">
    <Navbar  v-if="route.meta.navfoot"/>
    <RouterView></RouterView>
    <Footer v-if="route.meta.navfoot"/>
  </div>
</template>