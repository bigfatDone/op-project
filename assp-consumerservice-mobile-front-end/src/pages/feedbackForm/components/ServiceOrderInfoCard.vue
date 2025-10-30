<script setup>

import {dateFormat} from "../../../utils/format";
import {onMounted, ref} from "vue";
import ServiceOrderInfoCardSkeleton from "./ServiceOrderInfoCardSkeleton.vue";
import {__DEV__} from "../../../utils/constant";
import {CDBH, ZNMT} from "./constant";
const props = defineProps({
  serviceOrderInfo: {
    type: Object,
    default: () => {}
  },
  isSelector: {
    type: Boolean,
    default: false
  }
})
const showCollapse = ref(false)
const isLoading = ref(true)

onMounted(() => {
  setTimeout(() => {
    isLoading.value = false
  }, 250)
  showCollapse.value = props.isSelector;
})
const emits = defineEmits(["onSelect"])
function oncollapse() {
  if(props.isSelector) {
    emits("onSelect")
  } else {
    showCollapse.value = !showCollapse.value
  }
}

function categoryName(item) {
  if(item.otherCategory) {
    const forTest = (__DEV__? `${item.categoryName}-` : '')
    if(item.otherCategory === CDBH) {
      return forTest+"厨电百货"
    }
    if(item.otherCategory === ZNMT) {
      return forTest+"智能马桶"
    }
  }
  return item.brandName + item.categoryName
}
</script>

<template>
  <wd-cell
    title="合同号信息"
    :border="false"
    custom-class="wd-cell-custom-class"
  />
  <service-order-info-card-skeleton v-if="isLoading || !serviceOrderInfo" />
  <view class="order-info" v-else>
    <view
      class="order-title"
      @click="oncollapse"
    >
      <view class="order-title__left">
        <wd-icon
          name="home"
          size="28px"
          color="#F76B1C"
        />
        <text>订购门店：{{ serviceOrderInfo.shopName }}</text>
      </view>
      <wd-icon v-if="isSelector" name="search1" size="22px"></wd-icon>
      <wd-icon
        v-else
        :name="!showCollapse? 'arrow-down' : 'arrow-up'"
        size="16px"
        color="#666666"
      />
    </view>
    <wd-transition
      :show="showCollapse"
      mode="fade"
      v-if="Object.keys(serviceOrderInfo).length>1"
    >
      <view class="order-info__detail">
        <view class="list-item__cell">
          <wd-icon
            name="location"
            size="18"
            color="#666666"
          />
          <text>我的地址：{{ serviceOrderInfo.customerRegionText }}{{ serviceOrderInfo.customerAddress }}</text>
        </view>
        <view class="list-item__cell">
          <wd-icon
            name="clock"
            size="16"
            color="#666666"
          />
          <text>合同签订：{{ serviceOrderInfo.contractSignTime && dateFormat(serviceOrderInfo.contractSignTime, 'YYYY-MM-DD HH:mm:ss') || '暂无' }}</text>
        </view>
        <view class="list-item__cell">
          <wd-icon
            name="app"
            size="18"
            color="#666666"
          />
          <text>订购品类：{{ categoryName(serviceOrderInfo) }}</text>
        </view>
        <view
          class="list-item__cell"
          style="color: #999999;display: flex;justify-content: space-between;align-items: flex-start;"
        >
          <text>单号：{{ `${serviceOrderInfo.serviceOrderNo}-${serviceOrderInfo.mainContractNo}` }}</text>
          <text
            style="color: #7C8DBB;width: 40px;"
            @click="uniSetClipboardData(serviceOrderInfo.serviceOrderNo)"
          >
            复制
          </text>
        </view>
      </view>
    </wd-transition>
  </view>
</template>

<style scoped lang="scss">
.order-info {
  border-radius: 6px;
  overflow: hidden;
  margin: 0 12px 5px;
  &__detail {
    padding-left: 20px;
    background-color: #FFFFFF;
    padding-bottom: 12px;
    .list-item__cell {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      color: #666666;
      line-height: 26px;
    }
  }
}
.order-title {
  background-color: #ffffff;
  padding: 10px;
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: 600;
  justify-content: space-between;
  &__left {
    display: flex;
    gap: 10px;
    align-items: center;
  }
}
</style>
