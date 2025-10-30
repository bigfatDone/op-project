<template>
  <view v-if="item" class="project-item">
    <view @click="jumpProjectDetail(item)" class="op-p-x-base op-p-b-lg">
      <view class="customer-head op-flex-y-center">
        <text class="active-title">创建时间：</text>
        <text class="active-text">{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm') }}</text>
      </view>
      <u-line color="#EAEAEA" />
      <view class="customer-info op-flex-y-center op-flex-between">
        <view class="customer-data">
          <view class="op-flex op-flex-between">
            <view class="op-nowrap">{{ item.name }}</view>
            <view>{{ item.statusDesc }}</view>
          </view>
          <view class="op-flex op-flex-between">
            <view class="customer-name op-nowrap op-flex-y-center">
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
          <view class="op-m-t-20 op-flex-y-center op-flex-between">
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
          </view>
        </view>
      </view>
      <view class="op-flex op-flex-between">
        <view>{{ item.companyName }}</view>
        <view>{{ item.assignTypeDesc }}</view>
      </view>
    </view>
    <view v-if="footerMenuList.length" class="customer-button op-flex-xy-center op-flex-end">
      <template v-for="(bitem, bindex) in footerMenuList">
        <view v-if="item.status === bitem.status" :key="bindex" class="customer-button-item" @click="operate(bitem)">
          {{ bitem.name }}
        </view>
      </template>
    </view>
  </view>
</template>

<script>
import { formatDate } from '@/utils/tools'
import { makePhoneCallInServiceNo } from '@/store/crm/Customer.class.js'
export default {
  props: {
    // 当前项目信息
    item: {
      type: Object,
      default: null
    },
    // 客户模块底部按钮
    btnList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      footerMenuList: [],
      serviceVal: [],
      showMeasurePopup: true
    }
  },
  watch: {
    item: {
      deep: true,
      immediate: true,
      handler() {
        this.getFooterMenu()
      }
    },
    btnList: {
      deep: true,
      handler() {
        this.getFooterMenu()
      }
    }
  },
  methods: {
    formatDate,
    getFooterMenu() {
      this.footerMenuList = this.btnList.filter((bitem) => bitem.status === this.item.status)
    },
    async jumpProjectDetail(item) {
      this.$jumpTo({
        name: 'project-detail',
        params: {
          projectId: item.id,
          serviceId: item.serviceId,
          serviceNo: item.serviceNo,
          statusDesc: item.statusDesc
        }
      })
    },
    async operate(item) {
      if (item.name === '资料审核') {
        this.$jumpTo({
          name: 'data-auth',
          params: {
            projectId: this.item.id,
            serviceId: this.item.serviceId,
            serviceNo: this.item.serviceNo,
            name: this.item.name
          }
        })
      }
      if (item.name === '电子签约') {
        this.$jumpTo({
          name: 'contract-sign',
          params: {
            projectId: this.item.id,
            serviceId: this.item.serviceId
          }
        })
      }
    },
    // 打电话
    async makePhoneCall(item) {
      makePhoneCallInServiceNo(item)
    }
  }
}
</script>
<style lang="scss" scoped>
.project-item {
  border-radius: 12rpx;
  overflow: hidden;
  background: #fff;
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
        line-height: 1.5;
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
    }
  }
}

.customer-button {
  height: 64rpx;
  color: #4367ff;
  font-size: 26rpx;
  font-weight: 400;
  padding: 0 24rpx 24rpx;
  .customer-button-item {
    width: calc(100% / 4 - 16rpx);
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
