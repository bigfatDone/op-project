<template>
  <view>
    <sl-collapse title="结算信息" icon="jibengerenxinxi" iconColor="#fff" iconSize="24rpx" :showLine="true" :showRight="false">
      <template #icon>
        <u-image width="40rpx" height="40rpx" mode="heightFix" :src="imgUrl"></u-image>
      </template>
      <template #content>
        <view class="settlement-info op-flex op-flex-column">
          <view class="rule-panel">
            <view class="rule-head op-flex op-flex-row op-flex-between op-p-b-base">
              <view class="rule-head-title">佣金规则说明：</view>
              <view class="op-flex-xy-center">
                <u-icon
                  @click="handleRuleToggle()"
                  :label="isShowRule ? '收起' : '展开'"
                  labelPos="left"
                  labelSize="30rpx"
                  labelColor="#C0C2C7"
                  :name="isShowRule ? 'arrow-up' : 'arrow-down'"
                  color="#C0C2C7"
                  size="24rpx"
                ></u-icon>
              </view>
            </view>
            <view class="rule-info op-flex op-flex-column" v-if="isShowRule">
              <template v-if="settlementRuleList.length > 0">
                <RuleInfo :rules="settlementRuleList" :remarks="ruleRemarks" :orgInfo="detail" />
              </template>
              <view class="op-flex-xy-center op-p-40 empty" v-else>暂无相关数据</view>
            </view>
          </view>

          <u-line color="#F2F2F2" />
          <view class="settlement-panel op-flex op-flex-column op-p-t-30">
            <view class="settlement-tags op-flex op-flex-row">
              <view
                v-for="(item, index) in settlementStatusList"
                :key="index"
                class="settlement-tags-item op-m-r-base"
                :class="{ active: currentIndex === index }"
                @click="handSelectTag(index)"
              >
                {{ item.name }}
              </view>
            </view>

            <view class="settlement-content op-flex op-flex-column op-p-t-20">
              <template v-if="currentIndex === 0">
                <template v-if="settlementInfo && settlementInfo.settlementList.length > 0">
                  <view
                    class="settlement-content-cell op-flex-column cell-p-b-12"
                    v-for="(sItem, sIndex) in settlementInfo.settlementList"
                    :key="sIndex"
                  >
                    <view class="op-flex-row op-flex-between op-flex-y-center">
                      <view class="op-flex-1 op-flex">
                        <view class="cell-status">{{ sItem.settleNodeName }}</view>
                        <view v-if="sItem.crmOrderInfoList && sItem.crmOrderInfoList.length > 0" class="op-flex-1">
                          (
                          <text v-for="(order, index) in sItem.crmOrderInfoList" :key="index">
                            <text :class="['op-brand', `op-${order.brand}`]"></text>
                            <text :class="['op-category', `op-${order.category}`]"></text>
                            {{ index !== sItem.crmOrderInfoList.length - 1 ? '&' : '' }}
                          </text>
                          )
                        </view>
                      </view>
                      <view v-if="sItem.settleType !== 'gift_reward'" class="cell-price">¥ {{ sItem.settleAmount || 0 }}</view>
                    </view>

                    <view v-if="sItem.stageCompare" class="cell-contract-amount">
                      <text v-if="sItem.settleType === 'total_order_count'">当前总单数：{{ sItem.stageCompare }}</text>
                      <text v-else-if="sItem.settleType === 'broker_level'">当前等级：{{ getLevelLabel(sItem.stageCompare) }}</text>
                      <text v-else-if="sItem.settleType === 'total_contract_price'">当前总合同金额：{{ sItem.stageCompare }}</text>
                    </view>

                    <view class="cell-contract-amount" v-if="sItem.remark">{{ sItem.remark }}</view>
                    <template v-if="sItem.settleType === 'gift_reward' && sItem.giftAttachmentList && sItem.giftAttachmentList.length > 0">
                      <view class="gift-wrap op-flex op-flex-wrap op-p-y-base" @click.stop="() => {}">
                        <sl-image-custom
                          v-for="(img, imgIndex) in sItem.giftAttachmentList"
                          :key="imgIndex"
                          width="200rpx"
                          height="200rpx"
                          mode="aspectFit"
                          radius="8rpx"
                          bgColor="#fff"
                          :isPreview="true"
                          :src="img.ossKey"
                          :previewImages="sItem.giftAttachmentList"
                        ></sl-image-custom>
                      </view>
                    </template>
                  </view>
                  <u-line color="#F2F2F2" />

                  <view class="settlement-content-cell op-flex-row op-flex-between op-flex-y-center op-p-y-sm">
                    <view class="op-flex-row">
                      <view class="cell-total">佣金结算合计：</view>
                      <view class="cell-price op-p-l-sm" v-if="settlementInfo.settlementAmountTotal">
                        ¥ {{ settlementInfo.settlementAmountTotal }}
                      </view>
                    </view>
                  </view>
                  <view class="settlement-content-cell op-flex op-flex-row op-flex-between op-flex-y-center op-p-b-sm">
                    <view class="cell-user-text op-flex-row">
                      中介人
                      <view class="op-p-l-base">{{ brokerName || '暂无' }}</view>
                    </view>
                    <view v-if="isShowApplyCommissionBtn && detail.status !== 'invalid'" class="cell-confirm-btn" @click="handleSettlement">
                      <view class="cell-btn-text">发起佣金结算申请</view>
                    </view>
                    <view v-else class="cell-operate-status">未发起结算</view>
                  </view>
                </template>
                <u-empty v-else mode="list" text="暂无相关数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
              </template>
              <template v-if="currentIndex === 1 || currentIndex === 2">
                <template v-if="settlementApplyList.length > 0">
                  <view v-for="(aItem, aIndex) in settlementApplyList" :key="aIndex" @click="handleSettlementToggle(aIndex)">
                    <view class="settlement-content-cell op-flex op-flex-column">
                      <view class="op-flex op-flex-row op-flex-between op-flex-y-center cell-p-b-12">
                        <view class="cell-settled-date op-flex op-flex-row">
                          <view>发起时间：</view>
                          <view class="op-p-l-sm">{{ formatDate(aItem.createTime, 'yyyy-MM-dd HH:mm:ss') || '暂无' }}</view>
                        </view>
                        <view class="op-flex op-flex-row op-flex-y-center">
                          <view class="cell-price op-p-r-lg">¥ {{ aItem.totalAmount || 0 }}</view>
                          <u-icon :name="aItem.isShowSettlement ? 'arrow-up' : 'arrow-down'" color="#444444" size="24rpx"></u-icon>
                        </view>
                      </view>
                      <view v-if="currentIndex === 1">
                        <view class="cell-settled-date op-flex op-flex-y-center">
                          <view>发起人：</view>
                          <view class="op-p-l-sm op-flex-1">{{ aItem.creator }}({{ aItem.clientName }})</view>
                        </view>
                        <view v-if="isShowCommissionBtn && detail.status !== 'invalid'" class="op-flex-row op-flex-end op-m-t-10">
                          <view class="cell-confirm-btn" @click.stop="handleShowPopup(aItem)">
                            <view class="cell-btn-text">确认佣金结算</view>
                          </view>
                          <view class="cell-reject-btn op-m-l-base" @click.stop="handleReject(aItem, cItem)">
                            <view class="cell-btn-text">驳回</view>
                          </view>
                        </view>
                      </view>
                      <view class="op-flex op-flex-row op-flex-between" v-if="currentIndex === 2">
                        <view class="cell-settled-date op-flex op-flex-row op-flex-y-center">
                          <view>结算时间：</view>
                          <view class="op-p-l-sm">{{ formatDate(aItem.settleDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
                        </view>
                        <view class="cell-operate-status">{{ aItem.settleType }}</view>
                      </view>
                    </view>
                    <view class="op-p-t-base" v-if="aItem.isShowSettlement">
                      <template v-if="aItem.customerSettleCoList.length > 0">
                        <view
                          class="settlement-content-cell op-flex op-flex-column cell-p-b-12"
                          v-for="(cItem, cIndex) in aItem.customerSettleCoList"
                          :key="cIndex"
                        >
                          <view class="op-flex op-flex-row op-flex-between op-flex-y-center">
                            <view class="op-flex-1 op-flex">
                              <view class="cell-status">{{ cItem.settleNodeName }}</view>
                              <view v-if="cItem.crmOrderInfoList && cItem.crmOrderInfoList.length > 0" class="op-flex-1">
                                (
                                <text v-for="(order, index) in cItem.crmOrderInfoList" :key="index">
                                  <text :class="['op-brand', `op-${order.brand}`]"></text>
                                  <text :class="['op-category', `op-${order.category}`]"></text>
                                  {{ index !== cItem.crmOrderInfoList.length - 1 ? '&' : '' }}
                                </text>
                                )
                              </view>
                            </view>
                            <view class="cell-price" v-if="cItem.settleType !== 'gift_reward' && cItem.settleAmount">
                              ¥ {{ cItem.settleAmount }}
                            </view>
                          </view>

                          <view class="cell-contract-amount" v-if="cItem.remark">{{ cItem.remark }}</view>
                          <template
                            v-if="cItem.settleType === 'gift_reward' && cItem.giftAttachmentList && cItem.giftAttachmentList.length > 0"
                          >
                            <view class="gift-wrap op-flex op-flex-wrap op-p-y-base" @click.stop="() => {}">
                              <sl-image-custom
                                v-for="(img, imgIndex) in cItem.giftAttachmentList"
                                :key="imgIndex"
                                width="200rpx"
                                height="200rpx"
                                mode="aspectFit"
                                radius="8rpx"
                                bgColor="#fff"
                                :isPreview="true"
                                :src="img.ossKey"
                                :previewImages="cItem.giftAttachmentList"
                              ></sl-image-custom>
                            </view>
                          </template>
                        </view>
                      </template>
                    </view>
                    <u-line color="#F2F2F2" margin="16rpx 0 16rpx 0" v-if="aIndex !== settlementApplyList.length - 1" />
                  </view>
                </template>
                <u-empty v-else mode="list" text="暂无相关数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
              </template>
            </view>
          </view>
        </view>
      </template>
    </sl-collapse>
    <u-popup :show="showPopup" mode="center" @close="showPopup = false" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="dialog-content op-flex-column op-flex-y-center op-p-x-40 op-p-t-40">
        <view class="title op-flex-y-center op-p-b-50">选择结算方式</view>
        <u-radio-group activeColor="#4378ff" :value="settlementMode" placement="culumn">
          <u-radio
            shape="circle"
            name="offline"
            label="线下结算（以商场和中介线下约定为准）"
            :customStyle="{ marginBottom: '20rpx' }"
          ></u-radio>
          <u-radio shape="circle" name="online" :disabled="true" label="线上结算（即将开放）"></u-radio>
        </u-radio-group>
      </view>
      <view class="popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
        <view class="button cancel op-flex-xy-center" @click="showPopup = false">取消</view>
        <view class="button confirm op-flex-xy-center" @click="handleConfirmSettlement">确认</view>
      </view>
    </u-popup>
    <!-- 礼品奖励选择弹窗 -->
    <u-popup
      :show="showGiftSelectionPopup"
      mode="center"
      @close="showGiftSelectionPopup = false"
      round="12rpx"
      zIndex="999999"
      :safeAreaInsetBottom="false"
    >
      <view class="gift-dialog-content op-flex-column">
        <view class="gift-title">确认佣金结算</view>
        <scroll-view class="gift-scroll-content" scroll-y="true">
          <view
            v-for="(item, index) in selectedApplyItem && selectedApplyItem.customerSettleCoList
              ? selectedApplyItem.customerSettleCoList
              : []"
            :key="index"
          >
            <view class="gift-subtitle op-text-center op-m-t-20 op-m-b-20">
              {{ item.settleNodeName }}
              <view class="gift-subtitle-price op-m-r-30" v-if="item.settleType !== 'gift_reward'">￥{{ item.settleAmount }}</view>
            </view>
            <view class="gift-subtitle-tips op-text-center">{{ item.remark }}</view>
            <view class="gift-content-wrapper" v-if="item.settleType === 'gift_reward'">
              <view class="gift-section-title op-m-b-20">确认奖励</view>
              <view class="gift-grid op-m-b-30">
                <view
                  v-for="(gift, index2) in item.giftAttachmentList || []"
                  :key="index2"
                  class="gift-item"
                  :class="{ selected: isGiftSelected(gift.id) }"
                  @click="toggleGift({ id: gift.id, type: 'reward', url: gift.url, ossKey: gift.ossKey })"
                >
                  <view class="gift-image-wrapper">
                    <sl-image-custom
                      width="100rpx"
                      height="100rpx"
                      mode="aspectFit"
                      radius="8rpx"
                      bgColor="#f5f5f5"
                      :src="(gift.url ? gift.url + '/' : '') + gift.ossKey"
                    ></sl-image-custom>
                    <view v-if="isGiftSelected(gift.id)" class="gift-selected-icon">
                      <u-icon name="checkmark" color="#fff" size="16"></u-icon>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </scroll-view>
        <view class="gift-popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
          <view class="button cancel op-flex-xy-center" @click="handleCancelGiftSelection">取消</view>
          <view class="button confirm op-flex-xy-center" @click="handleConfirmGiftSelection">确认</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate } from '@/utils/tools'
import env from '@/utils/env'
import { Confirm } from '@/utils/dialog'
import { settleNodeMap } from '@/pages-super-broker/static/index'
import RuleInfo from '@/pages-super-broker/components/RuleInfo.vue'
export default {
  components: {
    RuleInfo
  },
  props: {
    // 当前信息
    detail: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      imgUrl: `${env.ossCdnUrl}/MTDS/broker/images/jiesuanxinxi.png`,
      showPopup: false,
      isShowRule: false,
      isShowSettlement: false,
      currentIndex: 0,
      settlementInfo: null,
      customerSettleIdList: [],
      settlementApplyList: [],
      settlementAmountTotal: 0,
      settlementStatusList: [
        {
          value: 'wait_settle',
          name: '待结算'
        },
        {
          value: 'wait_confirm',
          name: '待确认'
        },
        {
          value: 'confirmed',
          name: '已结算'
        }
      ],
      settlementMode: 'offline',
      settlementRuleList: [],
      levelList: [],
      ruleRemarks: '',
      orgInfo: {},
      bringOrderId: '',
      brokerId: '',
      brokerName: '',
      todoId: '',
      isShowCommissionBtn: false,
      isShowApplyCommissionBtn: false,
      customerId: '',
      showGiftSelectionPopup: false,
      giftTemplates: [],
      selectedGifts: [],
      selectedApplyItem: null
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  async created() {
    const dictMap = await this.selectDictMapByCon({
      dictTypeList: ['ROOT_MTDS_BROKER_level_identity']
    })
    this.levelList = (dictMap['ROOT_MTDS_BROKER_level_identity'] || []).map((item) => ({ value: Number(item.value), label: item.label }))
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate: formatDate,
    getLevelLabel(val) {
      if (!val) {
        return ''
      }
      return this.levelList.find((item) => Number(item.value) === Number(val))?.label || ''
    },

    async initStart(data) {
      this.currentIndex = data?.currentIndex || 0
      this.bringOrderId = data?.bringOrderId
      this.brokerId = data?.brokerId
      this.brokerName = data?.brokerName
      this.todoId = data?.todoId
      this.customerId = data?.customerId
      await this.getRuleList()
      if (this.currentIndex === 0) {
        await this.getSettlementList('wait_settle')
      } else {
        await this.getSettlementApplyList(this.currentIndex === 1 ? 'wait_confirm' : 'confirmed')
      }
      this.getPermission()
    },

    // 结算信息 - 待结算
    async getSettlementList(currentStatus) {
      const params = {
        customerId: this.bringOrderId,
        settleStatus: currentStatus
      }
      const { status, data, message } = await this.$http('broker/getCustomerSettleListByCustomerId', params)
      if (!status) {
        message && this.$Toast(message)
        return
      }
      if (!data) {
        return
      }
      this.customerSettleIdList = data.customerSettleIdList || []
      const settlementList = (data.customerSettleList || []).map((item) => {
        return {
          ...item,
          settleNodeName: settleNodeMap[item.settleNode]
        }
      })
      if (settlementList.length) {
        const toCent = (v) => Math.round(Number(v || 0) * 100)
        const settlementAmountTotal = settlementList.reduce((sum, next) => sum + toCent(next.settleAmount), 0)
        this.settlementInfo = {
          settlementList: settlementList,
          settlementAmountTotal: +(settlementAmountTotal / 100).toFixed(2),
          creator: settlementList[0].creator,
          createTime: settlementList[0].createTime
        }
      } else {
        this.settlementInfo = null
      }
    },
    // 结算信息 - 待确认/已结算
    async getSettlementApplyList(currentStatus) {
      const params = {
        customerId: this.bringOrderId,
        status: currentStatus
      }
      const { status, data, message } = await this.$http('broker/getCustomerSettleApplyListByCustomerId', params)
      if (!status) {
        message && this.$Toast(message)
        return
      }
      const list = (data || []).map((item) => {
        return {
          ...item,
          customerSettleCoList:
            item?.customerSettleCoList.map((e) => {
              return {
                ...e,
                settleNodeName: settleNodeMap[e.settleNode]
              }
            }) || [],
          isShowSettlement: false
        }
      })
      this.settlementApplyList = list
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
      const { status, data } = await this.$http(
        `broker/${this.detail?.companyId ? 'getAssociationInfo' : 'getCommissionConfigListByCustomerIdInfo'}`,
        this.detail?.companyId ? companyParams : params
      )
      if (!status) {
        return
      }
      if ((data.detailList && data.detailList.length > 0) || (data.commissionNodeRatioList && data.commissionNodeRatioList.length > 0)) {
        const list = (data.detailList || data.commissionNodeRatioList || [])
          .filter((item) => {
            if (item.settleType === 'gift_reward') {
              return item.giftAttachmentList.length > 0
            }
            return item.settleValue > 0 || item.isStage
          })
          .sort((a, b) => a.sort - b.sort)
        this.settlementRuleList = list?.map((item) => {
          return {
            id: item.id,
            settleNodeName: item.settleNodeName,
            settleNode: item.settleNode,
            settleType: item.settleType,
            settleTypeName: item.settleTypeName,
            settleValue: item.settleValue,
            sort: item.sort,
            giftAttachmentList: item.giftAttachmentList,
            isStage: item.isStage,
            stageConfigList: item.stageConfigList,
            description: item.description
          }
        })
        this.ruleRemarks = data.remarks
        // this.getConfigOrgInfo()
      }
    },
    async getConfigOrgInfo() {
      const params = {
        orgId: this.userInfo?.orgId
      }
      const { status, data } = await this.$http('broker/getBrokerOrgInfo', params)
      if (!status) {
        return
      }
      this.orgInfo = data
    },
    async handleShowPopup(aItem) {
      console.log('detail', this.detail)
      console.log('aItem====', aItem)
      // 判断：当前待确认结算项下是否存在礼品奖励配置
      const hasGiftReward = (aItem?.customerSettleCoList || []).some((co) => {
        const list = co?.giftAttachmentList
        return Array.isArray(list) && list.length > 0
      })
      if (hasGiftReward) {
        // 存在礼品奖励：弹出礼品选择弹窗
        this.showGiftSelectionPopup = true
        this.settleApplyId = aItem.id
        this.selectedApplyItem = aItem
      } else {
        // 不存在礼品奖励：按原逻辑走结算方式弹窗
        this.showPopup = true
        this.settleApplyId = aItem.id
      }
    },
    // 确认佣金结算
    handleConfirmSettlement() {
      this.showPopup = false
      this.$emit('confirmSettlement', { settleApplyId: this.settleApplyId, transferType: this.settlementMode, todoId: this.todoId })
    },
    // 驳回
    handleReject(item) {
      Confirm({
        title: '温馨提示',
        content: '确认驳回结算申请？',
        confirmText: '确认',
        confirm: async (e) => {
          this.$emit('rejectSettlement', { settleApplyId: item.id, todoId: this.todoId })
        }
      })
    },
    handleSettlementToggle(index) {
      this.settlementApplyList[index].isShowSettlement = !this.settlementApplyList[index].isShowSettlement
    },
    handleRuleToggle() {
      this.isShowRule = !this.isShowRule
    },
    async handSelectTag(index) {
      this.currentIndex = index
      const currentStatus = this.settlementStatusList[index].value
      if (this.currentIndex === 0) {
        await this.getSettlementList(currentStatus)
      } else {
        await this.getSettlementApplyList(currentStatus)
      }
    },
    // 获取待确认佣金、驳回按钮权限
    async getPermission() {
      const menuList = ['permission_broker_confirm_commission', 'permission_broker_apply_commission']
      const { status, data, message } = await this.$http('common/ucMenuListPost', {
        menuPermissionList: menuList,
        userId: this.userInfo?.userId
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      if (data.length > 0) {
        this.isShowCommissionBtn = data.find((item) => item.permission === 'permission_broker_confirm_commission')
        this.isShowApplyCommissionBtn = data.find((item) => item.permission === 'permission_broker_apply_commission')
      }
    },
    async handleSettlement() {
      const params = {
        customerId: this.customerId,
        customerSettleIdList: this.customerSettleIdList
      }
      const { status } = await this.$http('broker/applySettlementBatch', params)
      if (status) {
        this.$Toast('操作成功！')
        this.$emit('update')
        await this.getSettlementList('wait_settle')
        this.handSelectTag(1)
      }
    },
    // 判断礼品是否已选择
    isGiftSelected(giftKey) {
      return this.selectedGifts.some((gift) => gift.id === giftKey)
    },

    // 切换礼品选择状态
    toggleGift(gift) {
      const giftId = gift.id
      if (!giftId) {
        return
      }
      const index = this.selectedGifts.findIndex((item) => item.id === giftId)
      if (index > -1) {
        // 已选择，移除
        this.selectedGifts.splice(index, 1)
      } else {
        // 未选择，添加，规范化存储 id
        this.selectedGifts.push({ ...gift, id: giftId })
      }
    },

    // 确认礼品选择
    handleConfirmGiftSelection() {
      // 验证是否至少选择了一个礼品
      if (this.selectedGifts.length === 0) {
        this.$Toast('请至少选择一个奖励礼品')
        return
      }

      // 封装成原来的数组对象结构，只保留id和giftAttachmentList
      const customerSettleCoList = this.selectedApplyItem.customerSettleCoList
        .filter((coItem) => coItem.settleType === 'gift_reward')
        .map((coItem) => {
          // 只保留选中的礼品
          const selectedGiftAttachmentList = (coItem.giftAttachmentList || []).filter((gift) =>
            this.selectedGifts.some((selectedGift) => selectedGift.id === gift.id)
          )
          return {
            id: coItem.id,
            giftAttachmentList: selectedGiftAttachmentList
          }
        })
      this.showGiftSelectionPopup = false

      // 发送确认佣金结算事件，包含封装后的数据
      this.$emit('confirmSettlement', {
        settleApplyId: this.settleApplyId,
        transferType: this.settlementMode,
        todoId: this.todoId,
        customerSettleCoList: customerSettleCoList
      })
      this.selectedGifts = []
    },
    handleCancelGiftSelection() {
      this.selectedGifts = []
      this.showGiftSelectionPopup = false
    }
  },
  onLoad() {}
}
</script>
<style lang="scss" scoped>
.settlement-info {
  padding: 16rpx 24rpx 25rpx 24rpx;

  .rule-panel {
    .rule-head-title {
      font-weight: 400;
      font-size: 30rpx;
      color: #333333;
      letter-spacing: 0;
      line-height: 48rpx;
    }
    .rule-info {
      font-weight: 400;
      font-size: 28rpx;
      color: #333333;
    }
  }
  .settlement-panel {
    .settlement-tags {
      .settlement-tags-item {
        padding: 0 24rpx;
        text-align: center;
        height: 64rpx;
        line-height: 64rpx;
        font-weight: 400;
        font-size: 28rpx;
        color: #666666;
        background: #ffffff;
        border: 1rpx solid #dddddd;
        border-radius: 8rpx;
        white-space: nowrap;
        &.active {
          height: 64rpx;
          font-weight: 400;
          font-size: 28rpx;
          color: #ffffff;
          background: #4378ff;
          border-radius: 8rpx;
        }
      }
    }
    .settlement-content {
      .settlement-content-cell {
        line-height: 48rpx;
      }
      .cell-p-b-12 {
        padding-bottom: 12rpx;
      }
      .cell-p-t-12 {
        padding-top: 12rpx;
      }
      .cell-status {
        margin-right: 24rpx;
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
      }
      .cell-price {
        margin-left: 24rpx;
        font-weight: 600;
        font-size: 28rpx;
        color: #333333;
        text-align: right;
      }
      .cell-contract-amount {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
      }
      .gift-wrap {
        gap: 24rpx;
      }
      .cell-total {
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
        letter-spacing: 0;
      }
      .cell-user-text {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
        letter-spacing: 0;
      }
      .cell-operate-status {
        font-weight: 400;
        font-size: 28rpx;
        color: #4378ff;
        letter-spacing: 0;
        text-align: right;
      }
      .cell-confirm-btn {
        padding: 0 24rpx;
        height: 60rpx;
        line-height: 60rpx;
        background: #4378ff;
        border-radius: 8rpx;
        flex-shrink: 0;
      }
      .cell-reject-btn {
        width: 100rpx;
        height: 60rpx;
        line-height: 60rpx;
        background: #4378ff;
        border-radius: 8rpx;
        flex-shrink: 0;
      }
      .cell-btn-text {
        font-weight: 400;
        font-size: 28rpx;
        color: #ffffff;
        letter-spacing: 0;
        text-align: center;
      }
      .cell-settled-date {
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
        letter-spacing: 0;
        line-height: 48rpx;
      }
    }
  }
}
.dialog-content {
  width: 600rpx;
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
.popup-bottom-btn {
  width: 100%;
  border-top: 1rpx solid #eee;
  .button {
    width: calc(100% / 2 - 16rpx);
    height: 120rpx;
    line-height: 100rpx;
    text-align: center;
    font-size: 34rpx;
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
.empty {
  color: #c0c4cc;
  font-size: 14px;
}
// 礼品选择弹窗样式
.gift-dialog-content {
  width: 600rpx;
  max-height: 80vh;
  padding: 40rpx 40rpx 0 40rpx;
  background: #fff;
  border-radius: 12rpx;
  .gift-title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-bottom: 20rpx;
  }

  .gift-subtitle {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 28rpx;
    color: #666;
    line-height: 40rpx;
    text-align: left;
  }

  .gift-subtitle-price {
    font-size: 28rpx;
    color: #333333;
    font-weight: bold;
  }

  .gift-subtitle-tips {
    font-size: 24rpx;
    color: #666;
    line-height: 40rpx;
    text-align: left;
  }

  .gift-scroll-content {
    flex: 1;
    max-height: 800rpx;
    overflow-y: auto;
    padding: 0 20rpx;
  }

  .gift-content-wrapper {
    max-height: 500rpx;
    overflow-y: auto;

    .gift-section-title {
      font-size: 30rpx;
      font-weight: 600;
      color: #333;
      padding: 20rpx 0 10rpx;
      border-bottom: 1rpx solid #f0f0f0;
    }

    .gift-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 20rpx;
      padding: 20rpx 0;

      .gift-item {
        position: relative;
        width: 140rpx;
        height: 140rpx;
        border: 2rpx solid #e0e0e0;
        border-radius: 12rpx;
        overflow: hidden;
        transition: all 0.3s ease;

        &.selected {
          border-color: #4378ff;
          background-color: #f0f4ff;
        }

        .gift-image-wrapper {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;

          .gift-selected-icon {
            position: absolute;
            top: 8rpx;
            right: 8rpx;
            width: 32rpx;
            height: 32rpx;
            background: #4378ff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }
      }
    }
  }

  .gift-popup-bottom-btn {
    width: 100%;
    border-top: 1rpx solid #eee;
    .button {
      width: calc(100% / 2 - 16rpx);
      height: 120rpx;
      line-height: 100rpx;
      text-align: center;
      font-size: 34rpx;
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
}
</style>
