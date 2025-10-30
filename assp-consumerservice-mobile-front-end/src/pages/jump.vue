<script setup>
import {onLoad} from "@dcloudio/uni-app";
import {ref} from "vue";
import {__GET} from "../service/request";
const src = ref(null)
const isLoading = ref(false)
const message = ref(null)
onLoad((query) => {
  fetchData(query.sc, query.sn)
})

async function fetchData(sc, sn) {
  isLoading.value = true
  const { status, data, message: _m } = await __GET('/consumerservice/anonymous/supplier/jumpUrl', {sn, sc}).finally(() => {
    isLoading.value = false
  })
  if(status && data) {
    window.location.replace(data)
  } else {
    message.value = _m || ''
    message.value && uni.setNavigationBarTitle({ title:  message.value})
  }
}
</script>

<template>
  <view class="content">
    <wd-loading color="var(--primary-color)" v-if="!isLoading" />
    <h1 v-if="message && !isLoading">
      {{ message }}
    </h1>
  </view>
</template>

<style scoped lang="scss">
.content {
  height: calc(100vh - 88px);
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
  flex-direction: column;
  gap: 20px;
}
::v-deep uni-page-head {
  display: none !important;
}
</style>
