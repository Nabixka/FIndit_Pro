<script setup>
import { computed } from 'vue'
import { Icon } from '@iconify/vue'

const props = defineProps({
  message: {
    type: String,
    required: true,
  },
  status: {
    type: Number,
    default: null,
  },
  icon: {
    type: String,
    default: '',
  },
  compact: {
    type: Boolean,
    default: false,
  },
  retryable: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['retry'])

const icon = computed(() => {
  if(props.icon){
    return props.icon
  }
  if(props.status === 0){
    return 'material-symbols:wifi-off-rounded'
  }
  if(props.status === 401){
    return 'material-symbols:lock-outline-rounded'
  }
  if(props.status === 403){
    return 'material-symbols:shield-lock-outline-rounded'
  }
  if(props.status === 404){
    return 'material-symbols:search-off-rounded'
  }
  if(props.status >= 500){
    return 'material-symbols:dns-rounded'
  }
  return 'material-symbols:error-outline-rounded'
})
</script>

<template>
  <div
    role="alert"
    :class="
      compact
        ? 'flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-700'
        : 'flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-xs'
    "
  >
    <span
      aria-hidden="true"
      :class="
        compact
          ? 'flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600'
          : 'mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-[#60C1E5]/15 text-[#1B7FA6]'
      "
    >
      <Icon :icon="icon" :class="compact ? 'text-2xl' : 'text-6xl'" />
    </span>
    <div :class="compact ? 'min-w-0 flex-1 text-sm font-medium' : 'flex flex-col items-center'">
      <p :class="compact ? '' : 'max-w-lg text-base font-bold text-[#1E3A4C]'">
        {{ message }}
      </p>
      <button
        v-if="retryable"
        type="button"
        @click="$emit('retry')"
        class="mt-5 rounded-full bg-[#EDDA5E] px-6 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-[#e3ce46]"
      >
        Try again
      </button>
    </div>
  </div>
</template>
