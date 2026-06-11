import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAppStore = defineStore('app', () => {
  const user = ref(null)
  const mode = ref('agent') // 'agent' | 'classic'
  const isLoggedIn = computed(() => !!user.value)

  function setUser(u) {
    user.value = u
  }

  function logout() {
    user.value = null
    mode.value = 'agent'
  }

  function switchMode(m) {
    mode.value = m
  }

  return { user, mode, isLoggedIn, setUser, logout, switchMode }
})
