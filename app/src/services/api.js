import axios from 'axios'
import { clearAccessToken, setAccessToken } from './auth-state'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/'

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptors so Request always give token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token')
    if(token){
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Auto hit refresh-token if 401
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if(error){
      prom.reject(error)
    }
    else{
      prom.resolve(token)
    }
  })
  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    const isAuthEndpoint =
      originalRequest?.url?.includes('/auth/login') ||
      originalRequest?.url?.includes('/auth/register') ||
      originalRequest?.url?.includes('/auth/refresh-token')

    if(error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint){
      if(isRefreshing){
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`
            return api(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try{
        const res = await axios.post(
          `${API_BASE_URL}/auth/refresh-token`,
          {},
          { withCredentials: true }
        )

        const newAccessToken = res.data?.token || res.data?.access_token || res.data?.data?.token
        if(!newAccessToken){
          throw new Error('The refreshed access token was not found in the response.')
        }

        setAccessToken(newAccessToken)
        api.defaults.headers.common.Authorization = `Bearer ${newAccessToken}`
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

        processQueue(null, newAccessToken)
        return api(originalRequest)
      } catch(refreshError){
        processQueue(refreshError, null)
        clearAccessToken()
        return Promise.reject(refreshError)
      }
      finally{
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

export default api