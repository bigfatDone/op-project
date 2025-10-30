<template>
  <view
    v-if="item"
    class="list-item"
  >
    <view
      class="list-item__top"
      @click="$emit('click', item)"
    >
      <view class="list-item__top-title">
        <wd-icon
          :name="assets.shop"
          size="28px"
          color="#CCCCCC"
        />
        <text>订购门店：{{ item.shopName || '暂无' }}</text>
      </view>
      <view class="list-item__top-status">
        <slot name="titleRight" />
      </view>
    </view>
    <view class="list-item__group-cell">
      <view
        v-if="showCheckbox"
        class="list-item__checkbox"
      >
        <wd-icon
          v-if="checked"
          name="checkmark-circle-fill"
          color="#F76B1C"
          size="24"
        />
        <view
          v-else
          class="checkmark-circle"
        />
      </view>
      <view @click="$emit('click', item)">
        <view class="list-item__cell">
          <wd-icon name="location" size="19px" color="#666666"></wd-icon>
          <text>我的地址：{{ (item.customerRegionText||'') +' '+ item.customerAddress || '暂无' }}</text>
        </view>
        <view class="list-item__cell">
          <wd-icon name="clock" size="16px"></wd-icon>
          <text>合同签订：{{ ((item.contractSignDt || item.contractSignTime) && dateFormat((item.contractSignDt || item.contractSignTime), 'YYYY-MM-DD HH:mm:ss')) || '暂无' }}</text>
        </view>
        <view class="list-item__cell">
          <wd-icon name="app" size="16px"></wd-icon>
          <text>订购品类：{{categoryName(item)}}</text>
        </view>
        <view
          v-if="item.orderNo"
          class="list-item__cell"
          style="color: #999999;"
        >
          <text>售服单：{{ item.orderNo }}</text>
          <text
            style="color: #7C8DBB;padding-left: 10px"
            @click.stop="uniSetClipboardData(item.orderNo)"
          >
            复制
          </text>
        </view>
        <view
          v-if="item.no && item.mainContractNo"
          class="list-item__cell"
          style="color: #999999;display: flex;justify-content: space-between;align-items: flex-start;"
        >
          <text>单号：{{ `${item.no}-${item.mainContractNo}` }}</text>
          <text
            style="color: #7C8DBB;padding-left: 10px;width: 40px;"
            @click.stop="uniSetClipboardData(`${item.no}-${item.mainContractNo ||''}`)"
          >
            复制
          </text>
        </view>
      </view>
      <view class="buttons">
        <slot name="buttons" />
      </view>
    </view>
  </view>
</template>

<script setup>

import {__DEV__} from "../utils/constant";
import {CDBH, ZNMT} from "../pages/feedbackForm/components/constant";

defineProps({
  item: {
    type: Object,
    default: () => { }
  },
  checked: {
    type: Boolean,
    default: false
  },
  showCheckbox: {
    type: Boolean,
    default: false
  }
})

defineEmits(['click'])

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
<style lang="scss" scoped>

.list-item {
    padding: 12px;
    background-color: #ffffff;
    box-sizing: border-box;
    border-radius: 6px;
    margin-bottom: 12px;
    &__cell {
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      color: #666666;
      line-height: 26px;
    }
    &__top {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      font-size: 14px;
      padding-bottom: 6px;
      &-title {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 16px;
        color: #333333;
        font-weight: 600;
      }
      &-status {
        color: var(--primary-color);
      }
    }
    &__group-cell {
      padding-left: 40px;
      position: relative;
    }
    &__checkbox {
      position: absolute;
      left: 5px;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      .checkmark-circle{
        height: 20px;
        width: 20px;
        border-radius: 50%;
        border: solid 2px #ededed;
      }
    }
    &__cell {
      display: flex;
      align-items: center;
      font-size: 12px;
      color: #666666;
      line-height: 22px;
      word-break: break-all;
      ::v-deep .uv-icon {
        margin-right: 5px;
        .uv-icon__icon {
          color: #666666 !important;
        }
      }
    }
    .buttons{
      display: flex;
      gap: 10px;
      margin-top: 12px;
      justify-content: flex-end;
    }
  }
</style>
