<script setup lang="ts">
import {OAuth} from "~/composables/oauth";
import {isMobile} from "vant/es/utils";

const props = defineProps({
  modelValue: {
    type: [Number, String],
    default: null
  },
  check: {
    type: Boolean,
    default: false
  },
  label: String,
  mobile: String,
})

const emit = defineEmits<{
  (e: "update:modelValue", val: any): void,
  (e: "onmessageerror", val: any): void,
}>()

const value = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
})

watch(value, (_value) => {
  if((_value+'').length > 6) {
    emit("update:modelValue", (_value+'').slice(0, 6))
  }
})

const count = ref(0)
function setCount() {
  count.value = 60
  const time = setInterval(() => {
    count.value--
    if(count.value <= 0) {
      clearInterval(time)
    }
  }, 1000)
}
async function sendMessage() {
  if(!props.mobile) return showToast("请输入手机号！")
  if(!isMobile(props.mobile)) return showToast("请输入正确的手机号！")
  const loading = showLoadingToast("加载中...")
  let resp
  if(props.check) {
    resp = OAuth.getVerifyCode(props.mobile)
  } else {
    resp = OAuth.sendSmsCode({ "type": "mobile", "userMobile": props.mobile})
  }
  const { status, code, message } = await resp.finally(() => {
    setCount()
    loading.close()
  })
  if(!status) {
    // 检查类型验证码，如果失败，重置计数器
    if(props.check) {
      count.value = 0
    }
    emit("onmessageerror", { code, message })
  }
}
</script>

<template>
  <van-field
    v-model="value"
    center
    :label="label"
    clearable
    placeholder="请输入短信验证码"
    :rules="[{ required: true, message: '请输入短信验证码' }]"
    :class="[label ? '' : '!bg-[#F0F2F2] rounded-[6px] !py-[5px]']"
  >
    <template v-if="!label" #left-icon>
      <van-icon name="shield-o" color="#999" class="pr-2" />
    </template>
    <template #button>
      <span v-if="count>0">{{count}}秒后重试</span>
      <van-button size="small" type="primary" @click="sendMessage" v-else>发送验证码</van-button>
    </template>
  </van-field>
</template>

<style scoped>

</style>
