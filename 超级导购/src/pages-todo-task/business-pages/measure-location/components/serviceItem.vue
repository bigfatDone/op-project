<template>
  <view v-if="item" class="op-service-no-item">
    <view class="op-p-l-base op-p-r-base op-p-b-lg" @click="changeItem">
      <view class="customer-info op-flex-y-center op-flex-between">
        <view class="customer-data">
          <view class="op-flex op-flex-between">
            <view class="customer-name op-nowrap" @longpress="$copyText(item.customerName, '客户姓名')">
              {{ item.customerName }}
            </view>
            <view class="customer-phone op-flex op-flex-y-center" @click.stop="makePhoneCall(item)">
              <view class="customer-phone-icon op-flex-xy-center">
                <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
              </view>
              <view class="customer-phone-text" @longpress="$copyText(item.customerTel, '客户手机号')">
                {{ item.customerTel || '暂无手机号' }}
              </view>
            </view>
          </view>
          <view class="op-m-t-20">
            <view @longpress="$copyText(`${item.customerRegionText || ''}${item.customerAddress || ''}`, '客户地址')">
              <sl-icon
                :label="
                  item.customerRegionText || item.customerAddress
                    ? `${item.customerRegionText || ''}${item.customerAddress || ''}`
                    : '客户暂未填写地址'
                "
                labelPos="right"
                labelSize="26rpx"
                labelColor="#666"
                space="6"
                name="weizhi"
                color="#CCCCCC"
                size="16"
              ></sl-icon>
            </view>
            <!-- <view class="customer-source" v-if="item.sourceChannelText">{{ item.sourceChannelText }}</view> -->
          </view>
        </view>
      </view>

      <div class="service-flag op-flex op-flex-warp">
        <view class="item op-p-y-sm op-flex op-flex-y-center" style="min-width: 145px">
          <view class="op-brand" :class="['op-' + item.brand]"></view>
          <view class="op-category" :class="['op-' + item.category]"></view>
          <view class="op-brand-category-desc">{{ item.customerStatusText }}</view>
          <view class="op-brand-category-desc">({{ item.workflowNodeStatusText }})</view>
        </view>
      </div>
      <div class="op-flex op-m-y-20">
        <view class="op-flex-1 op-flex">
          <view class="op-p-r-10">
            <u-tag text="导购" size="mini" type="info" bgColor="#f5f5f5" borderColor="#ccc" color="#888"></u-tag>
          </view>
          <u-text :text="item.salesman || '未指定责任人'" color="#888" :size="13"></u-text>
        </view>
        <view class="op-flex-1 op-flex">
          <view class="op-p-r-10">
            <u-tag text="设计师" size="mini" type="info" bgColor="#f5f5f5" borderColor="#ccc" color="#888"></u-tag>
          </view>
          <u-text :text="item.designer || '暂无设计师'" color="#888" :size="13"></u-text>
        </view>
      </div>
      <view class="op-flex">
        <view class="op-p-r-10">
          <u-tag text="任务负责人" size="mini" type="info" bgColor="#f5f5f5" borderColor="#ccc" color="#888"></u-tag>
        </view>
        <u-text :text="item.assigneeNames || '未指定责任人'" color="#888" :size="13"></u-text>
      </view>
    </view>
  </view>
</template>

<script>
import { makePhoneCallInServiceNo } from '@/store/crm/Customer.class.js'

export default {
  props: {
    // 当前客户信息
    item: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      serviceVal: []
    }
  },
  methods: {
    // 打电话
    async makePhoneCall(item) {
      makePhoneCallInServiceNo(item)
    },
    changeItem() {
      console.log(this.item)
      this.$emit('changeParent', { ...this.item })
    }
  }
}
</script>
<style lang="scss" scoped>
.op-service-no-item {
  border-radius: 12rpx;
  overflow: hidden;
  position: relative;
  .customer-head {
    padding: 21rpx 0;
    .active-title {
      font-size: 24rpx;
      color: #666;
      font-weight: 400;
    }
    .active-text {
      font-size: 24rpx;
      color: #666;
      font-weight: 500;
    }
    .active-store {
      display: flex;
      .title {
        font-size: 24rpx;
        font-weight: 400;
        color: #333;
        margin-right: 8rpx;
      }
      .num {
        font-size: 32rpx;
        font-weight: 600;
        color: #333;
        display: inline-block;
        line-height: 1;
      }
    }
  }
  .customer-info {
    padding: 24rpx 0;
    .customer-data {
      flex: 1;
      .customer-name {
        font-size: 38rpx;
        font-weight: 600;
        max-width: 310rpx;
        padding-right: 30rpx;
        color: #333;
        line-height: 1;
        position: relative;
        z-index: 1;
        &::after {
          content: '';
          position: absolute;
          height: 22rpx;
          background: linear-gradient(90deg, #d0ddff 0%, #ffffff 100%);
          border-radius: 11px;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: -1;
        }
      }
      .customer-phone {
        z-index: 1;
        &-icon {
          width: 30rpx;
          height: 30rpx;
          background-color: #06c285;
          border-radius: 30rpx;
          transform: rotateY(180deg);
          margin-right: 12rpx;
        }
        &-text {
          font-size: 28rpx;
          font-weight: 600;
          color: #333;
        }
      }
      .customer-source {
        white-space: nowrap;
        font-size: 22rpx;
        font-weight: 400;
        padding: 2rpx 12rpx;
        border-radius: 18rpx;
        color: #7183b4;
        border: 1rpx solid #7183b4;
        margin-left: 20rpx;
      }
    }
  }
  .service-flag {
    flex-wrap: wrap;
    background: #f5f6f8;
    border-radius: 12rpx;
    padding: 12rpx;
    .item-checkbox {
      width: 36rpx;
      padding-right: 10rpx;
      // padding-top: 28rpx;
    }
  }
}

.customer-button {
  height: 64rpx;
  color: #4367ff;
  font-size: 26rpx;
  font-weight: 400;
  padding: 20rpx 24rpx 24rpx;
  .customer-button-item {
    width: calc(100% / 5 - 16rpx);
    text-align: center;
    line-height: 64rpx;
    border: 1rpx solid #e5f0fd;
    background-color: #f6faff;
    border-radius: 999rpx;
  }
  .disabled {
    color: #ccc;
  }
}
</style>
<style>
.service-flag-box {
  display: flex;
  flex-wrap: wrap;
  flex-direction: row;
  /* width: 280px; */
}
</style>
