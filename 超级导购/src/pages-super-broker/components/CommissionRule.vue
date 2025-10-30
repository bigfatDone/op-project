<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-08-29 14:30:58
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-09-01 15:28:13
 * @FilePath: \sale-tool-frontend\src\pages-super-broker\components\CommissionRule.vue
-->
<template>
  <view class="cooperate-table">
    <view class="settlement" v-if="localSettlementList.length > 0">
      <view class="settlement-header task op-flex op-flex-x-center op-flex-row op-flex-between">
        <view class="settlement-header-text">结算节点</view>
        <view class="settlement-header-text">结算方式</view>
        <view class="settlement-header-text">结算金额/比例</view>
      </view>
      <view class="settlement-content" v-if="localSettlementList.length > 0">
        <template v-for="(item, index) in localSettlementList">
          <view class="settlement-content-item" v-if="showNode(item)" :key="index">
            <view class="op-flex-y-center op-flex-between">
              <view class="item-node-name op-flex-y-center">{{ item.settleNodeName || '节点名称' }}</view>
              <view class="op-p-x-10" @click="handleAddDesc(item)">
                <sl-icon name="liangchidengji" size="24" color="#575B66"></sl-icon>
              </view>
              <view class="op-flex-1 op-flex">
                <view class="item-way op-flex op-flex-xy-center">
                  <view class="default-text op-color-333" v-if="['reported', 'entered_shop', 'measured'].includes(item.settleNode)">
                    按一口价
                  </view>
                  <view class="op-flex-row op-flex-y-center" v-else @click="showPickerFn(index, item.settleNode)">
                    <view class="custome-text">
                      <text :class="[item.settleTypeName ? 'op-color-333' : 'op-color-999']">
                        {{ item.settleTypeName || '请选择' }}
                      </text>
                    </view>
                    <view class="op-p-l-base">
                      <u-icon name="arrow-down-fill" color="#000000" size="10"></u-icon>
                    </view>
                  </view>
                </view>
                <view
                  v-if="hasModeNode.includes(item.settleNode) && item.settleType && showModel(item)"
                  class="item-way item-way-stage op-flex op-flex-xy-center op-m-l-10"
                  @click.stop="showSettleModePicker(index)"
                >
                  <view class="custome-text">
                    <text :class="[item.settleMode ? 'op-color-333' : 'op-color-999']">
                      {{ item.settleMode === 'stage' ? '阶梯' : '固定' }}
                    </text>
                  </view>
                  <view class="op-p-l-base">
                    <u-icon name="arrow-down-fill" color="#000000" size="10"></u-icon>
                  </view>
                </view>
              </view>

              <view v-if="item.settleType !== 'gift_reward'" class="item-money op-flex op-flex-xy-center op-m-l-10">
                <view
                  v-if="hasModeNode.includes(item.settleNode) && item.settleMode === 'stage'"
                  class="op-flex op-color-main"
                  @click="openStageConfig(index)"
                >
                  配置阶梯
                  <u-icon name="arrow-right" size="14" color="#4378FF"></u-icon>
                </view>
                <view v-else class="custome-text op-flex-row op-flex-y-center">
                  <u-input
                    :value="item.settleValue"
                    :type="digit"
                    fontSize="24rpx"
                    inputAlign="center"
                    maxlength="9"
                    :placeholder="item.settleType === 'one_price' ? '请输入金额' : '请输入比例'"
                    placeholderStyle="font-size:24rpx"
                    border="bottom"
                    @input="(val) => onInput(val, index)"
                    :disabled="disabled"
                  ></u-input>
                  <view class="op-p-l-sm">{{ item.settleType === 'one_price' ? '元' : '%' }}</view>
                </view>
              </view>
            </view>
            <view v-if="item.settleType === 'gift_reward'" class="op-m-t-20">
              <sl-upload
                :value="item.giftAttachmentList"
                width="146rpx"
                height="146rpx"
                maxCount="9"
                :disabled="disabled"
                :deletable="!disabled"
                @input="(val) => updateGiftAttachmentList(index, val)"
              ></sl-upload>
            </view>
            <view
              v-if="item.stageConfigList && item.stageConfigList.length && item.settleMode === 'stage' && item.settleType !== 'gift_reward'"
              class="op-m-t-10"
            >
              <stage-info :stageConfigList="item.stageConfigList" :settleType="item.settleType" />
            </view>
            <view v-if="item.description" class="op-m-t-10 op-font-28 op-color-666">说明：{{ item.description }}</view>
            <u-line color="#EAEAEA" margin="18rpx 0 0 0" />
          </view>
        </template>
      </view>
      <view class="remark op-flex">
        <view class="remark-title">备注</view>
        <view class="textarea-box op-flex-1">
          <u--textarea
            :value="localRemarks"
            placeholder="请输入"
            maxlength="100"
            confirmType="return"
            :disabled="disabled"
            @input="handleRemarksInput"
          ></u--textarea>
          <view class="textarea-count">{{ localRemarks.length > 100 ? '100' : localRemarks.length }}/100</view>
        </view>
      </view>
      <view class="settlement-switch">
        <view class="switch-content op-flex op-flex-row op-flex-between">
          <view class="switch-content-text op-flex-y-center">按配置最后节点统一结算</view>
          <u-switch
            :value="localTogetherSettle"
            active-color="#4378FF"
            size="22"
            :disabled="disabled"
            @change="handleTogetherSettleChange"
          ></u-switch>
        </view>
        <view class="switch-content-tips op-right">关闭则根据节点分次结算</view>
      </view>
    </view>

    <!-- 选择器组件 -->
    <u-picker
      :show="showPicker"
      :columns="pickerList"
      keyName="label"
      :closeOnClickOverlay="true"
      @confirm="changePaymentMethod"
      @close="showPicker = false"
      @cancel="showPicker = false"
    ></u-picker>

    <u-picker
      :show="settleModePickerVisible"
      :columns="[settleModeOptions]"
      keyName="label"
      :closeOnClickOverlay="true"
      @confirm="onSettleModeConfirm"
      @close="settleModePickerVisible = false"
      @cancel="settleModePickerVisible = false"
    ></u-picker>

    <!-- 添加说明弹窗 -->
    <sl-modal ref="descModalRef">
      <view slot="content" class="textarea-box">
        <u--textarea v-model="descText" placeholder="请输入" maxlength="100"></u--textarea>
        <view class="textarea-count">{{ descText.length > 100 ? '100' : descText.length }}/100</view>
      </view>
    </sl-modal>
  </view>
</template>

<script>
import StageInfo from '@/pages-super-broker/components/StageInfo.vue'
import { showModel } from '../static'

export default {
  name: 'CommissionRule',
  components: {
    StageInfo
  },
  props: {
    // 传入初始化数据，而不是直接传入 settlementList
    initData: {
      type: Array,
      default: () => []
    },
    channelMode: {
      type: [Number, String],
      default: null
    },
    remarks: {
      type: String,
      default: ''
    },
    togetherSettle: {
      type: Boolean,
      default: false
    },
    hasModeNode: {
      type: Array,
      default: () => []
    },
    disabled: {
      type: Boolean,
      default: false
    },
    isCompany: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // 组件内部维护 settlementList
      localSettlementList: [
        {
          settleNode: 'reported',
          settleNodeName: '已报备',
          settleType: 'one_price',
          settleTypeName: '按一口价',
          settleValue: 0,
          sort: 1,
          giftAttachmentList: [],
          stageConfigList: [],
          settleMode: 'fixed',
          channelModes: [1, 2, 3, 4]
        },
        {
          settleNode: 'entered_shop',
          settleNodeName: '已进店',
          settleType: 'one_price',
          settleTypeName: '按一口价',
          settleValue: 0,
          sort: 2,
          giftAttachmentList: [],
          stageConfigList: [],
          settleMode: 'fixed',
          channelModes: [1, 2, 3, 4]
        },
        {
          settleNode: 'measured',
          settleNodeName: '已量尺',
          settleType: 'one_price',
          settleTypeName: '按一口价',
          settleValue: 0,
          sort: 3,
          giftAttachmentList: [],
          stageConfigList: [],
          settleMode: 'fixed',
          channelModes: [1, 2, 3, 4]
        },
        {
          settleNode: 'paid_deposit',
          settleNodeName: '已交定',
          settleType: '',
          settleTypeName: '',
          settleValue: 0,
          sort: 4,
          giftAttachmentList: [],
          stageConfigList: [],
          settleMode: 'fixed',
          channelModes: [1, 3, 4]
        },
        {
          settleNode: 'signed_contract',
          settleNodeName: '已签合同（定制）',
          settleType: '',
          settleTypeName: '',
          settleValue: 0,
          sort: 5,
          giftAttachmentList: [],
          stageConfigList: [],
          settleMode: 'fixed',
          channelModes: [1, 2, 3, 4]
        },
        {
          settleNode: 'signed_contract_decorate',
          settleNodeName: '已签合同（装修）',
          settleType: '',
          settleTypeName: '',
          settleValue: 0,
          sort: 6,
          giftAttachmentList: [],
          stageConfigList: [],
          settleMode: 'fixed',
          channelModes: [1, 2, 3, 4]
        },
        {
          settleNode: 'have_order',
          settleNodeName: '已下单',
          settleType: '',
          settleTypeName: '',
          settleValue: 0,
          sort: 7,
          giftAttachmentList: [],
          stageConfigList: [],
          settleMode: 'fixed',
          channelModes: [1, 3, 4]
        },
        {
          settleNode: 'installed',
          settleNodeName: '已安装',
          settleType: '',
          settleTypeName: '',
          settleValue: 0,
          sort: 8,
          giftAttachmentList: [],
          stageConfigList: [],
          settleMode: 'fixed',
          channelModes: [1, 3, 4]
        }
      ],
      showPicker: false,
      currentIndex: null,
      pickerList: [],
      paymentMethodList: [
        [
          { value: 'one_price', label: '按一口价' },
          { value: 'contract_price_ratio', label: '按合同额' },
          { value: 'gift_reward', label: '按礼品奖励' },
          { value: 'total_order_count', label: '按总报备数' },
          { value: 'broker_level', label: '按中介等级' },
          { value: 'total_contract_price', label: '按总合同额' }
        ]
      ],
      settleModePickerVisible: false,
      settleModeOptions: [
        { value: 'fixed', label: '固定' },
        { value: 'stage', label: '阶梯' }
      ],
      settleModeCurrentIndex: null,
      descText: '',
      localRemarks: this.remarks,
      localTogetherSettle: this.togetherSettle
    }
  },
  watch: {
    initData: {
      handler(newVal) {
        if (newVal && newVal.length > 0) {
          this.initializeSettlementList(newVal)
        }
      },
      immediate: true
    },
    remarks(newVal) {
      this.localRemarks = newVal
    },
    togetherSettle(newVal) {
      this.localTogetherSettle = newVal
    },
    isCompany(newVal) {
      if (newVal) {
        // 企业合作的暂不支持“按礼品奖励”
        this.paymentMethodList = [this.paymentMethodList[0].filter((item) => item.value !== 'gift_reward')]
      }
    }
  },
  methods: {
    showModel,
    // 根据初始化数据更新 settlementList
    initializeSettlementList(initData) {
      const list = [...initData]
      // 添加channelModel
      list.map((item) => {
        item.channelModes = this.localSettlementList.find((_) => _.settleNode === item.settleNode)?.channelModes || [1, 2, 3, 4]
      })

      if (this.isCompany) {
        if (!list.length) {
          this.localSettlementList.forEach((item) => {
            item.personalCommissionRatio = 0
            item.currentDepartmentCommissionRatio = 0
            item.superiorDepartmentCommissionRatio = 0
            item.enterpriseCommissionRatio = 0
            item.currentDepartmentId = null
            item.superiorDepartmentId = null
            item.description = ''
            delete item.giftAttachmentList
            delete item.stageConfigList
            delete item.settleMode
          })
          return
        }
        // 空数据节点不保存，保存数据不一定完整，需要合并
        this.localSettlementList.forEach((settlement) => {
          const item = list.find((_item) => _item.settleNode === settlement.settleNode) || {}
          Object.assign(settlement, item)
          settlement.settleMode = settlement.isStage ? 'stage' : 'fixed'
          settlement.settleType = settlement.settleType === 'contract_order_price_ratio' ? '' : settlement.settleType
          settlement.settleTypeName = settlement.settleType === 'contract_order_price_ratio' ? '' : settlement.settleTypeName
          settlement.channelModes = settlement.channelModes || [1, 2, 3, 4]
        })
      } else {
        this.localSettlementList.forEach((settlement) => {
          const item = list.find((_item) => _item.settleNode === settlement.settleNode) || {}
          Object.assign(settlement, item || {})
          settlement.settleMode = settlement.isStage ? 'stage' : 'fixed'
          settlement.settleType = settlement.settleType === 'contract_order_price_ratio' ? '' : settlement.settleType
          settlement.settleTypeName = settlement.settleType === 'contract_order_price_ratio' ? '' : settlement.settleTypeName
          settlement.channelModes = settlement.channelModes || [1, 2, 3, 4]
        })

        // 处理特殊节点
        const nodeList = this.localSettlementList.map(({ settleNode }) => settleNode)
        if (nodeList.length && !nodeList.includes('signed_contract_decorate')) {
          const index = this.localSettlementList.findIndex((item) => item.settleNode === 'signed_contract')
          if (index !== -1) {
            this.localSettlementList.splice(index + 1, 0, {
              settleNode: 'signed_contract_decorate',
              settleNodeName: '已签合同（装修）',
              settleType: '',
              settleTypeName: '',
              settleValue: 0,
              sort: 6,
              giftAttachmentList: [],
              channelModes: [1, 2, 3, 4]
            })
            this.localSettlementList.forEach((item, index) => {
              item.sort = index + 1
            })
          }
        }
      }
    },
    // 根据渠道类型是都展示节点
    showNode(node) {
      const _channelMode = parseInt(this.channelMode)
      return node.channelModes.includes(_channelMode)
    },
    showPickerFn(index, node) {
      if (this.disabled) {
        return
      }
      // 针对渠道类型为"经纪人"、"设计师"和"异业"的佣金模板，不显示“按合同额”结算方式
      if (node === 'paid_deposit' && [1, 3, 4].includes(this.channelMode)) {
        this.pickerList = [this.paymentMethodList[0].filter((item) => item.value !== 'contract_price_ratio')]
      } else {
        this.pickerList = this.$deepClone(this.paymentMethodList)
      }
      this.showPicker = true
      this.currentIndex = index
    },
    changePaymentMethod(val) {
      const value = val && val.value && val.value.length ? val.value[0].value : null
      const label = val && val.value && val.value.length ? val.value[0].label : null

      const cur = this.localSettlementList[this.currentIndex]
      cur.settleType = value
      cur.settleTypeName = label
      if (cur.isStage || cur.settleMode === 'stage') {
        cur.stageConfigList = []
      }

      this.showPicker = false

      if (['total_order_count', 'broker_level', 'total_contract_price'].includes(cur.settleType)) {
        this.$nextTick(() => {
          this.localSettlementList[this.currentIndex].settleMode = 'stage'
        })
      } else {
        this.$nextTick(() => {
          this.localSettlementList[this.currentIndex].settleMode = 'fixed'
        })
      }
    },
    // 添加说明
    handleAddDesc(item) {
      const index = this.localSettlementList.indexOf(item)
      if (index === -1) {
        return
      }

      this.descText = item.description || ''
      this.$refs.descModalRef.init({
        title: '添加说明',
        confirmText: '确认添加',
        show: true,
        confirm: () => {
          // NOTE: 直接赋值无法触发视图更新
          this.localSettlementList.splice(index, 1, {
            ...item,
            description: this.descText
          })
        }
      })
    },
    onInput(e, index) {
      this.$nextTick(() => {
        // 限制只能输入一个.和2位小数
        let text = e.match(/^[\d|0]*(\.?\d{0,2})/g)[0] || ''
        // 当只输入.的时候前面补0
        if (text === '.') {
          text = '0.'
        }
        // 不能是01，02等0开头的值
        if (text.length === 2 && text.indexOf('.') < 0 && text[0] === '0') {
          text = text[1]
        }
        if (text === '0.00') {
          text = '0.01'
        }
        this.localSettlementList[index].settleValue = text
      })
    },
    // 显示阶梯模式选择器
    showSettleModePicker(index) {
      if (this.disabled) {
        return
      }
      const cur = this.localSettlementList[index]
      if (['total_order_count', 'broker_level', 'total_contract_price'].includes(cur.settleType)) {
        this.settleModeOptions = [{ value: 'stage', label: '阶梯' }]
      } else {
        this.settleModeOptions = [
          { value: 'fixed', label: '固定' },
          { value: 'stage', label: '阶梯' }
        ]
      }
      this.settleModeCurrentIndex = index
      this.settleModePickerVisible = true
    },
    // 阶梯模式选择器确认
    onSettleModeConfirm(val) {
      const selectedValue = val && val.value && val.value.length ? val.value[0].value : null

      const currentIndex = this.settleModeCurrentIndex
      // 防御性检查避免越界访问
      if (currentIndex < 0 || currentIndex >= this.localSettlementList.length) {
        this.settleModePickerVisible = false
        return
      }

      const currentItem = this.localSettlementList[currentIndex]
      currentItem.settleMode = selectedValue

      // 重置节点信息
      Object.assign(currentItem, {
        settleValue: selectedValue === 'stage' ? 100 : '',
        personalCommissionRatio: '',
        currentDepartmentCommissionRatio: '',
        superiorDepartmentCommissionRatio: '',
        enterpriseCommissionRatio: '',
        stageConfigList: []
      })

      this.settleModePickerVisible = false
    },
    // 打开阶梯配置页面
    openStageConfig(index) {
      if (this.disabled) {
        return
      }

      const stageConfigList = this.localSettlementList[index].stageConfigList
      this.$storage.setItem('stageConfigList', stageConfigList)

      // 监听阶梯配置确认事件
      uni.$once('stageConfigConfirm', ({ index: configIndex, stageConfigList: newStageConfigList }) => {
        // 更新组件内部数据
        this.localSettlementList[configIndex].stageConfigList = newStageConfigList
        this.$storage.removeItem('stageConfigList')
      })

      // 跳转到阶梯配置页面
      this.$jumpTo({
        name: 'stage-config',
        params: {
          index,
          type: this.localSettlementList[index].settleType
        }
      })
    },
    // 处理备注输入
    handleRemarksInput(value) {
      this.localRemarks = value
      this.$emit('update:remarks', value)
    },
    // 处理统一结算开关变化
    handleTogetherSettleChange(value) {
      this.localTogetherSettle = value
      this.$emit('update:togetherSettle', value)
    },
    // 更新礼品附件列表
    updateGiftAttachmentList(index, value) {
      this.localSettlementList[index].giftAttachmentList = value
    },
    // 提供给父组件获取最终数据的方法
    getSettlementList() {
      return this.localSettlementList
    }
  }
}
</script>

<style lang="scss" scoped>
.cooperate-table {
  padding: 24rpx;
  .settlement {
    background: #ffffff;
    border-radius: 16rpx;
    .settlement-header {
      padding: 16rpx 24rpx;
      background: #f9f9f9;
      border-radius: 16rpx 16rpx 0 0;
      .settlement-header-text {
        font-weight: 400;
        font-size: 28rpx;
        color: #666666;
      }
    }
    .settlement-content {
      .settlement-content-item {
        padding: 18rpx 24rpx;
        .item-node-name {
          width: 100rpx;
          font-weight: 600;
          font-size: 28rpx;
          color: #333333;
        }
        .item-way {
          width: 210rpx;
          height: 74rpx;
          border-bottom: 1rpx solid #c0c0c0;
          font-weight: 400;
          font-size: 28rpx;
          text-align: center;
        }
        .item-way-stage {
          width: 100rpx;
        }
        .item-money {
          width: 170rpx;
          height: 74rpx;
          border-radius: 8rpx;
          font-weight: 400;
          font-size: 28rpx;
          color: #333333;
          text-align: center;
        }
      }
    }
    .remark {
      padding: 24rpx;
      .remark-title {
        margin-right: 24rpx;
        font-size: 28rpx;
        color: #333333;
      }
    }
    .settlement-switch {
      padding: 35px 24rpx;
      .switch-content {
        .switch-content-text {
          font-weight: 600;
          font-size: 28rpx;
          color: #333333;
        }
      }
      .switch-content-tips {
        font-weight: 400;
        font-size: 24rpx;
        color: #999999;
        text-align: right;
        padding-top: 20rpx;
      }
    }
  }
}

.textarea-box {
  position: relative;
  width: 100%;
  .textarea-count {
    position: absolute;
    right: 20rpx;
    bottom: 8rpx;
    font-size: 24rpx;
    color: #999999;
  }
}
</style>
