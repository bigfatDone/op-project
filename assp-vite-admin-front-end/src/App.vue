<template>
  <vab-app />
</template>

<script lang="ts" setup>
import WujieVue from 'wujie-vue3'
import { useSettingsStore } from '/@/store/modules/settings'

defineOptions({
  name: 'App',
})

const settingsStore = useSettingsStore()

const { updateTheme, changeColor } = settingsStore
onMounted(() => {
  // 监听子应用token失效
  WujieVue.bus.$on('auth-state', (data: any) => {
    console.log('date', data)
  })
})

onBeforeMount(() => {
  changeColor()
  updateTheme()
  // if (
  //   !location.hostname.includes('127') &&
  //   !location.hostname.includes('localhost') &&
  //   !location.hostname.includes('abc.oppein.com') &&
  //   !location.hostname.includes('asspver.oppein.com') &&
  //   !location.hostname.includes('asspuat.oppein.com') && noDebugger
  // ) {
  //
  //   debugger
  //   ;(() => {
  //     const block = () => {
  //       setInterval(() => {
  //         ;(function () {
  //           return false
  //         })
  //           ['constructor']('debugger')
  //           ['call']()
  //       }, 50)
  //     }
  //     try {
  //       block()
  //     } catch {
  //       /* empty */
  //     }
  //   })()
  // }
})
</script>
<style>
#loading {
  position: absolute;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
}
</style>
