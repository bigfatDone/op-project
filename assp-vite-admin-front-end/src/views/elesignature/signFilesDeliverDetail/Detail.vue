<script lang="ts" setup>
import { useRoute } from 'vue-router'
import { getOauth2AccessToken } from '/@/utils/query'
// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'SignFilesDeliverDetailDetail',
})

const iframeUrl = ref('')
const route = useRoute()
const { query } = route
onMounted(() => {
  if (query.type === 'eleSign') {
    iframeUrl.value = `${import.meta.env.VITE_APP_ASSP_FRONT}/flowStart?flowKey=${query.flowKey}&type=${query.type}&routeName=${query.routeName}&token=${getOauth2AccessToken()}`
  } else if (query.taskId) {
    iframeUrl.value = `${import.meta.env.VITE_APP_ASSP_FRONT}/flowCenter/task/ZLSJSQ?instId=${query.instId}&taskId=${query.taskId}&token=${getOauth2AccessToken()}`
  } else {
    iframeUrl.value = `${import.meta.env.VITE_APP_ASSP_FRONT}/flowCenter/applyDetail/ZLSJSQ?instId=${query.instId}&token=${getOauth2AccessToken()}`
  }
})
</script>

<template>
  <div class="iframe-container">
    <iframe class="full-screen-iframe" frameborder="0" :src="iframeUrl"></iframe>
  </div>
</template>

<style lang="scss" scoped>
.iframe-container {
  position: relative;
  width: 100%;
  height: 100%;
}

.full-screen-iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border: none;
}
</style>
