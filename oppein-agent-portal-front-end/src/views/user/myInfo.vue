<template>
  <div>
    <PageWarp title="个人中心" class="bg-green-50" :on-back="handleBack">
      <div class="mx-auto w-10/12 flex items-center mt-40 mb-10" v-if="!isChangeUser">
        <img class="rounded-full w-14 h-14 overflow-hidden object-cover" :src="userStore.avatar" />
        <div class="ml-5">
          <div>
            <span class="mr-2">{{ userStore.userInfo?.name }}</span>
            <span
              class="leading-5 px-2 rounded border border-solid border-teal-500 text-teal-500 text-sm align-middle"
            >
              {{ userStore.positionName }}
            </span>
          </div>
          <div class="text-sm text-gray-500 my-1">{{ userStore.userInfo?.mobile }}</div>
          <div class="text-sm text-gray-500">{{ userStore.userInfo?.orgName }}</div>
        </div>
      </div>
      <div class="mt-10" v-if="isChangeUser">
        <div class="mx-auto w-10/12 mb-5 text-16px text-[#444]">轻触头像以切换账号</div>
        <div
          class="mx-auto w-10/12 flex items-center mt-2 mb-10 bg-[#fff] p-4 relative"
          v-for="(list, index) in accountNumberInfo"
          :key="index"
          @click="selectedUser(list)"
        >
          <img
            class="rounded-full w-14 h-14 overflow-hidden object-cover"
            :src="userStore.avatar"
          />
          <div class="ml-5">
            <div>
              <span class="mr-2">{{ list.name }}</span>
              <span
                class="leading-5 px-2 rounded border border-solid border-teal-500 text-teal-500 text-sm align-middle"
              >
                {{ list.positionName }}
              </span>
            </div>
            <div class="text-sm text-gray-500 my-1">{{ list.mobile }}</div>
            <div class="text-sm text-gray-500">{{ list.orgName }}</div>
          </div>
          <span
            v-if="userStore.userInfo?.id === list.id"
            class="px-1 absolute right-0 top-0 leading-5 rounded bg-teal-100 text-teal-500 text-sm align-middle"
          >
            当前
          </span>
        </div>
      </div>
      <div v-if="!isChangeUser">
        <van-button type="success" round block class="!mx-auto !w-10/12 !mb-4" @click="changeUser"
          >切换账号</van-button
        >
        <van-button
          type="success"
          round
          block
          class="!mx-auto !w-10/12 !mb-4"
          v-btn-permission="'password_login'"
          @click="toAccountLogin"
          v-if="!inApp() && !inMiniProgram() && userStore.isOppein"
          >账号密码登录</van-button
        >
        <van-button
          round
          block
          class="!mx-auto !w-10/12"
          v-if="!inApp() && !inMiniProgram()"
          @click="userStore.logout"
          >退出登录</van-button
        >
      </div>
    </PageWarp>
  </div>
</template>
<script setup lang="ts">
import { useUserStore } from '@/store/modules/user'
import { vBtnPermission } from '@/directives/btnPermission'
import { getUserQueryAccountPosition, userSwitchPosition } from '@/api/login'
import { showLoadingToast, showSuccessToast } from 'vant'
import { APP_CODE, SUB_APP_CODE } from '@/constant/system'

import { ref } from 'vue'
import { inApp, inMiniProgram } from '@/utils/browser'
import router from '@/router'
const userStore = useUserStore()
let isChangeUser = ref(false)
let accountNumberInfo = ref([] as any)

function changeUser() {
  isChangeUser.value = true
}
getUserQueryAccountPosition().then(res => {
  if (res.status) {
    accountNumberInfo.value = res.data
  }
})
function selectedUser(list: any) {
  showLoadingToast({
    message: '账号切换中...',
    forbidClick: true,
  })
  userSwitchPosition({ id: list.id }).then(res => {
    if (res.status) {
      sessionStorage.removeItem('user')
      setTimeout(() => {
        showSuccessToast('账号切换成功')
        location.reload()
      }, 1000)
    }
  })
}

function toAccountLogin() {
  userStore.removeUserInfo()
  window.location.href = `${
    import.meta.env.VITE_AUTH_URL
  }?AppCode=${APP_CODE}&SubAppCode=${SUB_APP_CODE}&client_redirect_uri=${encodeURIComponent(
    location.href
  )}&type=account`
}

function handleBack() {
  router.push('/')
}
</script>
<style scoped>
.a {
  max-width: 600px;
}
</style>
