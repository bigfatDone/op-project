<template>
  <div>
    <PageWarp title="申请飞书账号" class="bg-green-50 pb-14" :on-back="handleBack">
      <div class="mt-10">
        <div class="mx-auto w-11/12 mb-5 text-16px text-[#444]">飞书账号信息</div>
        <van-form @submit="onSubmit" ref="formRef">
          <div class="mx-auto w-11/12 mb-5 bg-white rounded py-4">
            <van-cell-group inset>
              <van-field
                v-model="form.name"
                label="姓名"
                placeholder="请输入姓名"
                required
                :rules="[{ required: true, message: '请输入姓名' }]"
              />
              <van-field
                v-model="form.mobile"
                label="手机号"
                placeholder="请输入手机号"
                required
                :rules="[
                  { required: true, pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' },
                ]"
              />
              <van-field
                v-model="form.authenticationCode"
                label="验证码"
                placeholder="请输入验证码"
                v-if="showCode()"
                required
                maxlength="6"
                :rules="[{ required: true, message: '请输入验证码' }]"
              >
                <template #button>
                  <span v-if="count > 0">{{ count }}秒后重试</span>
                  <span class="text-green-500 cursor-pointer" @click="sendCode" v-else
                    >发送验证码</span
                  >
                </template>
              </van-field>
              <feishu-seat v-model="form.feishuSeat" />
            </van-cell-group>
          </div>
          <div class="mx-auto w-11/12 mb-5 text-16px text-[#444]">商场信息</div>
          <div class="mx-auto w-11/12 mb-5 bg-white rounded py-4">
            <van-cell-group inset>
              <van-field
                v-model="form.orgName"
                label="商场名称"
                readonly
                input-align="left"
                :border="false"
              />
              <van-field
                v-model="form.orgNo"
                label="组织编码"
                readonly
                input-align="left"
                :border="false"
              />
            </van-cell-group>
          </div>
          <div class="mx-auto w-11/12 bg-white rounded p-4 text-gray-500 text-sm mt-2">
            提示：请确认手机号是否正确，修改后该手机号重新绑定MTDS账号，所有系统仅可查看该手机号下的账号及内容
          </div>
          <div class="mt-8 mx-auto w-11/12">
            <van-button
              round
              block
              type="primary"
              native-type="submit"
              class="h-12 !text-gray-700 !bg-white !border-solid !border-gray-300"
              >申请飞书账号</van-button
            >
          </div>
        </van-form>
      </div>
    </PageWarp>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showSuccessToast, showFailToast, showLoadingToast, showConfirmDialog } from 'vant'
import feishuSeat from './component/feishuSeat.vue'
import { isMobile } from 'vant/es/utils'
import { sendSmsCode, checkExistByMobile, applyFeishuAccount } from '@/api/login'

const route = useRoute()
const router = useRouter()

const form = ref<any>({
  feishuSeat: '',
  name: '',
  mobile: '',
  authenticationCode: '',
  departmentId: '',
  orgId: '',
  mobileAreaCode: '',
  positionType: '',
  remarks: '',
  orgNo: '',
  orgName: '',
})
const orginMobile: any = ref('')
const formRef = ref()
const count = ref(0)
function setCount() {
  count.value = 60
  const time = setInterval(() => {
    count.value--
    if (count.value <= 0) {
      clearInterval(time)
    }
  }, 1000)
}
function handleBack() {
  router.go(-1)
}
function sendCode() {
  if (!isMobile(form.value.mobile)) return showFailToast('请输入正确的手机号！')
  const loading = showLoadingToast('加载中...')
  sendSmsCode({
    type: 'mobile',
    userMobile: form.value.mobile,
  }).then(res => {
    if (res.status) {
      setCount()
    } else {
      count.value = 0
      showFailToast(res.message)
    }
    loading.close()
  })
}
function onSubmit() {
  if (form.value.mobile == orginMobile.value) form.value.authenticationCode = ''
  const loading = showLoadingToast('正在申请...')
  applyFeishuAccount(form.value).then(res => {
    loading.close()
    if (res.status) {
      showSuccessToast('申请飞书账号提交成功！')
      router.push('/')
    } else {
      showFailToast(res.message)
    }
  })
}
function showCode() {
  return form.value.mobile !== orginMobile.value && form.value.mobile.length === 11
}
async function toCheckExistByMobile() {
  const loading = showLoadingToast('正在检查...')
  const res = await checkExistByMobile({
    mobile: form.value.mobile,
    corpNo: 'FEDGK9RL0VE',
  }).finally(() => {
    loading.close()
  })
  if (res.status && res.data) {
    showConfirmDialog({
      title: '温馨提示',
      showCancelButton: false,
      message: '当前手机号已存在飞书账号，可直接登录',
    })
      .then(() => true)
      .catch(() => false)
  }
}
onMounted(async () => {
  form.value.name = route.query.name
  form.value.orgNo = route.query.orgNo
  form.value.orgName = route.query.orgName
  form.value.orgId = route.query.orgId
  form.value.departmentId = route.query.departmentId
  form.value.positionType = route.query.positionType
  form.value.mobile = route.query.mobile
  form.value.name = route.query.name
  orginMobile.value = route.query.mobile
  await toCheckExistByMobile()
})
</script>
<style scoped></style>
