<template>
  <div>
    <div class="bg-[#fff] h-44px">
      <van-icon name="arrow-left" size="22" class="mt-3 ml-2 mr-2 mb-1" @click="pageBack" />
    </div>
    <van-loading v-if="loading" type="spinner" class="text-center mt-20" size="34px"
      ><span class="text-1xl">加载中...</span></van-loading
    >
    <iframe
      class="w-full iframeSection"
      :src="data.href"
      v-if="data !== undefined"
      v-show="!loading"
    >
    </iframe>
  </div>
</template>
<script lang="ts" setup>
import { useRoute, useRouter } from 'vue-router'
import { ref, onMounted } from 'vue'

const route = useRoute()
const router = useRouter()

let data: any
let loading = ref(true)

function pageBack() {
  router.back()
}
onMounted(() => {
  data = route.query as any
  setTimeout(() => {
    loading.value = false
  }, 2000)
})
</script>

<style scoped>
.iframeSection {
  height: calc(100vh - 45px);
}
</style>
