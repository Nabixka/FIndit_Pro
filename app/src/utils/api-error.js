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
    return 'Your session has expired. Please sign in again.'
  }
  if(status === 403){
    return 'You are not authorized to perform this action.'
  }
  if(status === 429){
    return 'Too many requests. Please try again in a few moments.'
  }
  if(status >= 500){
    return 'The server is experiencing issues. Please try again shortly.'
  }

  if(typeof serverMessage === 'string' && serverMessage.trim()){
    return serverMessage
  }
  if(!error?.response && (error?.request || error?.code === 'ERR_NETWORK')){
    return 'Unable to connect to the server. Check your internet connection.'
  }
  if(error instanceof Error && !error?.response && error.message){
    return error.message
  }

  return fallback
}
