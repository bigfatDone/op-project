<script setup lang="ts">
import FieldMessage from "~/components/mobile/FieldMessage.vue";
import {LoginError, QueryType} from "~/composables/type";
import * as qs from "qs";
import {navigateTo} from "#app";
import {OAuth} from "#imports";
import {keyToLowerCase} from "~/utils/tools";

definePageMeta({
  layout: "mobile"
})
const route = useRoute()
const loginTypeAccount = route.query.type === 'account'
const query = ref<QueryType>(keyToLowerCase(route.query))

const isAgree = ref(false)
const form = reactive({
  organization: "",
  identifier: "",
  credential: "",
  account: "",
  identityType: "",
})

onMounted(() => {
  if(!query.value.appcode) {
    return showFailToast("URL缺少参数：AppCode")
  }
  if(!query.value.subappcode) {
    return showFailToast("URL缺少参数：SubAppCode")
  }
  if(!query.value.client_redirect_uri) {
    return showFailToast("URL缺少参数：client_redirect_uri")
  }
})

const __confirm = (confirmButtonText: string, message: string, showCancelButton = true, ): Promise<boolean> =>
  showConfirmDialog({
    title: '温馨提示',
    showCancelButton,
    confirmButtonText,
    message
  })
    .then(() => true)
    .catch(() => false);

async function __confirmToApplication() {
  const res = await __confirm("去申请账号", "仅限欧派员工登录使用！当前手机号无MTDS账号，如果是商场人员，可以点击以下按钮快速申请账号。")
  if(res) {
    const queryStringify = qs.stringify({
      organization: form.organization,
      identifier: loginTypeAccount? "" : form.identifier,
      ...route.query
    })
    navigateTo(`/mobile/application?${queryStringify}`)
  }
}

async function onSubmit() {
  if(!isAgree.value) return showFailToast("请阅读并勾选同意协议！");
  const loading = showLoadingToast("登录中...")
  const params = {
    ...form,
    identityType: loginTypeAccount? IdentityType.ACCOUNT : IdentityType.SMS
  }
  const { status, message, code, data } = await OAuth.login(params).finally(() => loading.close())
  if(status) {
    if(!query.value.client_redirect_uri) {
      return showFailToast("登录链接异常，缺少重定向目标！")
    }
    if(query.value.client_redirect_uri.includes("?")) {
      window.location.href = query.value.client_redirect_uri + "&" + qs.stringify(data);
    } else {
      window.location.href = query.value.client_redirect_uri + "?" + qs.stringify(data);
    }
  }
  if(!status && code) {
    if(code === LoginError.MSM_ERROR) {
      return showFailToast(message || "验证码错误！")
    } else if(code === LoginError.UNREGISTERED || code === LoginError.NOT_EXIST) {
      //  110014=该手机号未注册 110009=该账号未存在
      await getApply() // 如果不存在，则检查一下是否存在账号申请记录
    } else if(code === LoginError.DISABLED_STATE) { //  110019= 禁用状态
      const res = await __confirm("发送短信提醒admin", "账号已经超过30天未登录，请联系商场admin启用账号。")
      if(res) {
        const identifier = loginTypeAccount ? `${form.account}@${form.organization}` : form.identifier
        const identityType = loginTypeAccount? IdentityType.ACCOUNT : IdentityType.SMS
        await OAuth.remindEnableAccount({ identifier, identityType })
          .then(() => showSuccessToast("发送成功！"))
          .catch(() => showFailToast("发送失败，请稍后再试试～"))
      }
    } else if(code === LoginError.UNACTIVATED) { //  110034=未激活
      const res = await __confirm("去激活", "当前账号未激活，请先激活账号后再重新登录。", false)
      if(res) {
        const queryStringify = qs.stringify({ token: data?.token, ...route.query })
        navigateTo(`/mobile/active?${queryStringify}`)
      }
    } else {
      return showFailToast(message as string)
    }
  }
}
// 获取账号申请记录
async function getApply() {
  const identifier = loginTypeAccount ? `${form.account}@${form.organization}` : form.identifier
  const { status, data } = await OAuth.getApply({ identifier, identityType: form.identityType, credential: form.credential })
  if(status && !data) { // 申请
    await __confirmToApplication()
  } else if (status && data) { // 查看审核状态
    // 如果存在申请记录，则提示
    if(data.status == 0) {
      await __confirm("确定", "已发送短信提醒商场admin，若长时间未处理，请线下联系商场admin!", false)
    } else {
      // 无申请记录，跳转申请记录页面
      const queryStringify = qs.stringify({ identifier, identityType: form.identityType, ...route.query })
      navigateTo("/mobile/applicationStatus?"+queryStringify)
    }
  }
}

function onMessageerror(e: any) {
  const { code } = e
  if(code === '110014') {
    getApply()
  }
}
</script>

<template>
  <div class="flex flex-col h-full w-full">
    <mobile-logo>
      <span class="font-light text-[14px] text-[#51B77D]">欧派营销数智化云π平台欢迎您</span>
    </mobile-logo>
    <van-form @submit="onSubmit" class="bg-white flex-1 px-[24px]">
      <div class="text-center font-light text-[12px] text-[#4C5053] py-5">本系统仅限欧派集团及经销商员工使用</div>
      <van-cell-group >
        <template v-if="loginTypeAccount">
          <van-field
            v-model="form.organization"
            placeholder="请填写组织编号"
            center
            clearable
            class="!bg-[#F0F2F2] mb-[20px] rounded-[6px]"
            :rules="[{ required: true, message: '请填写组织编号' }]"
          >
            <template #left-icon>
              <van-icon name="wap-home-o" color="#999" class="pr-2" />
            </template>
          </van-field>
          <van-field
            v-model="form.account"
            placeholder="请填写账号"
            center
            clearable
            class="!bg-[#F0F2F2] mb-[20px] rounded-[6px]"
            :rules="[{ required: true, message: '请填写账号' }]"
          >
            <template #left-icon>
              <van-icon name="user-o" color="#999" class="pr-2"/>
            </template>
          </van-field>
          <van-field
            type="password"
            v-model="form.credential"
            placeholder="请填写密码"
            center
            clearable
            class="!bg-[#F0F2F2] rounded-[6px]"
            :rules="[{ required: true, message: '请填写密码' }]"
          >
            <template #left-icon>
              <van-icon name="shield-o" color="#999" class="pr-2" />
            </template>
          </van-field>
        </template>
        <template v-else>
          <van-field
            v-model="form.identifier"
            placeholder="请填写手机号"
            center
            clearable
            :rules="[{ required: true, message: '请填写手机号' }]"
            class="!bg-[#F0F2F2] mb-[20px] rounded-[6px]"
          >
            <template #left-icon>
              <van-icon name="phone-o" color="#999" class="pr-2" />
            </template>
          </van-field>
          <field-message v-model="form.credential" check :mobile="form.identifier" @onmessageerror="onMessageerror" />
        </template>
      </van-cell-group>
      <div style="margin: 35px 16px 30px">
        <van-button round block type="primary" native-type="submit">
          立即登录
        </van-button>
      </div>
      <div class="flex px-[14px] items-center mb-3">
        <van-checkbox v-model="isAgree" shape="square" icon-size="16" class="mr-2"/>
        <div class="text-[12px] text-[#474B4E]" @click="isAgree = !isAgree">已阅读
          <nuxt-link to="/mobile/protocol"  class="text-[var(--van-primary-color)]">《欧派家居集团用户使用服务协议》</nuxt-link>
        </div>
      </div>
    </van-form>
  </div>
</template>

<style lang="scss" scoped>
</style>
