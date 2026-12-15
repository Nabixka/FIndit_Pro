import { ref } from 'vue'

const ACCESS_TOKEN_KEY = 'access_token'

export const isAuthenticated = ref(Boolean(localStorage.getItem(ACCESS_TOKEN_KEY)))

export const setAccessToken = (token) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token)
  isAuthenticated.value = Boolean(token)
}

export const clearAccessToken = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  isAuthenticated.value = false
}

window.addEventListener('storage', (event) => {
  if (event.key === ACCESS_TOKEN_KEY || event.key === null) {
    isAuthenticated.value = Boolean(localStorage.getItem(ACCESS_TOKEN_KEY))
  }
})
