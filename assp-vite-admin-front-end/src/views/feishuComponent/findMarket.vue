<script setup lang="ts">
import { MarketList, configWebComponent } from '@oppein/feishu-component'
import { onMounted, onUnmounted, ref } from 'vue'
import { useDark } from '@vueuse/core'
import { useSettingsStore } from '/@/store/modules/settings'

const componentReady = ref(false)
const isDark = ref(false)

// 获取项目设置store
const settingsStore = useSettingsStore()

// 媒体查询监听器
let mediaQuery: MediaQueryList | null = null

// 参考VabDark的暗黑模式处理方法
const handleUseDark = () => {
  return useDark()
}

const handleGetScheme = () => {
  return localStorage.getItem('vueuse-color-scheme')
}

const handleSetScheme = (value: string) => {
  return localStorage.setItem('vueuse-color-scheme', value)
}

// 切换暗黑模式的完整逻辑
const switchToDarkMode = async (isDarkMode: boolean) => {
  const targetMode = isDarkMode ? 'dark' : 'light'

  // 如果当前已经是目标模式，则不需要切换
  if (handleGetScheme() === targetMode) {
    isDark.value = isDarkMode
    return
  }

  // 设置localStorage
  handleSetScheme(targetMode)

  // 操作DOM元素
  const root = document.documentElement
  root.classList.remove(isDarkMode ? 'light' : 'dark')
  root.classList.add(targetMode)

  // 使用VueUse的useDark进行切换
  handleUseDark()

  // 更新store
  settingsStore.updateMode(targetMode)

  // 更新本地状态
  isDark.value = isDarkMode
}

// 处理浏览器暗黑模式变化
const handleDarkModeChange = async (e: MediaQueryListEvent | MediaQueryList) => {
  await switchToDarkMode(e.matches)
}

onMounted(async () => {
  // 创建媒体查询监听器
  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

  // 初始化：检测浏览器暗黑模式并应用到项目
  await handleDarkModeChange(mediaQuery)

  // 监听浏览器暗黑模式变化
  mediaQuery.addEventListener('change', handleDarkModeChange)
})

onUnmounted(() => {
  // 清理监听器
  if (mediaQuery) {
    mediaQuery.removeEventListener('change', handleDarkModeChange)
  }
})

configWebComponent().then((val) => {
  componentReady.value = val
})
</script>

<template>
  <market-list :bottom-offset="40" :dark-mode="isDark" :is-ready="componentReady" />
</template>
