<script setup>
import L from 'leaflet'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import ErrorState from './ErrorState.vue'
import 'leaflet/dist/leaflet.css'

let lastGeocodingRequestAt = 0

const props = defineProps({
  latitude: {
    type: [Number, String],
    default: null,
  },
  longitude: {
    type: [Number, String],
    default: null,
  },
  selectable: {
    type: Boolean,
    default: false,
  },
  showDistance: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['select'])
const mapElement = ref(null)
const searchQuery = ref('')
const searchResults = ref([])
const searchError = ref('')
const isSearching = ref(false)
const isLocating = ref(false)
const distanceError = ref('')
const distanceKm = ref(null)
const distanceLabel = computed(() => {
  if(distanceKm.value === null){
    return ''
  }
  return distanceKm.value < 1
    ? `${Math.round(distanceKm.value * 1000)} m`
    : `${distanceKm.value.toFixed(2)} km`
})
let map
let marker

const getPosition = () => {
  if(
    props.latitude === null ||
    props.latitude === '' ||
    props.longitude === null ||
    props.longitude === ''
  ){
    return null
  }

  const latitude = Number(props.latitude)
  const longitude = Number(props.longitude)

  if(
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ){
    return null
  }

  return [latitude, longitude]
}

const selectPosition = (latitude, longitude, location) => {
  const position = [latitude, longitude]
  map?.setView(position, 15)
  emit('select', { latitude, longitude, location })
}

// Search for a place or coordinates
const searchLocation = async () => {
  const query = searchQuery.value.trim()
  searchError.value = ''
  searchResults.value = []

  if(!query){
    searchError.value = 'Enter a place name or coordinates first.'
    return
  }

  const coordinateMatch = query.match(
    /^\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*$/
  )
  if(coordinateMatch){
    const latitude = Number(coordinateMatch[1])
    const longitude = Number(coordinateMatch[2])
    if(latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180){
      searchError.value = 'Coordinates must be within latitude -90–90 and longitude -180–180.'
      return
    }

    selectPosition(latitude, longitude, query)
    return
  }

  isSearching.value = true
  try{
    const wait = Math.max(0, 1000 - (Date.now() - lastGeocodingRequestAt))
    if(wait > 0){
      await new Promise((resolve) => setTimeout(resolve, wait))
    }
    lastGeocodingRequestAt = Date.now()

    const params = new URLSearchParams({
      q: query,
      format: 'jsonv2',
      limit: '5',
      'accept-language': 'en',
    })
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: { Accept: 'application/json' },
    })
    if(!response.ok){
      throw new Error('The location search service is currently unavailable.')
    }

    const results = await response.json()
    searchResults.value = results
    if(results.length === 0){
      searchError.value = 'Location not found. Try another search term.'
    }
  }
  catch(error){
    searchError.value =
      error instanceof Error ? error.message : 'Location search failed. Please try again.'
  }
  finally{
    isSearching.value = false
  }
}

const chooseSearchResult = (result) => {
  const latitude = Number(result.lat)
  const longitude = Number(result.lon)
  if(
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ){
    searchError.value = 'The search result contains invalid coordinates.'
    return
  }

  searchResults.value = []
  searchQuery.value = result.display_name
  selectPosition(latitude, longitude, result.display_name)
}

// Calculate the distance from the current position
const calculateDistance = (latitude1, longitude1, latitude2, longitude2) => {
  const toRadians = (degrees) => (degrees * Math.PI) / 180
  const latitudeDelta = toRadians(latitude2 - latitude1)
  const longitudeDelta = toRadians(longitude2 - longitude1)
  const haversine = Math.min(
    1,
    Math.sin(latitudeDelta / 2) ** 2 +
      Math.cos(toRadians(latitude1)) *
        Math.cos(toRadians(latitude2)) *
        Math.sin(longitudeDelta / 2) ** 2
  )

  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
}

const showDistanceFromMe = () => {
  distanceError.value = ''
  distanceKm.value = null

  if(!navigator.geolocation){
    distanceError.value = 'This browser does not support location access.'
    return
  }

  isLocating.value = true
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      const reportPosition = getPosition()
      if(!reportPosition){
        distanceError.value = 'Report coordinates are unavailable.'
      }
      else{
        distanceKm.value = calculateDistance(
          coords.latitude,
          coords.longitude,
          reportPosition[0],
          reportPosition[1]
        )
      }
      isLocating.value = false
    },
    (error) => {
      distanceError.value =
        error.code === 1
          ? 'Location permission was denied. Allow location access to see the distance.'
          : error.code === 3
            ? 'The location request timed out. Please try again.'
            : 'Your device location could not be determined.'
      isLocating.value = false
    },
    {
      enableHighAccuracy: false,
      maximumAge: 60_000,
      timeout: 10_000,
    }
  )
}

const syncMarker = () => {
  if(!map){
    return
  }

  const position = getPosition()
  if(!position){
    marker?.remove()
    marker = null
    return
  }

  if(marker){
    marker.setLatLng(position)
  }
  else{
    marker = L.circleMarker(position, {
      radius: 9,
      color: '#1B7FA6',
      fillColor: '#60C1E5',
      fillOpacity: 1,
      weight: 3,
    }).addTo(map)
  }

  map.panTo(position)
}

onMounted(() => {
  const position = getPosition()
  map = L.map(mapElement.value, {
    scrollWheelZoom: false,
  }).setView(position || [-2.5, 118], position ? 13 : 5)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map)

  map.on('click', (event) => {
    if(!props.selectable){
      return
    }

    emit('select', {
      latitude: event.latlng.lat,
      longitude: event.latlng.lng,
    })
  })

  syncMarker()
  requestAnimationFrame(() => map?.invalidateSize())
})

watch(() => [props.latitude, props.longitude], syncMarker)

onBeforeUnmount(() => {
  map?.remove()
  map = null
})
</script>

<template>
  <div class="flex flex-col gap-3">
    <form v-if="selectable" @submit.prevent="searchLocation" class="flex gap-2">
      <input
        v-model="searchQuery"
        type="search"
        placeholder="Search for a place or enter lat, lng"
        aria-label="Search for a place or coordinates"
        class="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-[#60C1E5] focus:outline-none"
      />
      <button
        type="submit"
        :disabled="isSearching"
        class="shrink-0 rounded-xl bg-[#60C1E5] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#4eb2d7] disabled:cursor-wait disabled:opacity-60"
      >
        {{ isSearching ? 'Searching...' : 'Search' }}
      </button>
    </form>

    <p v-if="selectable" class="-mt-1 text-xs text-slate-500">
      Place search is provided by OpenStreetMap.
    </p>

    <ErrorState
      v-if="searchError"
      :message="searchError"
      icon="material-symbols:location-off-rounded"
      compact
    />

    <ul
      v-if="searchResults.length"
      class="max-h-44 overflow-y-auto rounded-xl border border-slate-200 bg-white"
      aria-label="Location search results"
    >
      <li v-for="result in searchResults" :key="result.place_id">
        <button
          type="button"
          @click="chooseSearchResult(result)"
          class="w-full border-b border-slate-100 px-4 py-3 text-left text-sm text-slate-700 transition last:border-0 hover:bg-[#60C1E5]/10"
        >
          {{ result.display_name }}
        </button>
      </li>
    </ul>

    <div
      ref="mapElement"
      class="h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
      :class="selectable ? 'cursor-crosshair' : ''"
      :aria-label="selectable ? 'Choose a location by clicking the map' : 'Report location map'"
    />

    <div v-if="showDistance" class="flex flex-col items-start gap-2">
      <button
        type="button"
        :disabled="isLocating"
        @click="showDistanceFromMe"
        class="rounded-full bg-[#EDDA5E] px-5 py-2 text-sm font-bold text-slate-900 transition hover:bg-[#e3ce46] disabled:cursor-wait disabled:opacity-60"
      >
        {{ isLocating ? 'Finding your location...' : 'Show distance from my location' }}
      </button>
      <p v-if="distanceKm !== null" role="status" class="text-sm font-semibold text-[#1B7FA6]">
        Straight-line distance: {{ distanceLabel }}
        <span class="font-normal text-slate-500">(not route distance)</span>
      </p>
      <ErrorState
        v-if="distanceError"
        :message="distanceError"
        icon="material-symbols:location-off-rounded"
        compact
      />
    </div>
  </div>
</template>
