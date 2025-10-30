<template>
  <div class="qr-code">
    <div>
      <div class="font-bold text-lg">{{ `手机扫码&nbsp , &nbsp安全登录` }}</div>
      <div class="w-full mt-6 min-h-66 text-center relative" ref="qrcodeRef">
        <img :src="imgQr" alt="登录扫码" class="inline w-50 h-50 object-contain"  />
        <div v-if="isFailure || status !== 'INIT'" class="absolute z-10 w-full h-52 top-0 bg-white bg-opacity-90">
          <div class="flex flex-col justify-center items-center pt-8 h-44" v-if="isFailure || status === 'CANCELED'" >
            <span class="text-lg font-bold">二维码已失效 </span>
            <el-button type="primary" class="mt-4 !text-base" size="large" @click="refresHandle">刷新</el-button>
          </div>
          <div v-else-if="status == 'SCANNED'" class="flex flex-col justify-center items-center pt-8 h-44">
            <el-icon size="38px" color="#03c77b"><SuccessFilled /></el-icon>
            <span class="mt-4 text-base">{{ statusList[status] }}</span>
            <span class="mt-4 text-lg font-bold">请在手机根据提示确认登录</span>
          </div>
        </div>

        <div class="text-base my-3">打开<span class="text-oppein">微信</span> 扫一扫登录</div>
        <div class="text-sm">
          <span>免输入</span>
          <span class="mx-3">更快</span>
          <span>更安全</span>
        </div>
      </div>
    </div>

    <div class="w-full text-right text-sm">
      <span @click="backToForm" class="cursor-pointer hover:underline">密码登录</span>
    </div>
  </div>
</template>

<script lasng="ts" setup>
import QRCode from 'qrcode'
import { ElIcon, ElButton } from 'element-plus'
import { WarningFilled, SuccessFilled } from '@element-plus/icons-vue'
import { ElLoading } from 'element-plus'
import { initLoginQrCode, WatchLoginQrCode } from '~/composables/fetch'
import { useLoginStore } from '~~/stores/login'

const loginStore = useLoginStore()
const config = useRuntimeConfig()

const imgQr = ref('')
const qrcodeTimer = ref(0)
const isFailure = ref(true)
const qrcodeRef = ref(null)
const loadingInstance = ref('')
const uuid = ref('')
const expireSeconds = ref(0)
const status = ref('')
const statusList = {
  INIT: '初始化',
  SCANNED: '扫描成功',
  CANCELED: '已取消登录操作',
  AUTHORIZED: '已授权',
}

onMounted(() => {
  renderQrCode()
})
onBeforeUnmount(() => {
  cleanRoll()
})

const backToForm = () => {
  loginStore.changeQrcodeMode()
}

// 初始化二维码
async function renderQrCode() {
  const params = {
    appCode: loginStore.loginQuery.AppCode,
    subAppCode: loginStore.loginQuery.SubAppCode,
    clientId: loginStore.loginQuery.client_id,
    clientRedirectUri: loginStore.loginQuery.client_redirect_uri,
  }
  loadingInstance.value = ElLoading.service({
    target: qrcodeRef.value,
  })
  const res = await initLoginQrCode(params)
  if (res.status) {
    uuid.value = res.data.uuid
    status.value = res.data.status
    expireSeconds.value = res.data.expireSeconds
    const urlSchemeRes = await getMiniprogramUrlScheme({
      envVersion: loginStore.clientConfig.miniProgram.envVersion,
      appid: loginStore.clientConfig.miniProgram.appid,
      path: loginStore.clientConfig.miniProgram.path,
      query: `uuid=${uuid.value}`,
    })
    if (urlSchemeRes.data && urlSchemeRes.data.urlLink) {
      // const redirectUrl = `${config.public.LOCATION_URL}/qr-login?urlScheme=${urlSchemeRes.data.openLink}`
      const redirectUrl = `${urlSchemeRes.data.urlLink}?type=qrcode-login&uuid=${uuid.value}`
      imgQr.value = await QRCode.toDataURL(redirectUrl, {
        margin: 2,
      })
      isFailure.value = false
      await rollHandle()
    } else {
      const body = {
        clientId: res.data.clientId,
        uuid: res.data.uuid,
      }
      imgQr.value = await QRCode.toDataURL(JSON.stringify(body), {
        margin: 2,
      })
      isFailure.value = false
      await rollHandle()
    }
  }
  loadingInstance.value.close()
}
// 轮询二维码状态
async function rollHandle() {
  const res = await WatchLoginQrCode(uuid.value)
  if (res && res.status) {
    isFailure.value = false
    status.value = res.data.status
    qrcodeTimer.value = setTimeout(() => {
      if (!isFailure.value && status.value !== 'CANCELED') {
        rollHandle()
      }
    }, 1000)
  } else {
    isFailure.value = true
    cleanRoll()
  }
}

function cleanRoll() {
  if (qrcodeTimer.value) {
    clearTimeout(qrcodeTimer.value)
    qrcodeTimer.value = 0
  }
}
function refresHandle() {
  cleanRoll()
  renderQrCode()
}
</script>

<style lang="scss" scoped>
.qr-code {
}
</style>
