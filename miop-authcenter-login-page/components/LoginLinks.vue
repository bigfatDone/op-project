<template>
  <div class="links">
    <a class="a-link" @click="showModel">没有账号？</a>
    <NuxtLink :to="password_forgot_url" target="_blank" class="a-link">
      忘记密码？
    </NuxtLink>
    <SignUpModal v-model="showSignUpModel" />
  </div>
</template>

<script lang="ts" setup>
import {onMounted} from "#imports";
import {useLoginStore} from "~/stores/login";

defineProps({
  isShow: {
    type: Boolean,
    default: false
  },
  currenType: {
    type: String,
    default: ''
  }
})
const showSignUpModel = ref(false)
const loginStore = useLoginStore()
const password_forgot_url = ref('/password-forgot')

onMounted(() => {
  if(!loginStore.loginQuery?.AppCode) {
    return
  }
  password_forgot_url.value = `/password-forgot?AppCode=${loginStore.loginQuery?.AppCode}&SubAppCode=${loginStore.loginQuery?.SubAppCode}`
})
const showModel = () => {
  showSignUpModel.value = true
}
</script>

<style lang="scss" scoped>
.links{
  @apply w-full flex justify-between text-base text-gray-600;
}
.a-link{
  @apply cursor-pointer text-[14px] hover:underline;
  &:hover {
    color: var(--el-color-primary);
    font-weight: bold;
  }
}
</style>
