<template>
  <div class="info-card-panel op-p-lg" v-if="detail">
    <div class="info-card op-p-base">
      <div class="op-flex-y-center op-flex-between">
        <div class="base-info">
          <div class="head-line op-flex op-flex-y-center op-m-b-sm">
            <div class="name-info op-nowrap" @longpress="$copyText(detail.nickName || '暂无姓名', '客户名称')">
              {{ detail.nickName || '暂无姓名' }}
            </div>
          </div>

          <view class="op-flex op-flex-y-center op-m-b-sm">
            <div class="sourceChannel-tag op-nowrap" @click="showSourceChannel">
              {{ detail.sourceChannelText || '未知' }}
            </div>

            <div class="score-panel op-flex op-flex-items-end op-m-l-lg">
              <span class="score-number op-flex op-flex-items-end op-m-r-sm">
                {{ detail.activeScore || 0 }}
                <span class="score-unit">分</span>
              </span>

              <u-icon name="question-circle" size="28rpx" color="#999" @click="showScoreInfo"></u-icon>
            </div>
          </view>

          <div class="info-line op-flex op-m-t-sm" @longpress="$copyText(detail.tel || '无', '电话')">
            <u-icon name="phone-fill" size="32rpx" color="#999"></u-icon>
            <text v-if="detail.tel" class="op-m-l-sm" @click.stop="makePhoneCall(detail)">
              {{ detail.tel }}
            </text>
            <span v-else class="op-m-l-sm">未填手机号</span>
          </div>
          <div class="info-line op-flex op-m-t-sm">
            <u-icon name="map-fill" size="28rpx" color="#999"></u-icon>
            <text v-if="detail.regionText || detail.address" class="op-m-l-sm" @click.stop="showAddress">
              {{ (detail.regionText && detail.regionText.split('.').join('')) || '' }}{{ detail.address || '' }}
            </text>
            <span v-else class="op-m-l-sm">暂无地址</span>
          </div>
        </div>
        <div class="head-picture op-flex-column op-flex-y-center">
          <img class="head-picture-img" :src="detail.faceUrl || defaultHead" />
          <!-- <div class="contact op-flex op-flex-y-center" @click="makePhoneCall()">
            <div class="icon-panel op-flex-xy-center">
              <u-icon name="phone-fill" size="24rpx" color="#0EE3BB"></u-icon>
            </div>
            <text class="txt op-flex-1">联系ta</text>
          </div> -->
        </div>
      </div>
      <div class="info-box">
        <div class="op-flex">
          <div class="info-line op-flex-1" @longpress="$copyText(formatDate(detail.createDt, 'yyyy-MM-dd HH:mm'), '创建时间')">
            <span class="title">创建：</span>
            <span>{{ formatDate(detail.createDt, 'yyyy-MM-dd HH:mm') }}</span>
          </div>
          <div class="info-line op-flex-1" @longpress="$copyText(detail.remark || '无', '备注')">
            <span class="title">备注：</span>
            {{ detail.remark || '暂无' }}
          </div>
        </div>
        <div class="op-flex op-m-t-sm">
          <div class="info-line op-m-t-sm op-flex-1" @longpress="$copyText(detail.shopName || '未知', '门店')">
            <span class="title">门店：</span>
            {{ detail.shopName || '未知' }}
          </div>
          <div class="info-line op-m-t-sm op-flex-1" @longpress="$copyText(detail.userName || '未知', '跟进人')">
            <span class="title">跟进人：</span>
            {{ detail.userName || '未知' }}
          </div>
          <!-- <div class="info-line op-m-t-sm op-flex-1" @longpress="$copyText(detail.salesman || '未知', '导购')">
            <span class="title">导购：</span>
            {{ detail.salesman || '未知' }}
          </div> -->
        </div>

        <div class="tag-panel op-flex-y-center op-m-t-lg" v-if="labelList.length">
          <div class="title op-m-r-lg">客户标签</div>
          <div class="op-flex-1 op-flex op-flex-wrap">
            <div class="item op-p-x-lg" v-for="item in labelList" :key="item.htmlKey">{{ item.name }}</div>
          </div>
        </div>

        <div class="tag-panel op-flex-y-center op-m-t-lg" v-if="labelListWxcp.length">
          <div class="title op-m-r-lg">企微标签</div>
          <div class="item op-p-x-lg" v-for="item in labelListWxcp" :key="item.htmlKey">{{ item.name }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { DEFAULT_HEAD } from '@/utils/_var'
import { formatDate } from '@/utils/tools'
import { ShowInfo, Confirm } from '@/utils/dialog'
import { makePhoneCallInServiceNo } from '@/store/crm/PotentialCustomer.class.js'
// import env from '@/utils/env'
export default {
  props: {
    serviceType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      smartShopIsApply: false
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName', 'potentialCustomerInfo']),
    detail() {
      return this.potentialCustomerInfo ? this.potentialCustomerInfo.potentialInfo : null
    },
    labelList() {
      return this.detail ? this.detail.labels.map((y, i) => ({ name: y, htmlKey: 'labelList' + i })) : []
    },
    labelListWxcp() {
      return this.potentialCustomerInfo ? this.potentialCustomerInfo.labelListWxcp : []
    }
  },
  methods: {
    formatDate,
    showSourceChannel() {
      ShowInfo('渠道来源', this.detail.sourceChannelText || '未知')
    },
    showScoreInfo() {
      ShowInfo('活跃度分', '活跃度分是指根据消费者的线上行为轨迹及导购的跟进服务的综合评分。评分越高，代表客户越活跃，意向更高。')
    },
    showAddress() {
      let address = (this.detail.regionText && this.detail.regionText.split('.').join('')) || ''
      address += this.detail.address || ''
      Confirm({
        title: '地址',
        content: address,
        confirmText: '复制内容',
        confirm: () => {
          this.$copyText(address, '地址')
        }
      })
      // ShowInfo('地址', address)
    },
    async makePhoneCall(item) {
      makePhoneCallInServiceNo(item)
      // if (!item.tel) {
      //   return
      // }
      // console.log('拨打电话', item)
      // if (this.$u.test.mobile(item.tel)) {
      //   await this.$http('customer/autoFollowup', {
      //     type: 'potentialCustomer',
      //     action: 'tel',
      //     businessId: item.id
      //   })
      //   uni.makePhoneCall({
      //     phoneNumber: item.tel
      //   })
      // } else {
      //   uni.showToast({
      //     title: '当前号码已加密',
      //     icon: 'none'
      //   })
      // }
    }
  }
}
</script>
<style lang="scss" scoped>
.info-card-panel {
  position: relative;
  .info-card {
    background: linear-gradient(180deg, #d1deff 0%, #f3f6ff 43%, #ffffff 100%);
    border-top-left-radius: 24rpx;
    border-top-right-radius: 24rpx;
    border-bottom-left-radius: 12rpx;
    border-bottom-right-radius: 12rpx;
  }

  .head-picture {
    //position: absolute;
    //right: $uni-spacing-row-lg * 2;
    //top: 0;
    .head-picture-img {
      width: 120rpx;
      height: 120rpx;
      border-radius: 70rpx;
      border: 4rpx solid #ffffff;
      //margin-bottom: -12rpx;
    }
    .contact {
      width: 147rpx;
      height: 50rpx;
      background: linear-gradient(90deg, #0ee3bb 0%, #06c285 100%);
      border-radius: 25rpx;
      .icon-panel {
        width: 30rpx;
        height: 30rpx;
        background-color: #fff;
        border-radius: 15rpx;
        text-align: center;
        margin: 0 11rpx;
      }
      .txt {
        font-size: 28rpx;
        font-weight: 500;
        color: #ffffff;
      }
    }
  }

  .base-info {
    width: 530rpx;
  }
  .info-box::before {
    content: '';
    display: block;
    margin-top: $uni-spacing-row-lg;
    height: $uni-spacing-row-lg;
    border-top: 1px solid #e5eaf0;
  }
  .head-line {
    .name-info {
      height: 59rpx;
      font-size: 38rpx;
      font-weight: 500;
      color: #333333;
      line-height: 59rpx;
    }
  }
  .sourceChannel-tag {
    height: 40rpx;
    background: #4378ff;
    border-radius: 4px;
    font-size: 24rpx;
    font-weight: 400;
    color: #ffffff;
    line-height: 40rpx;
    padding: 0 8rpx;
    max-width: 500rpx;
  }
  .score-panel {
    margin-left: 10rpx;
    .score-number {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
      line-height: 32rpx;
    }
    .score-unit {
      font-size: 22rpx;
      font-weight: 600;
      color: #333;
      line-height: 32rpx;
    }
    .icon-xinxi {
      display: inline-block;
      width: 24rpx;
      height: 24rpx;
      font-size: 24rpx;
      color: #999999;
      margin-left: 5rpx;
    }
  }
  .info-line {
    width: 100%;
    line-height: 33rpx;
    font-size: 24rpx;
    height: 33rpx;
    font-weight: 400;
    color: #666666;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    word-break: break-all;
    .title {
      font-weight: 600;
      color: #666666;
    }
  }

  .tag-panel {
    border-radius: 12rpx;
    .title {
      width: 96rpx;
      height: 33rpx;
      font-size: 24rpx;
      font-weight: 500;
      color: #666666;
      line-height: 33rpx;
    }
    .item {
      height: 50rpx;
      background: #f0f5ff;
      border-radius: 8rpx;

      font-size: 24rpx;
      font-weight: 400;
      color: #4378ff;
      line-height: 50rpx;

      margin: 8rpx 8rpx 8rpx 0;
    }
  }
}
</style>
