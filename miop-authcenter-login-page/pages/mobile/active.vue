<script setup lang="ts">
import FieldMessage from "~/components/mobile/FieldMessage.vue";
import {isMobile} from "vant/es/utils";
import {QueryType, RepeatMobileType, LoginForm, LoginInfo} from "~/composables/type";
import {OAuth} from "~/composables/oauth";
import * as qs from "qs";

definePageMeta({
  layout: false
})

const route = useRoute()
interface QType extends QueryType , LoginForm {
  token: string
}
const query = ref<QType>(<QType>route.query)
const form = reactive({
  type: "",
  authenticationCode: "",
  repeatMobileCode: "",
  mobile: "",
})
const detail = ref<LoginInfo>()

onMounted(() => {
  getAccountLoginVerify(query.value.token)
})

async function onSubmit() {
  if(!form.mobile) return showFailToast("请输入手机号！")
  if(!isMobile(form.mobile)) return showFailToast("请输入正确的手机号！")
  const { status: checkStatus, data: checkData, message } = await OAuth.checkRepeatAccountActivatedByMobile(form.mobile, "86",
    { "Oauth2-Accesstoken": query.value.token }
  )
  if(!checkStatus || !checkData) {
    return showFailToast(message || "激活失败，请稍后再试试～")
  }
  if(checkStatus && RepeatMobileType.NORMAL === checkData?.repeatMobileType) {
    form.type = "normal"
    const { status, data, message } = await OAuth.updateAccountActivatedStatus({...form, repeatMobileCode: checkData?.repeatMobileCode },
      { "Oauth2-Accesstoken": query.value.token }
    )
    if(!status) {
      return  showFailToast(message || "激活失败，请稍后再试试～")
    }
    const _query = qs.parse(window.location.search, { ignoreQueryPrefix: true })
    Object.hasOwnProperty.call(_query, "token") && (delete _query.token)
    window.location.href = window.location.origin + '/mobile?' + qs.stringify(_query);
  }
}

async function getAccountLoginVerify(token: string) {
  const { status, data } = await OAuth.getAccountLoginVerify({ "Oauth2-Accesstoken": token })
  if(status && data) {
    detail.value = data
    form.mobile = data.mobile
  }
}
</script>

<template>
  <div class="page">
    <mobile-logo />
    <div class="px-[24px]">
      <div class="text-left font-light text-[14px] text-[#333] py-5 pl-2">
        欢迎您加入
        <span class="font-bold">{{ detail?.orgNo }} {{ detail?.orgName }}</span>
      </div>
      <van-cell-group class="rounded-[6px] overflow-hidden">
        <van-cell title="账号昵称" :value="detail?.name" />
        <van-cell title="账号" :value="detail?.account" />
        <van-cell title="所属门店" :value="detail?.departmentName"  />
        <van-cell title="岗位类型" :value="detail?.positionName"  />
      </van-cell-group>
      <van-form @submit="onSubmit" class="bg-white mt-5 p-[12px] rounded-[6px]">
        <van-cell-group :border="false">
          <span class="text-[12px] text-[#666] py-2 pl-2 block text-[var(--van-primary-color)]"> (若手机号码不正确，可点击修改)</span>
          <van-field
            v-model="form.mobile"
            placeholder="请填写手机号"
            center
            clearable
            class="!bg-[#F0F2F2] mb-[20px] rounded-[6px]"
            :rules="[{ required: true, message: '请填写手机号' }]"
          >
            <template #left-icon>
              <van-icon name="phone-o" color="#999" class="pr-2" />
            </template>
          </van-field>
          <field-message
            v-model="form.authenticationCode"
            :mobile="form.mobile"
            class="!bg-[#F0F2F2] rounded-[6px]" />
        </van-cell-group>
        <div style="margin: 16px;">
          <van-button round block type="primary" native-type="submit">
            激活
          </van-button>
        </div>
      </van-form>
    </div>
  </div>
</template>

<style scoped>
.page {
  @apply w-full h-screen;
  .flex-col {
    flex-direction: column;
    gap: 5px;
    :deep(.van-cell__title), :deep(.van-field__value) {
      width: 100%;
    }
  }
}
</style>
