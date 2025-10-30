<template>
  <view class="content">
    <view style="height: 240px">
      <wd-swiper
        :list="assets.banner"
        img-mode="aspectFill"
        height="240"
        radius="0"
      />
    </view>
    <wd-cell-group border>
      <wd-cell
        title="质量类"
        label="官方提供产品维修安装服务"
        is-link
        @click="toForm('quality')"
      >
        <template #icon>
          <wd-icon
            :name="assets.quality"
            size="36px"
            style="padding-right: 5px"
          />
        </template>
      </wd-cell>
      <wd-cell
        title="服务类"
        label="您对我们的服务有什么建议，竭诚为您服务"
        is-link
        :border="false"
        @click="toForm('service')"
      >
        <template #icon>
          <wd-icon
            :name="assets.service"
            size="36px"
            style="padding-right: 5px"
          />
        </template>
      </wd-cell>
    </wd-cell-group>
    <wd-cell-group border>
      <wd-cell
        label="查询您的服务进度"
        is-link
        @click="uniNavigateTo({url: '/pages/serviceProgress/list'})"
      >
        <template #icon>
          <wd-icon
            :name="assets.process"
            size="36px"
          />
        </template>
        <template #title>
          <view class="u-slot-title">
            <text
              class="u-cell-text"
              style="margin-right: 10px;"
            >
              服务进度
            </text>
          </view>
        </template>
        <template #default>
          <wd-icon v-if="newProcessNum" name="notification" color="#e77f3a" size="22px"></wd-icon>
        </template>
      </wd-cell>
      <wd-cell
        title="服务评价"
        label="您的意见将会提升我们的服务水平"
        is-link
        @click="uniNavigateTo({ url: '/pages/evaluation/list'})"
      >
        <template #icon>
          <wd-icon
            :name="assets.evaluation"
            size="36px"
          />
        </template>
        <template #default>
          <wd-badge
            v-if="notEvaluateOrderNum"
            max="99"
            :modelValue="notEvaluateOrderNum"
          />
        </template>
      </wd-cell>
    </wd-cell-group>
    <view style="background-color: #FFFFFF;position: fixed;bottom: 0;left: 0;width: 100%;min-height: 126px;">
      <view style="padding: 10px 15px 0;font-size: 14px;color: #666666;">自助服务</view>
      <menus />
      <safe-bottom />
    </view>
  </view>
</template>

<script setup>
import {onLoad, onShow} from "@dcloudio/uni-app";
import {isMiniprogramH5, setHideNavigationBar, uniNavigateTo} from "../../utils/uni";
import {__GET} from "../../service/request";
import {onMounted, ref} from "vue";
import {useUserStore} from "../../stores/user";
import {useAuthorization} from "../../hooks/authorization";
import Menus from "./components/Menus.vue";
import {useWeiXinJs} from "../../stores/weixinjs";
import SafeBottom from "../../components/safe-bottom/safe-bottom.vue";

onMounted(() => {
  if(isMiniprogramH5()) {
    const $weiXinJs = useWeiXinJs() // 初始化微信 JS SDK
    $weiXinJs.init()
  }
})

const userStore = useUserStore()

onLoad(async function (query) {
  if (!userStore || !userStore.userInfo || !userStore.userInfo.customerId) {
    await useAuthorization(query)
  }
})

onShow(function () {
  // FIXED 直接访问当前页面，会跳过入口设置，需要单独再次设置头部
  setHideNavigationBar() // 设置navigation bar显隐
  getNotEvaluateOrderNum(userStore.userInfo.customerId)
  getNewProcessNum(userStore.userInfo.customerId)
})

const notEvaluateOrderNum= ref(null)
const newProcessNum= ref(null)
const total = ref(0)

function getNotEvaluateOrderNum(customerId) {
  __GET(`/consumerservice/order/evaluate/${customerId}/notEvaluateOrder/num`)
      .then(res => {
        if (res.status) {
          notEvaluateOrderNum.value = res.data
        }
      })
}

function getNewProcessNum(customerId) {
  __GET(`/consumerservice/order/${customerId}/new`)
      .then(res => {
        if (res.status) {
          newProcessNum.value = res.data
        }
      })
}

function toForm(type) {
  uniNavigateTo({url: `/pages/feedbackForm/order?from=${type}`})
}
</script>

<style lang="scss">
page {
  background-color: #f5f5f5;
  position: relative;
}
</style>
<style lang="scss" scoped>
.content {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: 170px;
  :deep(.wd-swiper__track) {
    border-radius: 0;
  }
  :deep(.wd-cell-group){
    margin-bottom: 12px;
    background-color: #ffffff;
  }
  :deep(.wd-icon--image){
    padding-right: 5px;
  }
  :deep(.wd-cell__left) {
    display: flex;
    align-items: center;
  }
  :deep(.wd-cell__wrapper) {
    align-items: center;
  }
}
</style>
