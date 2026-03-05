import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  
  // 安全地解析userInfo
  let parsedUserInfo = {}
  try {
    const storedUserInfo = localStorage.getItem('userInfo')
    if (storedUserInfo) {
      parsedUserInfo = JSON.parse(storedUserInfo)
    }
  } catch (error) {
    console.error('解析用户信息失败:', error)
    parsedUserInfo = {}
  }
  const userInfo = ref(parsedUserInfo)

  // 登录
  const login = (tokenValue, user) => {
    token.value = tokenValue
    userInfo.value = user
    localStorage.setItem('token', tokenValue)
    localStorage.setItem('userInfo', JSON.stringify(user))
  }

  // 登出
  const logout = () => {
    token.value = ''
    userInfo.value = {}
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
  }

  return {
    token,
    userInfo,
    login,
    logout
  }
})
