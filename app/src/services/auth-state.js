import { ref } from 'vue'

const ACCESS_TOKEN_KEY = 'access_token'

const getRoleFromToken = (token) => {
  if(!token){
    return null
  }

  try{
    const encodedPayload = token.split('.')[1]
    if(!encodedPayload){
      return null
    }
    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/')
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const bytes = Uint8Array.from(atob(paddedBase64), (character) => character.charCodeAt(0))
    const payload = JSON.parse(new TextDecoder().decode(bytes))
    return payload.role === 'admin' || payload.role === 'member' ? payload.role : null
  } catch {
    return null
  }
}

const storedToken = localStorage.getItem(ACCESS_TOKEN_KEY)
export const isAuthenticated = ref(Boolean(storedToken))
export const userRole = ref(getRoleFromToken(storedToken))

export const setAccessToken = (token) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token)
  isAuthenticated.value = Boolean(token)
  userRole.value = getRoleFromToken(token)
}

export const clearAccessToken = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  isAuthenticated.value = false
  userRole.value = null
}

window.addEventListener('storage', (event) => {
  if(event.key === ACCESS_TOKEN_KEY || event.key === null){
    const token = localStorage.getItem(ACCESS_TOKEN_KEY)
    isAuthenticated.value = Boolean(token)
    userRole.value = getRoleFromToken(token)
  }
})
