<template>
  <view>
    <sl-collapse title="服务流程" icon="yixiangpinlei" iconColor="#fff" iconSize="24rpx" :showLine="true" :showRight="false">
      <template #content>
        <view v-if="tabList.length" class="op-flex op-flex-x-center">
          <view class="tabs op-flex">
            <view
              v-for="(tab, index) in tabList"
              :key="index"
              :class="curContractIndex === index ? 'active' : 'tabs-item'"
              @click="changeContractTabs(index)"
            >
              {{ tab.name }}
            </view>
          </view>
        </view>
        <view class="info-card-panel op-p-b-lg op-p-x-lg">
          <view class="info-card" v-if="orderNodeList.length || progressList.length">
            <view v-if="curContractIndex === 0">
              <view class="op-flex op-m-y-50">
                <view class="op-m-r-10 op-color-333">定制总合同金额</view>
                <view class="decorate_value op-flex-1 op-p-r-20" @click="editContractAmount" v-if="detail.status !== 'invalid'">
                  <!-- 后端说的contractCustomAmount没值就取contractTotalAmount -->
                  <span v-if="!emptyList.includes(contractCustomAmount) || contractTotalAmount" class="op-color-333">
                    ￥{{ emptyList.includes(contractCustomAmount) ? contractTotalAmount : contractCustomAmount }}
                  </span>
                  <span v-else class="op-color-999">请输入金额</span>
                </view>
              </view>
              <view class="op-m-b-80 tips">
                备注：默认带出各服务单的累计合同金额，
                <br />
                1、第1次可修改金额，如需再次修改，则请联系商场系统管理员开通修改权限；
                <br />
                2、若佣金结算已确认，则不可再修改。
              </view>
            </view>
            <view v-if="curContractIndex === 1" class="info-card-panel op-p-b-lg op-p-x-lg">
              <view class="op-flex op-m-y-50">
                <view class="op-m-r-10 op-color-333">装修合同金额</view>
                <view class="decorate_value op-flex-1 op-p-r-20" @click="editContractAmount" v-if="detail.status !== 'invalid'">
                  <span v-if="decorateCo.contractDecorateAmount" class="op-color-333">￥{{ decorateCo.contractDecorateAmount }}</span>
                  <span v-else class="op-color-999">请输入金额</span>
                </view>
              </view>
              <view class="op-m-b-80 tips">备注：如需修改金额权限请联系商场系统管理员开通。</view>
            </view>
            <view class="category-list-tabs">
              <sl-u-tabs
                :list="categoryList"
                lineWidth="40"
                line-height="2"
                lineColor="#4378ff"
                :activeStyle="{
                  color: '#4378ff',
                  fontWeight: '400',
                  fontSize: '30rpx'
                }"
                :inactiveStyle="{
                  color: '#666666',
                  fontWeight: '400',
                  fontSize: '30rpx'
                }"
                itemStyle="height: 96rpx;"
                :scrollable="true"
                :current="curCategoryIndex"
                @change="changeTabs"
              ></sl-u-tabs>
            </view>
            <view class="process-panel op-p-x-lg" v-if="progressList.length">
              <view class="timeline-box">
                <view
                  v-for="(item, index) in progressList"
                  :key="index"
                  class="timeline-item"
                  :class="{
                    'timeline-item-last': index === progressList.length - 1,
                    'timeline-item-with-button': handMovementSave && hasCompleteBtn
                  }"
                >
                  <!-- 完成按钮 -->
                  <view v-if="handMovementSave && item.status !== 'complete'" class="complete-button">
                    <u-button type="primary" size="mini" @click="handleComplete(item)">完成</u-button>
                  </view>

                  <!-- 时间轴线 -->
                  <view v-if="index !== progressList.length - 1" class="timeline-line"></view>

                  <!-- 时间轴点 -->
                  <view class="timeline-dot" :class="{ 'timeline-dot-completed': item.status === 'complete' }">
                    <u-icon v-if="item.status === 'complete'" name="checkbox-mark" color="#4378ff" size="16" />
                    <view v-else class="timeline-dot-inner"></view>
                  </view>

                  <!-- 内容 -->
                  <view class="timeline-content">
                    <view class="timeline-header">
                      <view class="timeline-title">
                        <text class="timeline-title-text mr-12rpx">{{ item.name }}</text>
                      </view>
                    </view>

                    <!-- 完成时间 -->
                    <view v-if="item.completeDt" class="timeline-time">
                      完成时间 {{ formatDate(item.completeDt, 'yyyy/MM/dd HH:mm:ss') }}
                    </view>
                  </view>
                </view>
                <view class="timeline-time op-text-right">{{ handMovementSave ? '节点不关联MTDS任务' : '节点关联MTDS任务' }}</view>
              </view>
            </view>
          </view>
          <u-empty v-else mode="list" text="暂无相关数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </template>
    </sl-collapse>
    <u-popup :show="showPopup" mode="center" @close="showPopup = false" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="dialog-content op-flex-column op-p-x-40 op-p-t-40">
        <view class="title op-flex-xy-center op-p-b-50">{{ curContractIndex === 0 ? '定制' : '装修' }}合同金额</view>
        <view class="content op-flex-column">
          <u-input type="digit" v-model="contractAmountInput" placeholder="请输入金额" clearable></u-input>
        </view>
      </view>
      <view class="op-flex-row op-m-t-60">
        <u-button type="info" @click="cancel">取消</u-button>
        <u-button type="primary" @click="saveFn">保存</u-button>
      </view>
    </u-popup>

    <sl-modal ref="completeModalRef">
      <view slot="content" class="op-width-100">
        <u-form-item v-if="completeShowInput" label="合同金额" labelWidth="150rpx" required>
          <u-input type="digit" v-model="contractAmountInput" placeholder="请输入金额" clearable :disabled="!editable"></u-input>
        </u-form-item>
        <view class="m-y-lg op-text-center">您确认当前节点已完成？</view>
      </view>
    </sl-modal>
  </view>
</template>
<script>
import { brandBadgeMap } from '@/pages-super-broker/static/index'
import { deepClone, formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'
export default {
  props: {
    // 当前信息
    detail: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      emptyList: [null, undefined, ''],
      loading: false,
      curCategoryIndex: 0,
      curCategoryId: '',
      bringOrderId: '',
      orderNodeList: [],
      categoryList: [],
      progressList: [],
      btnPermission: [],
      showPopup: false,
      contractAmountInput: null,
      decorateCo: {
        contractDecorateAmount: null
      },
      contractCustomAmount: null,
      contractTotalAmount: null,
      saveContractCustomAmountEnable: true,
      currentIndex: 0,
      curContractIndex: 0,
      tabList: [],
      handMovementSave: false, // 是否显示完成按钮
      currentNode: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    isCompany() {
      return !!this.detail?.companyId
    },
    // 是否有编辑合同金额权限
    editable() {
      // 定制合同
      if (this.isCustom) {
        const hasPermission = this.btnPermission.includes('pages-super-broker/save-dingzhi-contract-amount')
        const hasAmount = !this.emptyList.includes(this.contractCustomAmount)
        // 如果没有权限且已有金额，则不可编辑（没权限第一次没值可以编辑）
        if (!hasPermission && hasAmount) {
          return false
        }
        // 如果保存定制合同金额功能被禁用，则不可编辑
        if (!this.saveContractCustomAmountEnable) {
          return false
        }
        return true
      }

      // 装修合同
      if (this.isDecorate) {
        const hasPermission = this.btnPermission.includes('pages-super-broker/save-zhuangxiu-contract-amount')
        const hasAmount = !!this.decorateCo.contractDecorateAmount
        // 如果没有权限且已有金额，则不可编辑（没权限第一次没值可以编辑）
        if (!hasPermission && hasAmount) {
          return false
        }
        return true
      }

      return false
    },
    hasCompleteBtn() {
      return this.progressList.some((item) => {
        return item.status !== 'complete'
      })
    },
    // 完成操作弹窗是否显示合同金额输入框
    completeShowInput() {
      if (!this.currentNode) {
        return false
      }
      return ['signed_contract', 'signed_contract_decorate'].includes(this.currentNode.value)
    },
    // 是否为定制节点
    isCustom() {
      if (this.currentNode) {
        return this.currentNode.value === 'signed_contract'
      }
      return this.curContractIndex === 0
    },
    // 是否为装修节点
    isDecorate() {
      if (this.currentNode) {
        return this.currentNode.value === 'signed_contract_decorate'
      }
      return this.curContractIndex === 1
    }
  },
  methods: {
    formatDate: formatDate,
    initStart(data) {
      this.bringOrderId = data?.bringOrderId
      this.getPermission()
      this.getRuleList()
      this.getDataList()
    },
    changeContractTabs(index) {
      this.curContractIndex = index
    },
    getEditAmount() {
      return this.isCustom ? this.contractCustomAmount || this.contractTotalAmount : this.decorateCo.contractDecorateAmount
    },
    editContractAmount() {
      if (!this.editable) {
        if (this.curContractIndex === 0 && !this.saveContractCustomAmountEnable) {
          this.$Toast(`存在待确认结算或已结算节点，不可修改合同金额`)
        }
        return
      }
      this.contractAmountInput = this.getEditAmount()
      this.showPopup = true
    },
    cancel() {
      this.contractAmountInput = this.getEditAmount()
      this.showPopup = false
    },
    async saveFn() {
      if (!this.bringOrderId) {
        return
      }
      if (!this.contractAmountInput) {
        return this.$Toast('请填写合同金额')
      }
      if (isNaN(Number(this.contractAmountInput))) {
        return this.$Toast('请正确填写合同金额')
      }
      const params = {
        customerId: this.bringOrderId
      }
      if (this.isCustom) {
        params.contractCustomAmount = Number(this.contractAmountInput)
      } else {
        params.contractDecorateAmount = Number(this.contractAmountInput)
      }
      const api = this.isCustom ? 'broker/saveContractCustomAmount' : 'broker/saveContractDecorateAmount'
      const { status, message } = await this.$http(api, params)
      if (status) {
        if (this.isCustom) {
          this.contractCustomAmount = deepClone(this.contractAmountInput)
        } else {
          this.decorateCo.contractDecorateAmount = deepClone(this.contractAmountInput)
        }
        this.$emit('update-decorate-amount')
        this.$Toast('保存成功')
        this.showPopup = false
        this.getDataList()
        return true
      } else {
        this.showPopup = false
        this.$Toast(message)
      }
      return false
    },
    changeTabs(item) {
      if (this.curCategoryIndex === item.index) {
        return
      }
      this.curCategoryIndex = item.index
      this.progressList = this.orderNodeList[this.curCategoryIndex].itemCoList
      if (this.progressList.length > 0) {
        this.currentIndex = this.progressList.length - 1
        this.progressList.find((item, index) => {
          if (item.status !== 'complete') {
            this.currentIndex = index > 0 ? index - 1 : index
            return true
          }
        })
      }
    },
    async getPermission() {
      const menuList = ['pages-super-broker/save-dingzhi-contract-amount', 'pages-super-broker/save-zhuangxiu-contract-amount']
      const { status, data, message } = await this.$http('common/ucMenuListPost', {
        menuPermissionList: menuList,
        userId: this.userInfo?.userId
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.btnPermission = (data || []).map(({ permission }) => permission)
    },
    async getRuleList() {
      const params = {
        customerId: this.bringOrderId,
        orgId: this.userInfo?.orgId
      }
      const companyParams = {
        id: this.detail?.commissionConfigId || '',
        customerId: this.bringOrderId
      }
      const api = `broker/${this.isCompany ? 'getAssociationInfo' : 'getCommissionConfigListByCustomerId'}`
      const { status, data } = await this.$http(api, this.isCompany ? companyParams : params)
      if (!status || !data) {
        return
      }
      const list = (this.isCompany ? data.commissionNodeRatioList || [] : data || []).filter(
        (item) => item.settleNode === 'signed_contract_decorate' && !!item.settleType
      )
      if (list.length > 0) {
        this.tabList = [
          { name: '定制', value: 'custom' },
          { name: '装修', value: 'decoration' }
        ]
      }
    },
    async getDataList() {
      if (this.loading) {
        return
      }
      const params = {
        customerId: this.bringOrderId // 带单客户ID
      }

      this.loading = true
      const { status, data } = await this.$http('broker/getBrokerOrderNodeTaskList', params)
      this.loading = false
      if (!status || !data) {
        return
      }
      if (data.decorateCo) {
        this.decorateCo = data.decorateCo
        this.contractDecorateAmount = data.decorateCo.contractDecorateAmount || null
      }
      this.contractCustomAmount = data.contractCustomAmount
      this.contractTotalAmount = data.contractTotalAmount
      this.saveContractCustomAmountEnable = data.saveContractCustomAmountEnable
      this.handMovementSave = data.handMovementSave

      if (data.handMovementSave) {
        this.progressList = data.itemCoList
      } else {
        const list = data.orderNodeCo || []
        this.orderNodeList = list
        this.categoryList = list.map((item) => {
          return {
            value: item.category,
            name: item.categoryName,
            badge: {
              value: brandBadgeMap[item.brand],
              color: '#FFFFFF',
              bgColor: '#FF880F'
            }
          }
        })
        this.progressList = (list.length > 0 && list[0].itemCoList) || []
      }
      if (this.progressList.length > 0) {
        this.currentIndex = this.progressList.length - 1
        this.progressList.find((item, index) => {
          if (item.status !== 'complete') {
            this.currentIndex = index > 0 ? index - 1 : index
            return true
          }
        })
      }
    },
    handleComplete(item) {
      this.currentNode = item
      if (this.completeShowInput) {
        this.contractAmountInput = this.getEditAmount()
      }
      this.$refs.completeModalRef.init({
        show: true,
        confirm: this.handleCompleteConfirm,
        cancel: () => {
          this.currentNode = null
        }
      })
    },
    async handleCompleteConfirm() {
      if (this.completeShowInput && this.editable) {
        if (!(await this.saveFn())) {
          return
        }
      }
      this.$showLoading()
      const { status, message } = await this.$http('broker/orderNodeSave', {
        customerId: this.bringOrderId,
        nodeCode: this.currentNode.value,
        status: 1
      })
      this.currentNode = null
      this.$hideLoading()
      if (!status) {
        this.$Toast(message)
        return
      }
      this.$Toast('操作成功！')
      this.$refs.completeModalRef.close()
      this.getDataList()
      this.$emit('update-detail')
    }
  }
}
</script>
<style lang="scss" scoped>
.tabs {
  height: 50rpx;
  border-radius: 8rpx;
  background: #fff;
  border: 1rpx solid #4378ff;
  .tabs-item,
  .active {
    width: 115rpx;
    line-height: 50rpx;
    text-align: center;
    font-size: 24rpx;
    font-weight: 400;
  }
  .tabs-item {
    color: #4378ff;
  }
  .active {
    background: #4378ff;
    color: #fff;
    border-radius: 6rpx;
    transition: all 0.3s ease;
  }
}
.decorate_value {
  border-bottom: 1rpx solid #999;
  text-align: right;
}
.tips {
  color: #999999;
  font-size: 24rpx;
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
}

.info-card-panel {
  position: relative;
  .info-card {
    background: #ffffff;
    border-radius: 16rpx;
    padding-bottom: 32rpx;
    .category-list-tabs {
      background: #fff;
      /deep/ .u-badge--not-dot {
        padding: 2px 3px !important;
      }
      /deep/ .u-tabs__wrapper__nav {
        padding: 0 !important;
      }
    }
  }
}
.process-panel {
  /deep/ .u-steps-item__line--column {
    left: 16rpx !important;
    width: 6rpx !important;
    background: #efefef !important;
    border-radius: 4rpx !important;
  }
  .steps-icon {
    width: 16rpx;
    height: 16rpx;
    background: #e7e7e7;
    border: 5rpx solid #d1dcf8;
    border-radius: 50%;
  }
  .steps-active {
    background: #4378ff;
  }
  .step-content {
    margin-left: 38rpx;

    .step-title {
      font-weight: 400;
      font-size: 28rpx;
      color: #333333;
      margin-bottom: 12rpx;
    }
    .step-desc {
      font-weight: 400;
      font-size: 24rpx;
      color: #999999;
      letter-spacing: 0;
    }
  }
}
/* 时间轴 */
.timeline-box {
  padding-top: 24rpx;
}

.timeline-item {
  position: relative;
  padding-bottom: 48rpx;
  padding-left: 56rpx;

  .timeline-line {
    position: absolute;
    top: 20rpx;
    bottom: 0;
    left: 18rpx;
    width: 4rpx;
    background-color: #e5e7eb;
  }

  .timeline-dot {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40rpx;
    height: 40rpx;
    background-color: #d1d5db;
    border-radius: 50%;

    .timeline-dot-inner {
      width: 16rpx;
      height: 16rpx;
      background: #bbbbbb;
      border-radius: 50%;
    }

    &.timeline-dot-completed {
      background-color: #d1dcf8;

      .timeline-dot-inner {
        background: $uni-color-primary;
      }
    }
  }

  .timeline-content {
    width: 100%;
  }

  /deep/ .complete-button {
    position: absolute;
    top: 0;
    left: 0; /* 根据实际需求调整位置 */
    width: 80rpx;
    height: 40rpx;
  }

  &.timeline-item-with-button {
    padding-left: 156rpx; /* 有按钮时的左边距 */
    .timeline-line {
      left: 118rpx;
    }
    .timeline-dot {
      left: 100rpx;
    }
  }
}

.timeline-item-last {
  padding-bottom: 0;
}

.timeline-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.timeline-title {
  font-size: 28rpx;
  color: #333333;
}

.timeline-time {
  margin-top: 12rpx;
  font-size: 24rpx;
  color: #999999;
}
</style>
