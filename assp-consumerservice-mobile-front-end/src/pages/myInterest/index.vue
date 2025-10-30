<script setup>
import {fullOssUrl} from "../../utils/format";
import {uniNavigateTo} from "../../utils/uni";
</script>

<template>
  <view class="card" @click="uniNavigateTo({ url : '/pages/myInterest/myWarrantyCardList'})">
    <view class="card-left">
      <wd-img
        :src="fullOssUrl('miniprogram/assp-consumer-service/icon/我的保修卡.png')"
        width="68px"
        height="68px"
        radius="6px"
      />
      <view class="sub-title">我的保修卡</view>
    </view>
    <view class="card-right">当前仅限智能马桶的产品，其他产品敬请期待。报修时，保修期限以保修卡为准。</view>
  </view>
  <view class="card" @click="uniNavigateTo({ url : '/pages/myInterest/activateWarrantyCard'})">
    <view class="card-left">
      <wd-img
        :src="fullOssUrl('miniprogram/assp-consumer-service/icon/激活保修卡.png')"
        width="68px"
        height="68px"
        radius="6px"
      />
      <view class="sub-title">激活保修卡</view>
    </view>
    <view class="card-right">当前仅限智能马桶的产品，其他产品敬请期待。激活报修卡，为您的产品保驾护航。</view>
  </view>
</template>

<style>
page {
  background-color: #f5f5f5;
  padding: 15px;
}
</style>
<style scoped lang="scss">
.card {
  background-color: #FFFFFF;
  padding: 15px;
  box-sizing: border-box;
  display: flex;
  border-radius: 6px;
  overflow: hidden;
  &-left {
    display: flex;
    flex-direction: column;
    .sub-title {
      color: #333333;
      line-height: 32px;
      font-size: 14px;
      text-align: center;
      white-space: nowrap;
    }
  }
  &-right {
    padding-left: 10px;
    padding-top: 10px;
    //background-color: #f0ad4e;
    color: #666666;
    font-size: 13px;
  }
}
.card + .card {
 border-top: solid 1px #ededed;
}
</style>
