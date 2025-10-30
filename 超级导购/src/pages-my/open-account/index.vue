<template>
  <view class="open-account-page">
    <div id="page-tab" class="page-tab op-flex-y-center op-flex-around">
      <div
        class="page-tab-item"
        :class="{ active: item.val === currentPage }"
        @click="tabListClick(item)"
        v-for="item in tabList"
        :key="item.val"
      >
        {{ item.name }}
      </div>
    </div>
    <sl-scroll-list
      ref="scrollList"
      :list="dataList"
      :total="total"
      :loading="loading"
      @reachBottom="reachBottom"
      :customStyle="scrollStyle"
    >
      <template slot="content" class="list-box">
        <view class="content-box" v-for="item in dataList" :key="item.id">
          <view class="op-flex op-flex-between">
            <view v-if="item.type" class="content-title">{{ item.type === 'SanWeiJia' ? '三维家' : '酷家乐' }}账号收费开通申请</view>
            <view :class="currentPage == 1 ? 'status-text' : 'status-text-gray'">{{ item.statusText }}</view>
          </view>
          <view class="op-p-t-20">
            <text class="op-m-r-20">{{ item.brokerName }}</text>
            <text>{{ item.brokerMobile }}</text>
          </view>
          <view class="op-flex op-flex-between op-p-t-20 op-flex-items-center">
            <view class="text-time">申请时间：{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm') }}</view>
            <view class="but-sty" v-if="positionVerify && item.status == 'pending_confirmation'" @click="handleOpenPopup(item)">
              确认开通
            </view>
          </view>
          <view class="op-flex op-flex-between op-p-t-20" v-if="item.status == 'pending_deduction'">
            <view class="text-time">确认时间：{{ formatDate(item.confirmDt, 'yyyy-MM-dd HH:mm') }}</view>
          </view>
          <view class="op-flex op-p-t-20" v-if="currentPage == 2">
            <view class="text-time">
              有效期至：{{ formatDate(item.expireDt, 'yyyy-MM-dd HH:mm') }}
              <text v-if="item.expireDt && item.expireDt < Date.now()" style="color: red">（已过期）</text>
            </view>
          </view>
        </view>
      </template>
    </sl-scroll-list>
    <u-popup :show="showPopup" mode="center" @close="showPopup = false" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="dialog-content op-flex-column op-p-x-40 op-p-t-40">
        <view class="title op-flex-xy-center op-p-b-50">温馨提示</view>
        <view class="content">
          {{ `确认开通 ${targetInfo.brokerName}（${targetInfo.brokerMobile}）账号的${feeType}收费功能。` }}
        </view>
        <view class="notice op-m-t-40">（注意：请注意核对账号信息，一旦购买款项将不予退回，请谨慎操作！）</view>
      </view>
      <view class="description-text" @click="toFeeDescription">收费说明！</view>
      <view class="popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
        <view class="button cancel op-flex-xy-center" @click="showPopup = false">取消</view>
        <view class="button confirm op-flex-xy-center" @click="handleConfirmOpen">确认开通</view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { Alert } from '@/utils/dialog'
import env from '@/utils/env'
import { formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'
export default {
  computed: {
    ...mapGetters(['userInfo']),
    scrollStyle() {
      return { height: `calc(100vh - 104rpx)` }
    },
    // 收费类型
    feeType() {
      const _type = {
        SanWeiJia: '超级导购大屏智能换搭/AI布局',
        KuJiaLe: '户型出图'
      }
      return _type[this.targetInfo.type] || ''
    },
    // 岗位验证，仅admin、老板、职业经理人可操作
    positionVerify() {
      return ['sysmanager', 'ZhiYiJiLiRen', 'LaoBan'].includes(this.userInfo.positionType)
    }
  },
  data() {
    return {
      currentPage: 1,
      tabList: [
        { name: '待确认', val: 1 },
        { name: '已确认', val: 2 }
      ],
      showPopup: false,
      dataList: [],
      loading: false,
      total: 0,
      params: {
        pageNo: 1,
        pageSize: 10
      },
      targetInfo: {}
    }
  },
  onLoad(options = {}) {
    options?.brokerId && (this.params.brokerId = options.brokerId)
    this.params.userId = options?.userId || ''
    this.getDataList()
  },

  methods: {
    formatDate,
    tabListClick(e) {
      this.currentPage = e.val
      this.getDataList()
    },
    handleOpenPopup(row) {
      this.showPopup = true
      this.targetInfo = row
    },
    toFeeDescription() {
      // mcs目录：超级导购 - 协议与说明 - 账号开通收费说明
      // mcs目录：超级导购大屏 - 协议与说明 - 资费说明
      // 文章：账号开通收费说明
      const _articleIds = {
        SanWeiJia: {
          UAT: '1149772479868260352',
          PRO: '1149771653884416096'
        },
        KuJiaLe: {
          UAT: '1139969026274910208',
          PRO: '1141047783157403660'
        }
      }
      this.$jumpTo({ url: '/pages-common/mcs-detail/index', params: { articleId: _articleIds[this.targetInfo.type][env.nodeEnvType] } })
    },
    async handleConfirmOpen() {
      this.showPopup = false
      const { status, message } = await this.$http('user/userThirdPartyconfirmOpen', {
        id: this.targetInfo.id
      })
      if (status) {
        this.getDataList()
        Alert('开通账单已提交，待扣款完成，账号权限即开通')
      } else {
        Alert(message)
      }
    },
    reachBottom() {
      this.getDataList(this.params.pageNo + 1)
    },
    async getDataList() {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { status, data } = await this.$http('user/userThirdPartyPage', {
        ...this.params,
        statusList: this.currentPage == 1 ? ['pending_confirmation', 'pending_deduction'] : ['open']
      })
      this.loading = 'success'
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '列表获取失败')
        return
      }
      this.dataList = data.records || []
      this.total = data.total
    }
  }
}
</script>

<style lang="scss">
.open-account-page {
  .page-tab {
    background: #ffffff;
    border-radius: 0 0 24rpx 24rpx;
    .page-tab-item {
      position: relative;
      line-height: 100rpx;
      font-family: PingFangSC-Medium;
      font-weight: 600;
      font-size: 32rpx;
      color: #333333;
      &.active {
        color: #4378ff;
        &::after {
          content: '';
          position: absolute;
          left: 50%;
          bottom: 8rpx;
          transform: translateX(-50%);
          width: 40rpx;
          height: 6rpx;
          background: #4378ff;
          border-radius: 4rpx;
        }
      }
    }
  }
  .list-box {
    padding: 0 40rpx;
  }
  .content-box {
    background: #fff;
    padding: 30rpx 40rpx;
    border-radius: 10rpx;
    font-size: 28rpx;
    margin-top: 40rpx;
    .content-title {
      font-size: 32rpx;
      font-weight: 500;
    }
    .text-time {
      font-size: 24rpx;
      color: #909399;
    }
    .but-sty {
      width: 160rpx;
      height: 50rpx;
      background: #4378ff;
      color: #fff;
      border-radius: 10rpx;
      text-align: center;
      line-height: 50rpx;
      font-size: 28rpx;
    }
    .status-text {
      color: #f0ad4e;
    }
    .status-text-gray {
      color: #00cd11;
    }
  }
  .dialog-content {
    width: 545rpx;
    font-size: 28rpx;
    color: #666666;
    .title {
      text-align: center;
      font-size: 36rpx;
      color: #333333;
      font-weight: bold;
      padding-bottom: 48rpx;
    }
    .content {
      text-align: center;
      font-size: 32rpx;
    }
  }
  .popup-bottom-btn {
    width: 100%;
    border-top: 1rpx solid #eee;
    .button {
      width: calc(100% / 2);
      height: 100rpx;
      line-height: 100rpx;
      text-align: center;
      font-size: 32rpx;
      color: #333333;
      font-weight: bold;
    }
    .cancel {
      color: #333333;
      border-right: 1rpx solid #eee;
    }
    .confirm {
      color: #3278ff;
    }
  }
  .description-text {
    text-decoration: underline;
    color: #ff9d0a;
    font-size: 22rpx;
    text-align: center;
    margin: 20px 0;
  }
  .notice {
    color: #f56c6c;
    font-size: 22rpx;
    text-align: center;
  }
}
</style>
