<template>
  <view class="op-list-item" v-if="value" @click="selectConfirm">
    <view class="op-flex">
      <view class="op-list-item-group op-flex-xy-center" style="width: 80rpx; margin-bottom: 0">
        <view class="op-list-item-checkbox op-flex-xy-center" :class="{ active: value.checked }">
          <u-icon v-if="value.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
        </view>
      </view>
      <view class="op-flex-1">
        <view class="op-list-item-group op-flex op-flex-between op-flex-items-center">
          <view class="op-flex-1 op-flex">
            <sl-image width="80rpx" height="80rpx" shape="circle" :src="value.avatarUrl || value.faceUrl || defaultHead"></sl-image>
            <view class="op-list-item-name">{{ value.customerName }}</view>
          </view>
          <view class="op-list-item-tag" v-if="showTag">同手机号客户</view>
          <view v-if="showPlatform" class="op-list-item-platform">{{ value.subsidyTypeName }}</view>
        </view>
        <view class="op-list-item-group">
          <span class="op-list-item-tel">
            {{ value.customerTel }}
          </span>
          <sl-crm-tel-decrypt
            class="op-m-l-10"
            style="display: inline-block; vertical-align: middle"
            :tel="value.customerTel"
            :customerId="value.customerId"
            scene="customer_tel"
            @telDecrypt="
              (tel) => {
                $emit('telDecrypt', tel, index)
              }
            "
          ></sl-crm-tel-decrypt>
        </view>
        <view class="op-list-item-group">
          <span class="op-list-item-label">客户地址：</span>
          <span class="op-list-item-value">
            {{ (value.customerRegionText || '') + (value.customerAddress || '') }}
          </span>
        </view>
        <view class="op-flex op-flex-between">
          <view class="op-list-item-group">
            <span class="op-list-item-label">建档时间：</span>
            <span class="op-list-item-value">{{ formatDate(value.createDt, 'yyyy-MM-dd HH:mm') }}</span>
          </view>
          <view class="op-list-item-group">
            <span class="op-list-item-label">导购：</span>
            <span class="op-list-item-value" v-text="value.salesman"></span>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { formatDate } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'
export default {
  props: {
    value: {
      type: Object,
      default: null
    },
    index: {
      type: Number,
      default: null
    },
    showTag: {
      type: Boolean,
      default: false
    },
    showPlatform: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo'])
  },
  mounted() {},
  methods: {
    formatDate: formatDate,
    // 选择数据
    selectConfirm() {
      const newValue = this.$deepClone(this.value)
      newValue.checked = !this.value.checked
      this.$emit('input', newValue)
    }
  }
}
</script>
<style lang="scss" scoped>
.op-list-item {
  box-shadow: 0px 0 6rpx 0px rgba(0, 0, 0, 0.1);
  padding: 24rpx;
  background-color: #fff;
  margin-bottom: 24rpx;
  border-radius: 6rpx;
  &-group {
    border-radius: 3px;
    overflow: hidden;
    margin-bottom: 24rpx;
    position: relative;
  }
  &-checkbox {
    width: 36rpx;
    height: 36rpx;
    background-color: transparent;
    border: 1px solid #c8c9cc;
    border-radius: 100%;
    &.active {
      background-color: #4367ff;
      border-color: #4367ff;
    }
  }
  &-label,
  &-value {
    color: #999;
    font-weight: 400;
    font-size: 24rpx;
  }
  &-label {
    font-size: 26rpx;
    color: #333333;
  }
  &-name {
    line-height: 80rpx;
    font-size: 30rpx;
    font-weight: 500;
    margin-left: 24rpx;
  }
  &-tag {
    padding: 4rpx 10rpx;
    height: fit-content;
    border: 1px solid #4367ff;
    border-radius: 30rpx;
    font-size: 24rpx;
    color: #4367ff;
  }
  &-platform {
    margin-left: 10rpx;
    font-size: 30rpx;
  }
  &-tel {
    font-size: 28rpx;
    font-weight: 400;
    color: #0e8ee9;
  }
  &-btn {
    margin-left: 24rpx;
    &:first-child {
      margin-left: 0;
    }
  }
}
</style>
