<script setup lang="ts">
import AccountPopup from "~/components/mobile/AccountPopup.vue";
import { OAuth } from "~/composables/oauth";
import {QueryType, LoginForm} from "~/composables/type";
definePageMeta({
  layout: "mobile"
})
interface QType extends QueryType , LoginForm {
  token: string
}
const show = ref(false)
const route = useRoute()
const router = useRouter()
let accountNumberInfo = ref([] as any)
const userInfo = computed(() => {
  return accountNumberInfo.value.find((item: any) => item.id === route.query.userId) || {}
})
const query = ref<QType>(<QType>route.query)
  console.log(route)
const back = () => {
  router.back()
}
async function fetchData(token: string) {
  const { status, data } = await OAuth.getUserQueryAccountPosition({ "Oauth2-Accesstoken": token })
  if(status) {
    accountNumberInfo.value = data || []
  }
}
onMounted(() => {
  fetchData(query.value.token)
})
</script>

<template>
  <van-nav-bar title="个人中心" left-arrow @click-left="back()" />
  <div class="page__content">
    <div class="card">
      <img class="rounded-[50%] h-[80px] w-p[80px] bg-green-500 border-[1px]"
          src="https://fastly.jsdelivr.net/npm/@vant/assets/ipad.jpeg" alt="">
      <div class="pl-2 leading-6">
        <div>{{ userInfo.name }} <van-tag class="ml-2 !px-[3px] !py-[2px]" type="primary" plain>{{ userInfo.positionName }}</van-tag></div>
        <div>{{ userInfo.mobile }}</div>
        <div class="font-light text-gray-500">{{ userInfo.orgName }}</div>
      </div>
    </div>

    <div class="flex flex-col gap-4 mt-5">
      <van-button type="primary" @click="show=!show" round block>账号切换</van-button>
      <van-button type="primary" round block>使用账号登录</van-button>
      <van-button type="info" round block class="bg-white">退出登录</van-button>
    </div>
    <account-popup v-model="show" :account-list="accountNumberInfo" />
  </div>
</template>

<style lang="scss" scoped>
.page__content {
  @apply px-[24px] p-[12px] pt-[18px];
  .card {
    @apply bg-white p-2 rounded-[8px] flex;
  }
}
</style>
