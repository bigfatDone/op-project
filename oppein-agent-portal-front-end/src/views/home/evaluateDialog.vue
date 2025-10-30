<template>
  <div>
    <van-dialog
      v-model:show="showDialog"
      confirm-button-text="去评价"
      confirm-button-color="#07c160"
      @confirm="toEvaluate"
    >
      <div class="text-sm text-center m-2">
        <img class="w-12 h-12 mx-auto my-2 mb-2" :src="tipImg" alt="" />
        <div class="font-bold mb-2">关于您在ASSP有未评价的单的通知</div>
        <div class="text-[#999999] mb-2">
          {{ dayjs(new Date().getTime()).format('YYYY-MM-DD HH:mm:ss') }}
        </div>
        <div>您有未评价的点将单，需评价才能发起点将。请您点击下方去评价按钮去评价！</div>
      </div>
    </van-dialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { djCheck } from '@/api/home'
import dayjs from 'dayjs'
import { useLinkToApp } from '@/composables/useLinkToApp'
import { useUserStore } from '@/store/modules/user'

const showDialog = ref<boolean>(false)
const tipImg = ref<string>(
  `${import.meta.env.VITE_APP_CDN}/hybridApp/wxwork/index/noticeIcon@2x.png`
)
const toEvaluateUrl = ref<string>(`${import.meta.env.VITE_ASSP_URL}/home`)
const { linkToApp } = useLinkToApp()
const userStore = useUserStore()

onMounted(() => {
  let isFirstTime = sessionStorage.getItem('isFirstTime')
  if (userStore.isAgent && !isFirstTime) {
    sessionStorage.setItem('isFirstTime', '1')
    djCheck({ app: 1 }).then(res => {
      if (res.state && res.code == '212008') {
        showDialog.value = true
      }
    })
  }
})
function toEvaluate() {
  linkToApp(toEvaluateUrl.value)
}
</script>
