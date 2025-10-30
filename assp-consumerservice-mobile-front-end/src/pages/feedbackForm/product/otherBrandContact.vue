<script setup>

import {uniNavigateBack} from "../../../utils/uni";
import {ref} from "vue";
import {onLoad} from "@dcloudio/uni-app";
import {fullOssUrl} from "../../../utils/format";

function callPhone(phoneNumber) {
  uni.makePhoneCall({
    phoneNumber
  })
}

const brandInfo = ref(null)
onLoad((option) => {
  if(option.item) {
    brandInfo.value = JSON.parse(option.item)
  }
})

</script>

<template>
<view class="other-page" v-if="brandInfo">
  <h5 style="margin-bottom: 20px;margin-top: 100px;">{{brandInfo.brandName}}</h5>
  <wd-img :src="fullOssUrl(brandInfo.brandQrcode)" height="240" width="240" />
  <view style="margin-top: 30px;font-size: 14px;margin-bottom: 30px">
    请直接联系合作品牌售后<br/>
    公众号报修或拨打
    <span style="color:var(--primary-color);font-size: 15px;" @click="callPhone(brandInfo.phoneNumber)">
      <wd-icon name="call" size="22px"></wd-icon>
      {{ brandInfo.phoneNumber }}</span>
  </view>
  <wd-button type="primary" @click="uniNavigateBack" plain>返回</wd-button>
</view>
</template>

<style scoped lang="scss">
.other-page{
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
}
</style>
