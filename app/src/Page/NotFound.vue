<template>
  <main class="flex min-h-screen w-full flex-col items-center justify-center bg-[#F7FBFD] px-6 text-center text-slate-800">
    <p class="text-sm font-bold uppercase tracking-widest text-[#1B7FA6]">404</p>
    <h1 class="mt-3 text-3xl font-extrabold text-[#1E3A4C]">Page not found</h1>
    <p class="mt-2 max-w-md text-slate-600">
      The page you are looking for does not exist or may have been moved.
    </p>
    <RouterLink
      to="/"
      class="mt-6 rounded-full bg-[#EDDA5E] px-6 py-3 text-sm font-bold text-slate-900 transition hover:bg-[#e3ce46]"
    >
      Back to home
    </RouterLink>
  </main>
</template>
