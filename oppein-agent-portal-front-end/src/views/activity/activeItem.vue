<template>
  <div @click="openDetail" class="box-warp mb-4 py-3 px-4 text-sm">
    <div class="flex justify-between">
      <div class="text-base font-bold flex-1 items-center break-all">
        {{ data.title }}
      </div>
      <div class="ml-2 leading-6 text-[#FF7F07]" v-if="data.isCdfxs" @click.stop="handleQrCode">
        生成二维码
      </div>
      <div :class="`ml-2 leading-6 ${data.statusClass}`" v-else>{{ data.statusText }}</div>
    </div>
    <div class="leading-7">
      <span class="text-[#666666]">所属事业线: </span>{{ data.classifyName }}
    </div>
    <div class="leading-7 flex justify-between">
      <div><span class="text-[#666666]">填报类型: </span>{{ data.finalFlowDef }}</div>
      <div v-if="data.isCdfxs">
        <span class="text-[#FF7F07]" @click.stop="toEntry">录入分销号码</span>
        <span class="text-[#FF7F07] ml-4" @click="toList">填报明细</span>
      </div>
    </div>
    <div class="leading-7">
      <span class="text-[#666666]">填报时间: </span>{{ data.startDt }} 至 {{ data.endDt }}
    </div>
  </div>
  <van-dialog
    v-model:show="show"
    title=""
    show-cancel-button
    confirm-button-text="复制链接"
    confirm-button-color="#0ea5e9"
    width="90%"
    class="cdQrcode"
    @confirm="copyUrl"
  >
    <div id="cdQrcode" class="cdQrcode-inert h-[425px]">
      <div class="text-center font-bold text-lg mb-4 pt-6 text-yellow-300">{{ data.title }}</div>
      <div class="text-center text-sm font-bold mb-4 text-white">1-微信扫码 2-填写信息 3-提交</div>
      <div class="text-center mb-6">
        <div class="w-7/12 p-2 border mx-auto divide-inherit rounded-2xl bg-white">
          <img class="w-full" :src="qrcode" />
          <div class="mt-2 mb-2 font-bold">扫码提交客户信息</div>
        </div>
      </div>
      <div class="text-center mt-4">长按图片/截图，保存图片到手机</div>
    </div>
  </van-dialog>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
// @ts-ignore
import QRCode from 'qrcode'
import { ActiveItemType } from './module'
import { useClipboard } from '@vueuse/core'
import { useUserStore } from '@/store/modules/user'
import { showSuccessToast } from 'vant'

const props = defineProps<{
  data: ActiveItemType
}>()
const emit = defineEmits(['openDetail'])
const router = useRouter()
const { userInfo } = useUserStore()
const { copy } = useClipboard()
const show = ref(false)
const qrcode = ref('')
const url = ref('')
const openDetail = () => {
  if (props.data.isCdfxs) return
  emit('openDetail', props.data.oriData)
}
const handleQrCode = () => {
  url.value = `${import.meta.env.VITE_ASSP_URL}/proxyEntry/index?title=${encodeURIComponent(
    props.data.title
  )}&startDt=${encodeURIComponent(props.data.startDt)}&endDt=${encodeURIComponent(
    props.data.endDt
  )}&id=${
    props.data.id
  }&orgNo=${userInfo?.orgNo}&orgName=${userInfo?.orgName}&orgId=${userInfo?.orgId}&classifyCode=${
    props.data.classifyCode
  }`
  QRCode.toDataURL(url.value, { width: 100, margin: 1 }).then((res: string) => {
    qrcode.value = res
    show.value = true
  })
}
const copyUrl = () => {
  copy(url.value)
  showSuccessToast('复制成功')
}
const toEntry = () => {
  router.push({
    name: 'entryDistributor',
    query: {
      id: props.data.id,
      title: props.data.title,
      classifyCode: props.data.classifyCode,
    },
  })
}
const toList = () => {
  router.push({
    name: 'entryList',
    query: {
      id: props.data.id,
      title: props.data.title,
    },
  })
}
</script>
<style>
.cdQrcode {
  background-image: url('../../../public/image/cdbg.jpg');
  background-size: cover;
  background-position: center;
}
.cdQrcode-inert {
  background-image: url('../../../public/image/cdbg.jpg');
  background-size: cover;
  background-position: center;
}
</style>
