<template>
  <div>
    <PageWarp title="申请飞书账号" class="bg-green-50 pb-14" :on-back="handleBack">
      <div class="mt-10">
        <div class="mx-auto w-10/12 mb-5 text-16px text-[#444]">请选择商场</div>
        <div
          :class="
            userInfo.id === list.id
              ? 'rounded mx-auto w-10/12 flex items-center mt-2 mb-8 bg-[#fff] p-4 relative border border-solid border-teal-500'
              : 'rounded mx-auto w-10/12 flex items-center mt-2 mb-8 bg-[#fff] p-4 relative'
          "
          v-for="(list, index) in accountNumberInfo"
          :key="index"
          @click="selectedUser(list)"
        >
          <div class="ml-5">
            <div>
              <span class="mr-2">{{ list.orgNo }}</span>
            </div>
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
import { getUserQueryAccountPosition } from '@/api/login'
import { showToast } from 'vant'
import { ref } from 'vue'
import router from '@/router'
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
const userInfo = ref<any>({})
let accountNumberInfo = ref([] as any)
getUserQueryAccountPosition().then(res => {
  if (res.status) {
    const filteredData = res.data.filter((item: { orgNo: string }) => item.orgNo !== 'OPPEIN.COM')
    const uniqueData = Array.from(
      new Map(filteredData.map((item: { orgId: any }) => [item.orgId, item])).values()
    )
    accountNumberInfo.value = uniqueData
    accountNumberInfo.value.forEach((item: any) => {
      if (item.id === userStore.userInfo?.id) {
        userInfo.value = item
      }
    })
  }
})
function selectedUser(list: any) {
  userInfo.value = list
}

function handleBack() {
  router.push('/')
}

function onConfirm() {
  if (userInfo.value.id) {
    router.push({
      path: '/applyFeishuAccount',
      query: {
        orgNo: userInfo.value.orgNo,
        orgName: userInfo.value.orgName,
        orgId: userInfo.value.orgId,
        departmentId: userInfo.value.departmentId,
        positionType: userInfo.value.positionType,
        mobile: userInfo.value.mobile,
        name: userInfo.value.name,
      },
    })
  } else {
    showToast('请选择商场')
  }
}
</script>
<style scoped>
.a {
  max-width: 600px;
}
</style>
