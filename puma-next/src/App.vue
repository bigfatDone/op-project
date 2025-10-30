<template>
  <vab-app />
</template>

<script lang="ts" setup>
import { noDebugger } from '/@/config'
import { useSettingsStore } from '/@/store/modules/settings'
import WujieVue from "wujie-vue3";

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
  if (
    !location.hostname.includes('127') &&
    !location.hostname.includes('localhost') &&
    !location.hostname.includes('abc.oppein.com') &&
    !location.hostname.includes('asspver.oppein.com') &&
    !location.hostname.includes('asspuat.oppein.com') && noDebugger
  ) {

    ;(() => {
      const block = () => {
        setInterval(() => {
          ;(function () {
            return false
          })
            ['constructor']('debugger')
            ['call']()
        }, 50)
      }
      try {
        block()
      } catch {
        /* empty */
      }
    })()
  }
})
</script>
<style>
#loading {
  height: 100vh;
  width: 100vw;
  position: absolute;
  top: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.5);
}
</style>
