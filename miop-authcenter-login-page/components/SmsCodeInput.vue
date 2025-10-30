<template>
  <div class="message-code">
    <template v-if="$slots.default">
      <slot></slot>
    </template>
    <el-input autocomplete="off"
              v-else
              type="text"
              v-model="value"
              @change="oninput(modelValue)"
              @input="oninput(modelValue)"
              class="w-full border-none rounded-md focus:border-yellow-500 h-[42px]"
              placeholder="请输入验证码">
      <template #prefix>
        <el-icon class="el-icon-lock"><Lock /></el-icon>
      </template>
    </el-input>
    <el-button @click="sendMessage" :disabled="disabled" :plain="disabled" type="primary" size="large">{{ text }}</el-button>
  </div>
</template>

<script lang="ts" setup>
import {ElMessage, ElButton, ElInput, ElIcon} from 'element-plus';
import {Lock} from '@element-plus/icons-vue'
import {checkMobile, watch} from "#imports";
import {useLoginStore} from "~/stores/login";
import {getVerifyCode} from "~/composables/fetch";
const emmits = defineEmits(['update:modelValue', 'send-message'])
const slotDefault = !!useSlots().default;
const  props = defineProps<{
  modelValue?: String,
  mobile?: String
}>()

const value = computed({
  get() {
    return props.modelValue;
  },
  set(value) {
    emmits("update:modelValue", value);
  },
});
const loginTypeStore = useLoginStore()

const oninput = (modelValue: any) => {
  // emmits('update:modelValue', modelValue)
}

const countdown = ref(60)
const text = ref('发送验证码')
const disabled = ref(false)

//60s倒计时实现逻辑
function setTime() {
  //倒计时
  let time = countdown.value;
  let timer = setInterval(() => {
    if(time == 0) {
      clearInterval(timer);
      disabled.value = false;
      text.value = "获取验证码";
    } else {
      text.value =(time+'').padStart(2, '0') + '秒后重试';
      disabled.value = true;
      time--
    }
  },1000)
}
// 发送验证码请求
async function sendMessage() {
  if (slotDefault) {
    return emmits('send-message')
  }
  const mobile = props.mobile || loginTypeStore?.currentLoginType?.identifier;
  if (!mobile) return ElMessage.warning('请输入手机号！');
  if (!checkMobile(mobile)) return ElMessage.warning('请输入正确手机号码！');
  if (disabled.value) return;
  //get verifyCode
  const res = await getVerifyCode(mobile)
  if (!res.status) {
    ElMessage.error(res.message || '未知错误！');
    return;
  }
  setTime()
}

defineExpose({
  setTime
})
</script>

<style scoped>
.message-code{
  @apply flex w-full items-center overflow-hidden;
  gap: 10px;
}
</style>
