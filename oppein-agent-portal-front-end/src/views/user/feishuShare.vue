<template>
  <div>
    <div class="qr-dialog-container">
      <div
        id="qrDialogContent"
        class="flex flex-col items-center bg-[#fafbfc] rounded-2xl py-6 px-0 h-[100vh] pt-[20vh]"
      >
        <!-- 顶部logo和标题 -->
        <img :src="imgUrl" class="w-[150px] mb-1" />
        <div class="text-2xl font-bold my-[18px] text-black">加入MTDS/OPLINK协作平台</div>
        <div class="text-left text-[#333333] text-sm">
          <div class="mb-3">1 打开微信扫描下方二维码</div>
          <div class="mb-3">2 确认加入组织信息</div>
          <div class="mb-3">3 完成身份验证开始使用</div>
        </div>
        <div class="my-3 bg-white rounded-xl p-3">
          <img :src="qrcodeUrl" class="w-[180px] h-[180px]" />
        </div>
        <a
          class="text-sm mt-2 cursor-pointer border-b border-solid border-[#ffaa54] text-[#ffaa54]"
          @click="toManualJoin"
          >无法扫码？手动加入通道</a
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
// @ts-ignore
import QRCode from 'qrcode'
import { APP_CODE, SUB_APP_CODE } from '@/constant/system'


const qrUrl = ref(`${import.meta.env.VITE_ASSP_URL}/intelligent/#/home`)
const imgUrl = ref(`${import.meta.env.BASE_URL}image/oplogo.png`)

const qrcodeUrl = ref('')

QRCode.toDataURL(qrUrl.value).then((url: string) => {
  qrcodeUrl.value = url
})

function toManualJoin() {
  const redirectUrl = location.href.split('#')[0]
  window.location.href = `${
    import.meta.env.VITE_AUTH_URL
  }?AppCode=${APP_CODE}&SubAppCode=${SUB_APP_CODE}&client_redirect_uri=${redirectUrl}${encodeURIComponent(
    '#/home'
  )}`
}
</script>

<style scoped></style>
