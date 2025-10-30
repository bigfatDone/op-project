<template>
  <view v-if="item" class="op-service-no-item">
    <view @click="jumpServiceNoInfo(item)" class="op-p-x-lg" :class="{ 'op-p-b-lg': !showMenu }">
      <view class="customer-info op-flex-y-center op-flex-between">
        <view class="update-tag" v-if="!item.isRead">有变更</view>
        <view class="customer-data">
          <view class="op-flex op-flex-between">
            <view class="op-flex-y-center">
              <view class="customer-name op-nowrap op-flex op-flex-y-center" @longpress="$copyText(item.customerName, '客户姓名')">
                {{ item.customerName }}
              </view>
              <view v-if="item.isTodoTaskTimeout" class="customer-timeout-tag">超时</view>
            </view>
            <view class="customer-phone op-flex op-flex-y-center" @click.stop="makePhoneCall(item)">
              <view class="customer-phone-icon op-flex-xy-center">
                <u-icon name="phone-fill" color="#FFF" size="10"></u-icon>
              </view>
              <view class="customer-phone-text" @longpress="$copyText(item.customerTel, '客户手机号')" :class="{ 'op-p-r-20': !showMenu }">
                {{ item.customerTel || '暂无手机号' }}
              </view>
              <sl-crm-tel-decrypt
                class="op-m-l-10"
                :tel="item.customerTel"
                :customerId="item.customerId"
                scene="customer_tel"
                @telDecrypt="
                  (tel) => {
                    $emit('telDecrypt', tel, index)
                  }
                "
              ></sl-crm-tel-decrypt>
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
            <!-- <view class="task-status">初尺</view> -->
            <view
              v-if="item.customerType"
              class="customer-type"
              :class="item.customerType === 'CE_WEI_DING' ? 'ce-wei-ding' : 'ding-wei-ce'"
            >
              {{ item.customerTypeText }}
            </view>
          </view>
        </view>
      </view>
      <view class="shop-info op-m-b-base">
        <view class="op-flex op-flex-wrap op-flex-y-center">
          <view class="shop-info-item" @longpress="$copyText(item.salesman, '导购')">
            <sl-icon
              :label="`导购：${item.salesman || '暂无'}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#666"
              space="6"
              name="icon-daogou"
              color="#666"
              size="17"
            ></sl-icon>
          </view>
          <view
            class="shop-info-item"
            @longpress="$copyText(item.designers && item.designers.length > 0 ? item.designers.join(',') : '暂无', '设计师')"
          >
            <sl-icon
              :label="`设计师：${item.designers && item.designers.length > 0 ? item.designers.join(',') : '暂无'}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#666"
              space="6"
              name="icon-jiazhuangshejishi"
              color="#666"
              size="17"
            ></sl-icon>
          </view>
        </view>
        <view class="op-flex op-flex-wrap op-flex-y-center op-m-t-10">
          <view class="shop-info-item" @longpress="$copyText(item.shopName, '门店')">
            <sl-icon
              :label="`门店：${item.shopName || '暂无'}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#666"
              space="6"
              name="icon-tongshangchangdaidan"
              color="#666"
              size="17"
            ></sl-icon>
          </view>
        </view>
      </view>
      <view class="service-flag op-m-b-lg op-flex op-flex-warp">
        <view v-for="(item2, index2) in item.orderList" :key="index2" class="op-p-y-sm op-flex op-flex-y-center op-m-r-sm">
          <view class="op-brand" :class="['op-' + item2.brand]"></view>
          <view class="op-category" :class="['op-' + item2.category]"></view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { objectToQuery } from '@/utils/tools'
import { makePhoneCallInServiceNo } from '@/store/crm/Customer.class.js'
import env from '@/utils/env'
export default {
  props: {
    // 列表类型，
    tabType: {
      type: String,
      default: 'serviceNo'
    },
    // 当前客户信息
    item: {
      type: Object,
      default: null
    },
    index: {
      type: Number,
      default: 0
    },
    // 是否展示按钮
    showMenu: {
      type: Boolean,
      default: true
    },
    // 客户列表请求参数
    params: {
      type: Object,
      default: () => {
        return {}
      }
    },
    empty: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo'])
  },
  mounted() {},
  methods: {
    ...mapActions(['getListMenuByAccount']),
    async jumpServiceNoInfo(item) {
      // 触发订阅
      uni.requestSubscribeMessage({
        tmplIds: ['cIT2OCvpj7Gsk-EQqO5zPBRlOfBnQxZ4zDkmJlqWTrU']
      })
      // TODO 这里需要改成从跳转需求变更的时候消除 并且通知列表更新
      if (!item.isRead) {
        await this.$http('customer/serviceNoReadSave', {
          businessType: 'crm_design_standard_workflow',
          businessId: item.serviceId
        })
        this.$emit('read', this.index)
      }
      this.$jumpTo({
        name: 'standard-process-customer-detail',
        params: {
          customerId: item.customerId,
          serviceId: item.serviceId,
          serviceType: this.params.scope
        }
      })
    },
    async jumpPage(bitem, item) {
      if (!bitem.isHaveAuth) {
        return
      }
      switch (bitem.type) {
        case 'shoukuan': // 收款
          if (!item.customerTel) {
            this.$Toast('客户电话为空，请填写客户电话后再收款')
            return
          }
          if (!item.customerAddress) {
            this.$Toast('该客户未完善详细地址')
            return
          }
          break
        case 'paichi': // 派尺权限
          // eslint-disable-next-line no-case-declarations
          const paichiPermission = await this.getListMenuByAccount({
            menuPermission: 'app_serviceNo_fenpei',
            treeFlag: false,
            filterRangeFlag: false
          })
          if (!paichiPermission.length) {
            this.$Toast('当前操作无权限，请稍后再试,或先联系管理员！')
            return
          }
          if (!item.hasNoDesignerOrder) {
            this.$Toast('服务单均已派尺')
            return
          }

          if (!item.customerAddress) {
            this.$Toast('详细地址为空，请补充')
            return
          }
          break
        case 'hudongleida': // 互动雷达
          return this.jumpServiceNoInfo(item)
        // case '':
        //   break
        default:
      }
      if (bitem.isH5 && bitem.url) {
        const params = bitem.params
        params.serviceId = item.serviceId
        params.customerId = item.customerId
        params.serviceType = this.params.scope
        params.scope = this.params.scope
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${env.aiUrl}${bitem.url}?${objectToQuery(params)}`),
            title: bitem.title,
            opCollectId: `sale-tool-page-h5-${bitem.type}`
          }
        })
        return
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
.op-service-no-item {
  border-radius: 12rpx;
  overflow: hidden;
  position: relative;
  .update-tag {
    position: absolute;
    top: 2rpx;
    right: 2rpx;
    width: 100rpx;
    height: 36rpx;
    background: #ff5243;
    clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 15rpx 50%);
    font-weight: 400;
    font-size: 24rpx;
    color: #ffffff;
    text-align: center;
    line-height: 36rpx;
    border-radius: 4rpx;
    padding-left: 16rpx;
    box-sizing: border-box;
  }
  .customer-info {
    // padding: 24rpx 0;
    padding: 32rpx 0 24rpx;
    .customer-data {
      flex: 1;
      .customer-name {
        font-size: 38rpx;
        font-weight: 600;
        max-width: 310rpx;
        padding-right: 20rpx;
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
      .customer-timeout-tag {
        font-size: 24rpx;
        display: inline-block;
        line-height: 1;
        padding: 8rpx 20rpx;
        background: #fa3534;
        color: #fff;
        border-radius: 8rpx;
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
      .task-status {
        white-space: nowrap;
        font-size: 26rpx;
        font-weight: 500;
        padding: 12rpx 24rpx;
        border-radius: 99rpx;
        color: #4c6bbc;
        margin-left: 20rpx;
        background: #ecf0fa;
        letter-spacing: 0;
      }
      .customer-type {
        white-space: nowrap;
        font-size: 26rpx;
        font-weight: 400;
        padding: 7rpx 24rpx;
        border-radius: 48rpx;
        margin-left: 20rpx;
        letter-spacing: 0;
        &.ce-wei-ding {
          color: #5b7ccf;
          background: #ecf0fa;
        }
        &.ding-wei-ce {
          color: #31aba3;
          background: #e5f3f2;
        }
      }
    }
  }

  .shop-info {
    padding: 20rpx;
    background: #f9f9f9;
    border-radius: 12rpx;
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
    letter-spacing: 0;
    .shop-info-item {
      width: 50%;
      font-weight: 400;
      font-size: 24rpx;
      color: #666666;
      letter-spacing: 0;
    }
  }
  .service-flag {
    padding: 6rpx 16rpx;
    background: #f9f9f9;
    border-radius: 12rpx;
    .op-category {
      color: #4378ff;
      &::before {
        background: #e7eeff;
      }
    }
  }
}
</style>
