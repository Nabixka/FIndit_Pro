import { API_BASE_URL } from '../services/api'

const IMAGE_DIRECTORY = import.meta.env.VITE_IMAGE_DIRECTORY

export function getImageUrl(imagePath, fallback = '') {
  if(!imagePath){
    return fallback
  }

  const path = String(imagePath)
  if(/^https?:\/\//i.test(path)){
    return path
  }

  if(IMAGE_DIRECTORY === 'cloudinary'){
    return path
  }

  return `${API_BASE_URL.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}
