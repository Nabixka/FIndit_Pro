<script setup>
import ErrorState from '../components/ErrorState.vue'
import { ref, reactive } from 'vue'
import api from '../services/api'
import { useRouter } from 'vue-router'
import { setAccessToken, userRole } from '../services/auth-state'
import { getApiErrorMessage, getApiErrorStatus } from '../utils/api-error'


// Variable
const isLogin = ref(true)
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const errorStatus = ref(null)
const successMessage = ref('')
const otpStep = ref(false)
const otpCode = ref('')
const pendingEmail = ref('')
const router = useRouter()

const loginForm = reactive({
  identifier: '',
  password: ''
})

const registerForm = reactive({
  username: '',
  email: '',
  password: ''
})

const switchMode = (loginState) => {
  isLogin.value = loginState
  errorMessage.value = ''
  errorStatus.value = null
  successMessage.value = ''
  showPassword.value = false
  otpStep.value = false
  otpCode.value = ''
  pendingEmail.value = ''
}

// Function submit
const handleSubmit = async () => {
  isLoading.value = true
  errorMessage.value = ''
  errorStatus.value = null
  successMessage.value = ''

  try{
    if(!isLogin.value && !otpStep.value){
      const { data } = await api.post('/auth/register/request-otp', {
        username: registerForm.username,
        email: registerForm.email,
        password: registerForm.password
      })
      pendingEmail.value = data?.data?.email || registerForm.email
      otpStep.value = true
      successMessage.value = 'Verification code sent to your email.'
      return
    }

    if(!isLogin.value && otpStep.value){
      const { data } = await api.post('/auth/register/verify', {
        email: pendingEmail.value,
        code: otpCode.value
      })
      const accessToken = data?.token ?? data?.data?.token
      if(!accessToken){
        throw new Error('The server did not return an authentication token.')
      }
      setAccessToken(accessToken)
      successMessage.value = 'Registration successful!'
    }
    else{
      const { data } = await api.post('/auth/login', {
        identifier: loginForm.identifier,
        password: loginForm.password
      })
      const accessToken = data?.token ?? data?.data?.token
      if(!accessToken){
        throw new Error('The server did not return an authentication token.')
      }
      setAccessToken(accessToken)
      successMessage.value = 'Sign-in successful! Redirecting to the home page...'
    }


    const redirect = router.currentRoute.value.query.redirect
    const requestedDestination =
      typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
        ? redirect
        : '/'
    const isAdminDestination =
      requestedDestination === '/admin' || requestedDestination.startsWith('/admin/')
    const destination = userRole.value === 'admin'
      ? (isAdminDestination ? requestedDestination : '/admin')
      : '/'
    router.push(destination)
  } 
  catch(err){
    errorMessage.value = getApiErrorMessage(
      err,
      isLogin.value
        ? 'Unable to sign in. Please try again.'
        : 'Unable to register. Please try again.'
    )
    errorStatus.value = getApiErrorStatus(err)
  }
  finally{
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4 relative overflow-hidden font-sans">
    <!-- Main Card Container -->
    <div class="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row relative z-10 border border-slate-100">
      
      <!-- Panel Kiri: Branding FindIt -->
      <div class="md:w-5/12 bg-gradient-to-br from-[#60C1E5] to-[#3ba3cc] p-8 md:p-10 text-white flex flex-col justify-between relative overflow-hidden">
        <div class="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-[#EDDA5E]/30 backdrop-blur-sm"></div>
        <div class="absolute -left-12 -bottom-12 w-40 h-40 rounded-full bg-white/10"></div>

        <div class="relative z-10">
          <!-- Logo FindIt -->
          <div class="inline-flex items-center gap-2.5 bg-white/20 backdrop-blur-md px-3.5 py-1.5 rounded-full mb-8">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-[#EDDA5E]" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
            </svg>
            <span class="font-extrabold tracking-wide text-sm text-white">FindIt</span>
          </div>

          <h2 class="text-3xl font-extrabold leading-tight mb-4">
            {{ isLogin ? 'Find Your Belongings Again.' : 'Join a Caring Community.' }}
          </h2>
          <p class="text-white/90 text-sm leading-relaxed">
            {{ isLogin 
              ? 'Sign in to track lost-item reports, manage found items, and connect directly with their finders.'
              : 'Register to report lost items or help return found belongings to their owners.'
            }}
          </p>
        </div>

        <!-- Info Box -->
        <div class="relative z-10 mt-10 bg-white/15 backdrop-blur-md border border-white/20 p-4 rounded-2xl">
          <div class="flex items-center gap-2 mb-1.5">
            <span class="px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider bg-[#EDDA5E] text-slate-900 rounded-md">
              Lost & Found
            </span>
            <span class="text-xs font-medium text-white/95">Cepat & Terpercaya</span>
          </div>
          <p class="text-xs text-white/85 leading-relaxed">
            Every report helps reunite belongings with their rightful owners.
          </p>
        </div>
      </div>

      <!-- Panel Kanan: Form Auth -->
      <div class="md:w-7/12 p-8 md:p-12 bg-white flex flex-col justify-center">
        <!-- Tab Switcher -->
        <div class="flex p-1 bg-slate-100 rounded-xl mb-7 w-full max-w-xs mx-auto md:mx-0">
          <button
            type="button"
            @click="switchMode(true)"
            :class="[
              'flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 cursor-pointer',
              isLogin 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            ]"
          >
            Sign in
          </button>
          <button
            type="button"
            @click="switchMode(false)"
            :class="[
              'flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 cursor-pointer',
              !isLogin 
                ? 'bg-white text-slate-800 shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            ]"
          >
            Register
          </button>
        </div>

        <!-- Header Form -->
        <div class="mb-6">
          <h3 class="text-2xl font-bold text-slate-800">
            {{ isLogin ? 'Sign in to FindIt' : 'Create a FindIt Account' }}
          </h3>
          <p class="text-slate-500 text-sm mt-1">
            {{
              isLogin
                ? 'Use your registered username or email.'
                : 'Enter your details below to create an account.'
            }}
          </p>
        </div>

        <!-- Alert Error / Success -->
        <ErrorState
          v-if="errorMessage"
          class="mb-4"
          :message="errorMessage"
          :status="errorStatus"
          compact
        />

        <div
          v-if="successMessage"
          class="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
          </svg>
          <span>{{ successMessage }}</span>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="space-y-4">
          
          <!-- LOGIN: Identifier -->
          <div v-if="isLogin">
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Username or Email
            </label>
            <input
              v-model.trim="loginForm.identifier"
              type="text"
              required
              placeholder="Username or name@example.com"
              class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-[#60C1E5] focus:ring-4 focus:ring-[#60C1E5]/20 transition"
            />
          </div>

          <!-- REGISTER: Username & Email -->
          <template v-else>
            <div v-if="!otpStep">
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <input
                v-model.trim="registerForm.username"
                type="text"
                required
                placeholder="Example: alex_smith"
                class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-[#60C1E5] focus:ring-4 focus:ring-[#60C1E5]/20 transition"
              />
            </div>

            <div v-if="!otpStep">
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Email Address
              </label>
              <input
                v-model.trim="registerForm.email"
                type="email"
                required
                placeholder="nama@email.com"
                class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-[#60C1E5] focus:ring-4 focus:ring-[#60C1E5]/20 transition"
              />
            </div>
          </template>

          <div v-if="otpStep && !isLogin">
            <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Verification Code
            </label>
            <input
              v-model="otpCode"
              type="text"
              inputmode="numeric"
              maxlength="6"
              pattern="[0-9]{6}"
              required
              :placeholder="`Enter the 6-digit code sent to ${pendingEmail}`"
              class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm tracking-[0.35em] text-center focus:outline-none focus:bg-white focus:border-[#60C1E5] focus:ring-4 focus:ring-[#60C1E5]/20 transition"
            />
          </div>

          <!-- Input Password -->
          <div v-if="isLogin || !otpStep">
            <div class="flex justify-between items-center mb-1.5">
              <label class="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Password
              </label>
              <a v-if="isLogin" href="#" class="text-xs font-semibold text-[#3ba3cc] hover:underline">
                Lupa kata sandi?
              </a>
            </div>
            <div class="relative">
              <input
                v-if="isLogin"
                v-model="loginForm.password"
                :type="showPassword ? 'text' : 'password'"
                required
                placeholder="••••••••"
                class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-[#60C1E5] focus:ring-4 focus:ring-[#60C1E5]/20 transition pr-11"
              />
              <input
                v-else
                v-model="registerForm.password"
                :type="showPassword ? 'text' : 'password'"
                required
                placeholder="At least 8 characters"
                class="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm focus:outline-none focus:bg-white focus:border-[#60C1E5] focus:ring-4 focus:ring-[#60C1E5]/20 transition pr-11"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                title="Show/Hide Password"
              >
                <svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Tombol Submit Utama -->
          <button
            type="submit"
            :disabled="isLoading"
            class="w-full py-3.5 px-4 bg-[#EDDA5E] hover:bg-[#e5cf43] disabled:opacity-60 active:scale-[0.99] text-slate-900 font-bold text-sm rounded-xl shadow-md shadow-[#EDDA5E]/30 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer mt-4"
          >
            <span v-if="isLoading" class="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></span>
            <span>{{
              isLoading
                ? 'Processing...'
                : (isLogin ? 'Sign in to FindIt' : (otpStep ? 'Verify & Create Account' : 'Send Verification Code'))
            }}</span>
          </button>
        </form>

        <!-- Footer Toggle Link -->
        <p class="text-center text-xs text-slate-500 mt-8">
          {{ isLogin ? "Don't have a FindIt account?" : 'Already have a FindIt account?' }}
          <button
            type="button"
            @click="switchMode(!isLogin)"
            class="font-bold text-[#3ba3cc] hover:underline ml-1 cursor-pointer"
          >
            {{ isLogin ? 'Register here' : 'Sign in here' }}
          </button>
        </p>
      </div>
    </div>
  </div>
</template>