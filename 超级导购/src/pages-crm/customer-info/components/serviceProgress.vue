<template>
  <!-- 服务流程 -->
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <div class="title-panel op-p-x-lg op-flex-y-center">
      <view class="icon-panel op-m-r-base">
        <div class="iconfont icon-fuwudan"></div>
      </view>
      <text class="title">服务单</text>
    </div>
    <u-empty v-if="serviceOrderList.length === 0" mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
    <div class="order-panel op-p-x-lg" v-for="item in serviceOrderList" :key="item.id">
      <div class="info-panel op-flex-y-center op-flex-between" @click="gotoOrderInfo(item)">
        <div class="op-flex-y-center">
          <div class="title op-m-r-base">{{ item.brandName }}</div>
          <div class="title op-m-r-base">{{ item.categoryName }}</div>
          <div class="kehuleixing op-m-r-base">{{ item.customerStatusText }}</div>
          <div v-if="item.append" class="op_repair"></div>
        </div>
        <div class="op-flex-y-center">
          <div class="status op-m-r-lg">
            {{ item.workflowNodeStatusText && item.workflowNodeStatusText !== '需求确认' ? item.workflowNodeStatusText : '暂无' }}
          </div>
          <u-icon name="arrow-right" size="24rpx" color="#444444"></u-icon>
        </div>
      </div>
      <div class="btn-list op-m-t-sm op-m-b-lg op-flex op-flex-end">
        <div v-if="item.append !== 1 && item.contractSignDt" class="btn op-p-x-lg" @click="supplementOrder(item)">补单</div>
        <div
          v-if="isLostOrder && !item.hadProductionOrders && item.customerStatusText !== '失单客户'"
          class="btn op-p-x-lg"
          @click="toLostOrder(item)"
        >
          失单
        </div>
      </div>
    </div>

    <div class="title-panel op-p-x-lg op-flex-y-center">
      <view class="icon-panel op-m-r-base">
        <div class="iconfont icon-shenqingshenpijindu"></div>
      </view>
      <text class="title">申请审批进度</text>
    </div>
    <u-empty v-if="applyList.length === 0" mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>

    <view class="card-panel op-p-x-lg op-p-y-sm" v-for="(applyInfo, index) in applyList" :key="index" v-show="applyInfo.isNotDelete">
      <div class="op-p-y-lg">
        <view class="head-panel op-m-b-lg op-flex-between op-flex-y-center">
          <div class="title-panel">{{ formatDate(applyInfo.applyDt, 'yyyy-MM-dd HH:mm:ss') }}</div>
          <div class="collapse-panel op-flex-y-center" @click="cardToggle(index)">
            <text>{{ applyInfo.toggle ? '收起' : '展开' }}</text>
            <u-icon :name="applyInfo.toggle ? 'arrow-up' : 'arrow-down'" color="#93A4D0" size="18rpx"></u-icon>
          </div>
        </view>
        <div class="info-panel op-flex op-flex-between">
          <div class="op-flex-y-center">
            <div class="title op-m-r-base">{{ applyInfo.applyOrderTypeName }}</div>
            <div class="title op-m-r-base">{{ applyInfo.auditStatusName }}</div>
          </div>
          <div class="btn-list op-flex op-flex-end">
            <div v-if="allowDeleteStatus.includes(applyInfo.auditStatus)" class="btn op-p-x-base" @click="deleteApplyStatus(index)">
              删除
            </div>
            <div v-if="isAuditing.includes(applyInfo.auditStatus)" class="btn op-p-x-base" @click="recallApplyStatus(index)">撤回</div>
          </div>
        </div>
      </div>
      <div class="content-panel" v-if="applyInfo.toggle">
        <view class="cell op-flex-between op-flex-y-center">
          <view class="label">申请人</view>
          <view class="content">{{ applyInfo.applyer }}</view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="label">申请类型</view>
          <view class="content">{{ applyInfo.applyOrderTypeName || '无' }}</view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="label">审批人</view>
          <view class="content">{{ applyInfo.auditor }}</view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="label op-nowrap">申请原因</view>
          <view class="content">{{ applyInfo.applyReason || '无' }}</view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="label">审核状态</view>
          <view class="content">{{ applyInfo.auditStatusName || '无' }}</view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="label">审批历史</view>
          <view class="content" v-if="!applyInfo.applyRelationCOS || !applyInfo.applyRelationCOS.length">无</view>
        </view>
        <div class="card-panel reasons-panel op-p-x-lg" v-for="(item, index2) in applyInfo.applyRelationCOS" :key="index2">
          <view class="cell op-flex-between op-flex-y-center">
            <view class="label">审批人</view>
            <view class="content">{{ item.auditor || '无' }}</view>
          </view>
          <view class="cell op-flex-between op-flex-y-center">
            <view class="label">审核时间</view>
            <view class="content">{{ item.auditDt || '无' }}</view>
          </view>
          <view class="cell op-flex-between op-flex-y-center">
            <view class="label">审核说明</view>
            <view class="content">{{ item.auditRemark || '无' }}</view>
          </view>
        </div>
      </div>
    </view>
    <view style="height: 20rpx"></view>
  </scroll-view>
</template>
<script>
import { mapGetters, mapActions, mapState } from 'vuex'
import { formatDate } from '@/utils/tools'
import { Confirm, ShowInfo } from '@/utils/dialog'
import env from '@/utils/env'
export default {
  data() {
    return {
      allowDeleteStatus: ['draft', 'auditing', 'reject', 'abandon'],
      isAuditing: ['auditing'],
      applyOperate: {
        id: '',
        applyItemId: '',
        applyType: '',
        remark: '',
        index: 0
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'getDictCodeName', 'customerInfo', 'userMenuHref']),
    serviceNoInfo() {
      return (this.customerInfo && this.customerInfo.serviceNoInfo) || {}
    },
    serviceOrderList() {
      return (this.customerInfo && this.customerInfo.serviceOrderList) || {}
    },
    applyList() {
      return (this.customerInfo && this.customerInfo.applyList) || {}
    },
    isLostOrder() {
      return this.userMenuHref['LOST_ARTICLES_SYS']
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    cardToggle(index) {
      this.applyList[index].toggle = !this.applyList[index].toggle
    },
    async gotoOrderInfo(item) {
      // 跳转到服务单详情
      // this.$business.serviceNo.toServiceOrderInfo(this, item)
      // serviceOrderInfo?serviceId=${item.serviceId}&fromType=self&serviceType=${$vue.serviceType}&serviceOrderId=${item.id}

      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(
            `${env.aiUrl}/serviceNo/#/pages/serviceNo/serviceOrderInfo?serviceId=${item.serviceId}&fromType=self&serviceType=${this.serviceType}&serviceOrderId=${item.id}`
          ),
          title: '服务单详情'
        }
      })
    },
    async supplementOrder(order) {
      if (!this.userInfo || !this.userInfo.id) {
        return
      }
      if (order.salesmanId !== this.userInfo.id) {
        ShowInfo('温馨提示', '你不是当前服务号的导购，无法进行补单。请联系该服务号的导购进行补单。')
        return
      }
      const { status, message } = await this.$http('customer/supplementOrder', {
        relationOrderId: order.id,
        brand: order.brand,
        category: order.category,
        createFlag: 'normal_phone'
      })
      if (status) {
        await this.customerInfo.init(['serviceOrderList'])
        this.$Toast(message || '补单成功')
      }
    },
    async toLostOrder(item) {
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(
            `${env.aiUrl}/serviceNo/#/pages/serviceNo/loseOrderReason?serviceId=${item.serviceId}&serviceOrderId=${item.id}&isIndex=yes`
          ),
          title: '失单'
        }
      })
    },
    async deleteApplyStatus(index) {
      Confirm({
        content: '确认删除申请?',
        confirm: async (e) => {
          const { status } = await this.$http('customer/deleteApplyStatus', { id: this.applyList[index].applyItemId })
          if (status) {
            this.applyList.splice(index, 1)
            await this.customerInfo.init(['applyList'])
          }
        }
      })
    },
    async recallApplyStatus(index) {
      uni.$emit('modal-init', {
        show: true,
        title: '撤回原因',
        type: 'form',
        formConfig: {
          // form 配置项
          value: '',
          type: 'input',
          placeholder: '请输入撤回原因'
        },
        confirm: async (value) => {
          const { status, message } = await this.$http('customer/recallApplyStatus', {
            id: this.applyList[index].applyItemId,
            applyItemId: this.applyList[index].applyItemId,
            remark: value
          })
          if (status) {
            const item = this.applyList[index]
            item.auditStatus = 'draft'
            item.auditStatusName = '草稿'
            await this.customerInfo.init(['applyList'])
          }
          this.$Toast(message)
        }
      })
    },
    async init() {}
  }
}
</script>
<style lang="scss" scoped>
.title-panel {
  height: 80rpx;
  font-size: 32rpx;
  font-family: PingFangSC-Semibold, PingFang SC;
  font-weight: 600;
  color: #333333;
  line-height: 80rpx;
}
.order-panel {
  .info-panel {
    height: 80rpx;
    .title {
      height: 44rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #333333;
      line-height: 44rpx;
    }
    .kehuleixing {
      height: 30rpx;
      background: #ffffff;
      border-radius: 4rpx;
      border: 1rpx solid #4378ff;
      font-size: 22rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #4378ff;
      line-height: 30rpx;
    }
    .status {
      height: 44rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #333333;
      line-height: 44rpx;
    }
  }
  .btn {
    height: 48rpx;
    background: #4378ff;
    border-radius: 4rpx;
    font-size: 28rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #ffffff;
    line-height: 48rpx;
    & + .btn {
      margin-left: 24rpx;
    }
  }
}
.card-panel {
  position: relative;

  & + .card-panel::before {
    content: '';
    display: block;
    position: absolute;
    left: 24rpx;
    right: 0;
    top: 0;
    height: 1rpx;
    background-color: #edeff5;
  }

  .title-panel {
    height: 44rpx;
    font-size: 28rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 44rpx;
  }
  .collapse-panel {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #93a4d0;
    line-height: 48rpx;
  }
  .info-panel {
    .title {
      height: 44rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #333333;
      line-height: 44rpx;
    }
    .btn {
      background: #4378ff;
      border-radius: 4rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #ffffff;
      line-height: 44rpx;
      & + .btn {
        margin-left: 24rpx;
      }
    }
  }
  .cell {
    box-sizing: border-box;
    min-height: 80rpx;
    padding: 7rpx 0;
    .label {
      height: 44rpx;
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #999999;
      line-height: 44rpx;
    }
    .content {
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #666666;
      line-height: 44rpx;
    }
  }
}
</style>
