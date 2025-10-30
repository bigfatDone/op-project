<template>
  <div>
    <PageWarp title="申请飞书账号" class="bg-green-50 pb-14" :on-back="handleBack">
      <div class="mt-10">
        <div class="mx-auto w-10/12 mb-5 text-16px text-[#444]">请选择MTDS主账号</div>
        <div
          :class="
            userInfo.id === list.id
              ? 'rounded mx-auto w-10/12 flex items-center mt-2 mb-10 bg-[#fff] p-4 relative border border-solid border-teal-500'
              : 'rounded mx-auto w-10/12 flex items-center mt-2 mb-10 bg-[#fff] p-4 relative'
          "
          v-for="(list, index) in accountNumberInfo"
          :key="index"
          @click="selectedUser(list)"
        >
          <img class="rounded-full w-14 h-14 overflow-hidden object-cover" :src="imgUrl" />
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
            v-if="userInfo.id === list.id"
            class="px-1 absolute right-0 top-0 leading-5 rounded bg-teal-100 text-teal-500 text-sm align-middle"
          >
            当前
          </span>
        </div>
      </div>
    </PageWarp>
    <div class="fixed bottom-6 left-1/12 w-10/12">
      <button class="w-full h-12 bg-green-400 text-white rounded-full text-base" @click="onConfirm">
        确 认
      </button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useUserStore } from '@/store/modules/user'
import { getUserQueryAccountPosition } from '@/api/login'

import { ref, onMounted } from 'vue'
import router from '@/router'
const userStore = useUserStore()
const userInfo = ref<any>({})
let accountNumberInfo = ref([] as any)
const imgUrl = ref(`${import.meta.env.BASE_URL}image/avator.png`)
getUserQueryAccountPosition().then(res => {
  if (res.status) {
    accountNumberInfo.value = res.data
  }
})
function selectedUser(list: any) {
  userInfo.value = list
}

function handleBack() {
  router.push('/')
}

function onConfirm() {
  router.push('/applyFeishuAccount')
}

onMounted(() => {
  userInfo.value = userStore.userInfo || {}
})
</script>
<style scoped>
.a {
  max-width: 600px;
}
</style>
