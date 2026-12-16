export const getApiErrorStatus = (error) => {
  if(Number.isInteger(error?.response?.status)){
    return error.response.status
  }
  if(!error?.response && (error?.request || error?.code === 'ERR_NETWORK')){
    return 0
  }
  return null
}

export const getApiErrorMessage = (error, fallback) => {
  const status = error?.response?.status
  const serverMessage = error?.response?.data?.message

  if(status === 401){
    return 'Sesi login berakhir. Silakan login kembali.'
  }
  if(status === 403){
    return 'Anda tidak memiliki izin untuk melakukan tindakan ini.'
  }
  if(status === 429){
    return 'Terlalu banyak permintaan. Silakan coba beberapa saat lagi.'
  }
  if(status >= 500){
    return 'Server sedang mengalami gangguan. Silakan coba beberapa saat lagi.'
  }

  if(typeof serverMessage === 'string' && serverMessage.trim()){
    return serverMessage
  }
  if(!error?.response && (error?.request || error?.code === 'ERR_NETWORK')){
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'
  }
  if(error instanceof Error && !error?.response && error.message){
    return error.message
  }

  return fallback
}
