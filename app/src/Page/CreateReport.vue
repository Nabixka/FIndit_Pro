<script setup>
import { Icon } from '@iconify/vue'
import { onBeforeUnmount, onMounted, reactive, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '../services/api'
import LocationMap from '../components/LocationMap.vue'
import ErrorState from '../components/ErrorState.vue'
import { getApiErrorMessage, getApiErrorStatus } from '../utils/api-error'

const router = useRouter()
const route = useRoute()
const isEditing = computed(() => Boolean(route.params.uuid))
const returnPath = computed(() => route.path.startsWith('/admin/') ? '/admin/reports' : '/my-report')
const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/'

const isSubmitting = ref(false)
const isLoadingReport = ref(false)
const errorMessage = ref('')
const errorStatus = ref(null)
const loadErrorMessage = ref('')
const loadErrorStatus = ref(null)
const successMessage = ref('')
const imagePreview = ref('')
const existingImageUrl = ref('')

const getImageSrc = (imagePath) => {
  if(!imagePath){
    return ''
  }
  if(/^https?:\/\//i.test(imagePath)){
    return imagePath
  }
  return `${baseUrl.replace(/\/+$/, '')}/${String(imagePath).replace(/^\/+/, '')}`
}

const form = reactive({
  report_title: '',
  report_description: '',
  location: '',
  latitude: null,
  longitude: null,
  status: 'lost',
  category: 'Items',
  reward: '',
  items_time: '',
  items_image: null,
})

const categoryOptions = ['Animal', 'Person', 'Items', 'Other']
const statusOptions = [
  { label: 'Lost (Hilang)', value: 'lost' },
  { label: 'Found (Ditemukan)', value: 'found' },
]

const toDateTimeLocal = (value) => {
  if(!value){
    return ''
  }

  const date = new Date(value)
  if(Number.isNaN(date.getTime())){
    return ''
  }

  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return localDate.toISOString().slice(0, 16)
}

const loadReport = async () => {
  if(!isEditing.value){
    return
  }

  isLoadingReport.value = true
  loadErrorMessage.value = ''
  loadErrorStatus.value = null
  try{
    const { data } = await api.get(`/report-items/${encodeURIComponent(route.params.uuid)}`)
    const report = data?.data
    if(!report){
      throw new Error('The report could not be found.')
    }

    form.report_title = report.report_title ?? ''
    form.report_description = report.report_description ?? ''
    form.location = report.location ?? ''
    form.latitude = report.latitude == null ? null : Number(report.latitude)
    form.longitude = report.longitude == null ? null : Number(report.longitude)
    form.status = report.status?.toLowerCase() ?? 'lost'
    form.category =
      categoryOptions.find((category) => category.toLowerCase() === report.category?.toLowerCase()) ??
      'Items'
    form.reward = report.reward ?? ''
    form.items_time = toDateTimeLocal(report.items_time)
    existingImageUrl.value = getImageSrc(report.items_image)
  } catch(error){
    loadErrorMessage.value = getApiErrorMessage(error, 'Unable to load the report for editing.')
    loadErrorStatus.value = getApiErrorStatus(error)
  }
  finally{
    isLoadingReport.value = false
  }
}

const handleImageChange = (event) => {
  const file = event.target.files?.[0] || null
  if(imagePreview.value){
    URL.revokeObjectURL(imagePreview.value)
  }

  form.items_image = file
  imagePreview.value = file ? URL.createObjectURL(file) : ''
}

const clearImage = () => {
  if(imagePreview.value){
    URL.revokeObjectURL(imagePreview.value)
  }
  form.items_image = null
  imagePreview.value = ''
}

const handleLocationSelect = ({ latitude, longitude, location }) => {
  form.latitude = latitude
  form.longitude = longitude
  if(location){
    form.location = location
  }
}

const handleSubmit = async () => {
  errorMessage.value = ''
  errorStatus.value = null
  successMessage.value = ''

  if(
    !form.report_title.trim() ||
    !form.location.trim() ||
    !form.items_time ||
    form.latitude === null ||
    form.longitude === null
  ){
    errorMessage.value = 'Report title, location, map point, and date and time are required.'
    return
  }

  isSubmitting.value = true
  try{
    const payload = new FormData()
    payload.append('report_title', form.report_title.trim())
    payload.append('report_description', form.report_description.trim())
    payload.append('location', form.location.trim())
    payload.append('latitude', String(form.latitude))
    payload.append('longitude', String(form.longitude))
    payload.append('status', form.status)
    payload.append('category', form.category)
    payload.append('reward', form.reward.trim())
    payload.append('items_time', new Date(form.items_time).toISOString())

    if(form.items_image){
      payload.append('items_image', form.items_image)
    }

    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
    if(isEditing.value){
      await api.put(`/report-items/${encodeURIComponent(route.params.uuid)}`, payload, config)
    }
    else{
      await api.post('/report-items', payload, config)
    }

    successMessage.value = isEditing.value
      ? 'Report updated successfully!'
      : 'Report submitted successfully!'
    router.push(isEditing.value ? returnPath.value : '/report-items')
  } catch(err){
    errorMessage.value = getApiErrorMessage(
      err,
      'Unable to submit the report. Please review your information.'
    )
    errorStatus.value = getApiErrorStatus(err)
  }
  finally{
    isSubmitting.value = false
  }
}

onBeforeUnmount(() => {
  if(imagePreview.value){
    URL.revokeObjectURL(imagePreview.value)
  }
})

onMounted(loadReport)
</script>

<template>
  <div class="w-full min-h-screen pt-20 pb-16 px-4 sm:px-8 lg:px-16 bg-[#F7FBFD] text-slate-800">
    <div class="max-w-3xl mx-auto flex flex-col gap-8">
      <!-- Header -->
      <div class="flex flex-col gap-2">
        <button
          type="button"
          @click="router.back()"
          class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1B7FA6] hover:underline w-fit cursor-pointer"
        >
          <Icon icon="akar-icons:arrow-left" />
          <span>Back</span>
        </button>
        <h1 class="font-extrabold text-3xl sm:text-4xl text-[#1E3A4C]">
          {{ isEditing ? 'Edit' : 'Create' }} <span class="text-[#D4B82A]">Report</span>
        </h1>
        <p class="text-sm sm:text-base text-slate-600">
          {{
            isEditing
              ? 'Update your report details.'
              : 'Fill in the item details below to post a lost or found report to the community.'
          }}
        </p>
      </div>

      <div
        v-if="isLoadingReport"
        role="status"
        aria-label="Loading report"
        class="animate-pulse rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8"
      >
        <div class="mb-6 h-7 w-48 rounded bg-slate-200" />
        <div class="grid gap-5">
          <div v-for="n in 4" :key="n">
            <div class="mb-2 h-4 w-28 rounded bg-slate-200" />
            <div class="h-11 w-full rounded-xl bg-slate-100" />
          </div>
          <div>
            <div class="mb-2 h-4 w-36 rounded bg-slate-200" />
            <div class="h-64 w-full rounded-xl bg-slate-100" />
          </div>
          <div>
            <div class="mb-2 h-4 w-24 rounded bg-slate-200" />
            <div class="h-32 w-full rounded-xl bg-slate-100" />
          </div>
        </div>
      </div>
      <ErrorState
        v-else-if="loadErrorMessage"
        :message="loadErrorMessage"
        :status="loadErrorStatus"
        retryable
        @retry="loadReport"
      />

      <!-- Form Card -->
      <form
        v-else
        @submit.prevent="handleSubmit"
        class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col gap-6"
      >
        <!-- Alert Messages -->
        <ErrorState
          v-if="errorMessage"
          :message="errorMessage"
          :status="errorStatus"
          compact
        />
        <div
          v-if="successMessage"
          class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-medium"
        >
          {{ successMessage }}
        </div>

        <!-- Status Toggle (lost / found) -->
        <div class="flex flex-col gap-2">
          <label class="text-xs font-bold uppercase tracking-wider text-[#1E3A4C]">
            Report Status
          </label>
          <div class="grid grid-cols-2 gap-3 bg-[#F7FBFD] p-1.5 rounded-2xl border border-slate-200">
            <button
              v-for="item in statusOptions"
              :key="item.value"
              type="button"
              @click="form.status = item.value"
              :class="
                form.status === item.value
                  ? 'bg-[#60C1E5] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#1E3A4C]'
              "
              class="py-2.5 rounded-xl text-sm font-bold transition cursor-pointer"
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <!-- Title & Category -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="md:col-span-2 flex flex-col gap-1.5">
            <label for="report_title" class="text-sm font-bold text-[#1E3A4C]">
              Report Title <span class="text-rose-500">*</span>
            </label>
            <input
              id="report_title"
              v-model="form.report_title"
              type="text"
              required
              placeholder="Example: Brown leather wallet or white Persian cat"
              class="w-full px-4 py-2.5 rounded-xl bg-[#F7FBFD] border border-slate-200 text-sm focus:outline-none focus:border-[#60C1E5] transition"
            />
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="category" class="text-sm font-bold text-[#1E3A4C]">
              Category <span class="text-rose-500">*</span>
            </label>
            <select
              id="category"
              v-model="form.category"
              class="w-full px-4 py-2.5 rounded-xl bg-[#F7FBFD] border border-slate-200 text-sm focus:outline-none focus:border-[#60C1E5] transition cursor-pointer"
            >
              <option v-for="cat in categoryOptions" :key="cat" :value="cat">
                {{ cat }}
              </option>
            </select>
          </div>
        </div>

        <!-- Description -->
        <div class="flex flex-col gap-1.5">
          <label for="report_description" class="text-sm font-bold text-[#1E3A4C]">
            Description
          </label>
          <textarea
            id="report_description"
            v-model="form.report_description"
            rows="4"
            placeholder="Describe identifying features, color, brand, or condition..."
            class="w-full px-4 py-2.5 rounded-xl bg-[#F7FBFD] border border-slate-200 text-sm focus:outline-none focus:border-[#60C1E5] transition resize-y"
          />
        </div>

        <!-- Location & Items Time -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col gap-1.5">
            <label for="location" class="text-sm font-bold text-[#1E3A4C]">
              Location <span class="text-rose-500">*</span>
            </label>
            <div class="relative">
              <Icon
                icon="akar-icons:location"
                class="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#60C1E5] text-base"
              />
              <input
                id="location"
                v-model="form.location"
                type="text"
                required
                placeholder="Example: Sudirman Station, Jakarta"
                class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F7FBFD] border border-slate-200 text-sm focus:outline-none focus:border-[#60C1E5] transition"
              />
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="items_time" class="text-sm font-bold text-[#1E3A4C]">
              Date &amp; Time <span class="text-rose-500">*</span>
            </label>
            <input
              id="items_time"
              v-model="form.items_time"
              type="datetime-local"
              required
              class="w-full px-4 py-2.5 rounded-xl bg-[#F7FBFD] border border-slate-200 text-sm focus:outline-none focus:border-[#60C1E5] transition"
            />
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <div>
            <label class="text-sm font-bold text-[#1E3A4C]">
              Choose a point on the map <span class="text-rose-500">*</span>
            </label>
            <p class="mt-1 text-xs text-slate-500">
              Click the map to mark where it happened. Pan or zoom to find the exact location.
            </p>
          </div>
          <LocationMap
            :latitude="form.latitude"
            :longitude="form.longitude"
            selectable
            @select="handleLocationSelect"
          />
          <p v-if="form.latitude !== null" class="text-xs text-[#1B7FA6]" aria-live="polite">
            Selected coordinates: {{ form.latitude.toFixed(5) }}, {{ form.longitude.toFixed(5) }}
          </p>
          <p v-else class="text-xs text-slate-500">No map point selected yet.</p>
        </div>

        <!-- Reward -->
        <div class="flex flex-col gap-1.5">
          <label for="reward" class="text-sm font-bold text-[#1E3A4C]">
            Reward <span class="text-xs font-normal text-slate-400">(Optional)</span>
          </label>
          <input
            id="reward"
            v-model="form.reward"
            type="text"
            placeholder="Example: Rp100,000 or a treat for a cat"
            class="w-full px-4 py-2.5 rounded-xl bg-[#F7FBFD] border border-slate-200 text-sm focus:outline-none focus:border-[#60C1E5] transition"
          />
        </div>

        <!-- Image Upload (items_image) -->
        <div class="flex flex-col gap-2">
          <label class="text-sm font-bold text-[#1E3A4C]">
            Item Photo
          </label>

          <div
            v-if="!imagePreview && !existingImageUrl"
            class="relative rounded-2xl border-2 border-dashed border-[#60C1E5]/50 hover:border-[#60C1E5] bg-[#F7FBFD] p-6 text-center transition"
          >
            <input
              type="file"
              accept="image/*"
              @change="handleImageChange"
              class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div class="flex flex-col items-center gap-2 pointer-events-none">
              <div
                class="w-11 h-11 rounded-full bg-[#60C1E5]/15 text-[#1B7FA6] flex items-center justify-center"
              >
                <Icon icon="akar-icons:image" class="text-xl" />
              </div>
              <p class="text-sm font-semibold text-[#1E3A4C]">
                Click to choose a photo or drag a file here
              </p>
              <p class="text-xs text-slate-500">PNG, JPG, or WEBP (maximum size depends on the server)</p>
            </div>
          </div>

          <div
            v-else
            class="relative aspect-video w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
          >
            <img :src="imagePreview || existingImageUrl" alt="Report photo preview" class="w-full h-full object-cover" />
            <button
              v-if="imagePreview"
              type="button"
              @click="clearImage"
              class="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-white/90 hover:bg-white text-xs font-bold text-rose-600 shadow-sm cursor-pointer"
            >
              Remove Photo
            </button>
            <label
              v-else
              class="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <input
                type="file"
                accept="image/*"
                @change="handleImageChange"
                class="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
              />
              Replace photo
            </label>
          </div>
        </div>

        <!-- Submit Actions -->
        <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            @click="router.push(isEditing ? returnPath : '/report-items')"
            class="px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="isSubmitting"
            class="px-9 py-3 rounded-full bg-[#EDDA5E] hover:bg-[#e3ce46] disabled:opacity-60 text-slate-900 font-bold text-sm transition shadow-md shadow-[#EDDA5E]/40 cursor-pointer"
          >
            {{ isSubmitting ? (isEditing ? 'Saving...' : 'Submitting...') : (isEditing ? 'Save Changes' : 'Publish Report') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>