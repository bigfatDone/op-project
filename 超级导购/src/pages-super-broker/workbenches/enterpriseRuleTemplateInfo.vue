<template>
  <view class="cooperate-page">
    <view class="cooperate-rule">
      <view class="rule op-flex op-flex-column">
        <view class="rule-head op-required op-flex op-flex-y-center">
          模板名称：
          <u-input
            v-model="templateInfo.templateName"
            placeholder="请输入模板名称"
            border="bottom"
            :disabled="disabled"
            :customStyle="{
              fontSize: '36rpx',
              fontWeight: '500',
              padding: '0'
            }"
          />
        </view>
        <view class="rule-head op-required op-flex op-flex-y-center" @click="showChannelPicker">
          渠道模式：
          <u-input
            v-model="templateInfo.channelModeName"
            disabled
            :disabledColor="disabled ? '#f5f7fa' : '#ffffff'"
            placeholder="请选择渠道模式"
            border="bottom"
            suffixIcon="arrow-right"
            @click.native="showChannelPicker"
          ></u-input>
        </view>
        <view class="rule-content op-flex op-flex-row">
          <u-icon name="info-circle" size="14" color="#575B66"></u-icon>
          <text class="op-m-l-10">温馨提示:</text>
        </view>
        <view class="rule-content op-m-t-10">当单个客户满足配置的佣金规则时，系统可自动计算出每个带单客户的总佣金</view>
      </view>
    </view>
    <view class="cooperate-table">
      <view class="settlement" v-if="templateInfo.nodeDetailAndRatioCmdList.length">
        <view class="settlement-header task op-flex op-flex-row op-flex-between">
          <view class="settlement-header-text op-flex-1">结算节点</view>
          <view class="settlement-header-text op-flex-1">结算方式</view>
          <view class="settlement-header-text op-flex-1">总结算金额/比例</view>
        </view>
        <view class="settlement-content">
          <template v-for="(item, index) in templateInfo.nodeDetailAndRatioCmdList">
            <view class="settlement-content-item" v-if="showNode(item)" :key="index">
              <u--form labelAlign="right" label-width="300rpx">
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
                      :disabled="disabled"
                    >
                      配置阶梯
                      <u-icon name="arrow-right" size="14" color="#4378FF"></u-icon>
                    </view>
                    <view v-else class="custome-text op-flex-row op-flex-y-center">
                      <u-input
                        v-model="item.settleValue"
                        :disabled="disabled"
                        type="digit"
                        fontSize="24rpx"
                        inputAlign="center"
                        maxlength="9"
                        :placeholder="item.settleType === 'one_price' ? '请输入金额' : '请输入比例'"
                        placeholderStyle="font-size:24rpx"
                        border="bottom"
                        @blur="onInput($event, 'settleValue', index)"
                      ></u-input>
                      <view class="op-p-l-sm">{{ item.settleType ? (item.settleType === 'one_price' ? '元' : '%') : '' }}</view>
                    </view>
                  </view>
                </view>
                <view v-if="item.settleType === 'gift_reward'" class="op-m-t-20">
                  <sl-upload
                    v-model="item.giftAttachmentList"
                    width="146rpx"
                    height="146rpx"
                    maxCount="9"
                    :disabled="disabled"
                    :deletable="!disabled"
                  ></sl-upload>
                </view>
                <view
                  v-if="
                    item.stageConfigList && item.stageConfigList.length && item.settleMode === 'stage' && item.settleType !== 'gift_reward'
                  "
                  class="op-m-t-10"
                >
                  <stage-info :stageConfigList="item.stageConfigList" :settleType="item.settleType" />
                </view>
                <view v-if="item.description" class="op-m-t-10 op-font-28 op-color-666">说明：{{ item.description }}</view>
                <!--  -->
                <u-form-item label="个人佣金比例:" :borderBottom="false">
                  <u-input
                    v-model="item.personalCommissionRatio"
                    border="bottom"
                    type="digit"
                    @input="onInput($event, 'personalCommissionRatio', index)"
                  >
                    <template #suffix>{{ getSettleTypeUnitName(item) }}</template>
                  </u-input>
                </u-form-item>
                <u-form-item label="本部门佣金比例:" :borderBottom="false">
                  <u-input
                    v-model="item.currentDepartmentCommissionRatio"
                    border="bottom"
                    @input="onInput($event, 'currentDepartmentCommissionRatio', index)"
                  >
                    <template #suffix>{{ getSettleTypeUnitName(item) }}</template>
                  </u-input>
                </u-form-item>
                <u-form-item label="上级部门佣金比例:" :borderBottom="false">
                  <u-input
                    v-model="item.superiorDepartmentCommissionRatio"
                    border="bottom"
                    @input="onInput($event, 'superiorDepartmentCommissionRatio', index)"
                  >
                    <template #suffix>{{ getSettleTypeUnitName(item) }}</template>
                  </u-input>
                </u-form-item>
                <u-form-item label="企业佣金比列:" :borderBottom="false">
                  <u-input
                    v-model="item.enterpriseCommissionRatio"
                    border="bottom"
                    type="digit"
                    readonly
                    @input="onInput($event, 'enterpriseCommissionRatio', index)"
                  >
                    <template #suffix>{{ getSettleTypeUnitName(item) }}</template>
                  </u-input>
                  <template #error>
                    <view class="error-text" v-if="item.enterpriseCommissionRatio < 0">佣金比例总和不能超过{{ item.settleValue }}</view>
                  </template>
                </u-form-item>
              </u--form>
              <u-line color="#EAEAEA" margin="18rpx 0 0 0" />
            </view>
          </template>
        </view>
        <view class="remark op-flex">
          <view class="remark-title">备注</view>
          <view class="textarea-box op-flex-1">
            <u--textarea v-model="templateInfo.remarks" placeholder="请输入" maxlength="100"></u--textarea>
            <view class="textarea-count">
              {{
                templateInfo.remarks && templateInfo.remarks.length > 100 ? '100' : templateInfo.remarks && templateInfo.remarks.length
              }}/100
            </view>
          </view>
        </view>
        <view class="settlement-switch">
          <view class="switch-content op-flex op-flex-row op-flex-between">
            <view class="switch-content-text op-flex-y-center">按配置最后节点统一结算</view>
            <u-switch v-model="templateInfo.togetherSettle" active-color="#4378FF" size="22" :disabled="disabled"></u-switch>
          </view>
          <view class="switch-content-tips op-right">关闭则根据节点分次结算</view>
        </view>
      </view>
    </view>

    <div class="op-m-t-lg op-p-lg bottom-btn-safe-padding-bottom" style="height: 88rpx" v-if="!disabled"></div>

    <view class="btn-panel bottom-btn-safe-padding-bottom op-bg-fff op-flex op-p-lg" v-if="!disabled">
      <div class="btn" @click="submit">保存</div>
    </view>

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
      :show="isChannelPickerVisible"
      :columns="channelModeList"
      keyName="label"
      :closeOnClickOverlay="true"
      @confirm="changeChannelMode"
      @close="isChannelPickerVisible = false"
      @cancel="isChannelPickerVisible = false"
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
import { asyncdDelay, formatDate } from '@/utils/tools'
import { setPageTitle } from '@/utils/uniapi'
import StageInfo from '../components/StageInfo.vue'
import { channelModeList, channelModeMap, showModel } from '../static'
import { Toast } from '@/utils/dialog'
import { mapGetters } from 'vuex'
const settlementList = [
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
]
export default {
  name: 'EnterpriseRuleTemplateInfo',
  components: {
    StageInfo
  },
  data() {
    return {
      loading: false,
      saveLoading: false,
      showPicker: false,
      currentIndex: null,
      // 操作类型 detail: 详情，create: 新增, edit: 编辑
      templateType: null,
      currentTemplateType: null, // 模版类型 0 个人 1企业
      // 新增channelMode数组，关联展示节点
      settlementList,
      templateInfo: {
        id: '',
        isTemplate: true,
        orgId: null,
        templateName: '',
        channelMode: '',
        channelModeName: '',
        type: 'enterprise',
        nodeDetailAndRatioCmdList: settlementList.map((item) => {
          return {
            ...item,
            settleType: item.settleType,
            settleTypeName: item.settleTypeName,
            settleValue: '',
            personalCommissionRatio: '',
            currentDepartmentCommissionRatio: '',
            superiorDepartmentCommissionRatio: '',
            enterpriseCommissionRatio: '',
            description: ''
          }
        }),
        togetherSettle: false,
        remarks: ''
      },
      paymentMethodList: [
        [
          { value: 'one_price', label: '按一口价' },
          { value: 'contract_price_ratio', label: '按合同额' },
          { value: 'total_order_count', label: '按总报备数' },
          { value: 'broker_level', label: '按中介等级' },
          { value: 'total_contract_price', label: '按总合同额' }
          // { value: 'contract_order_price_ratio', label: '按下单合同额' },
          // { value: 'production_order_amount_ratio', label: '按结算额' },
          // { value: 'gift_reward', label: '按礼品奖励' }
        ]
      ],
      pickerList: [],
      channelModeList: [channelModeList],
      isChannelPickerVisible: false,
      settleModePickerVisible: false,
      settleModeOptions: [
        { value: 'fixed', label: '固定' },
        { value: 'stage', label: '阶梯' }
      ],
      settleModeCurrentIndex: null,
      hasModeNode: [],
      descText: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    orgId() {
      return this.userInfo?.orgId
    },
    disabled() {
      return this.templateType === 'detail'
    }
  },
  methods: {
    formatDate,
    showModel,
    // 根据渠道类型是都展示节点
    showNode(node) {
      return node.channelModes.includes(this.templateInfo.channelMode)
    },
    showPickerFn(index, node) {
      if (this.disabled) {
        return
      }
      // 针对渠道类型为"经纪人"、"设计师"和"异业"的佣金模板，不显示“按合同额”结算方式
      if (node === 'paid_deposit' && [1, 3, 4].includes(this.templateInfo.channelMode)) {
        this.pickerList = [this.paymentMethodList[0].filter((item) => item.value !== 'contract_price_ratio')]
      } else {
        this.pickerList = this.$deepClone(this.paymentMethodList)
      }
      this.showPicker = true
      this.currentIndex = index
    },
    showChannelPicker() {
      if (this.disabled) {
        return
      }
      this.isChannelPickerVisible = true
    },
    changeChannelMode(val) {
      const value = val && val.value && val.value.length ? val.value[0].value : null
      const label = val && val.value && val.value.length ? val.value[0].label : null
      this.templateInfo.channelMode = value
      this.templateInfo.channelModeName = label
      this.isChannelPickerVisible = false
    },
    changePaymentMethod(val) {
      const value = val && val.value && val.value.length ? val.value[0].value : null
      const label = val && val.value && val.value.length ? val.value[0].label : null
      const cur = this.templateInfo.nodeDetailAndRatioCmdList[this.currentIndex]
      cur.settleType = value
      cur.settleTypeName = label
      if (cur.isStage || cur.settleMode === 'stage') {
        cur.stageConfigList = []
      }

      this.showPicker = false

      if (['total_order_count', 'broker_level', 'total_contract_price'].includes(cur.settleType)) {
        this.$nextTick(() => {
          this.templateInfo.nodeDetailAndRatioCmdList[this.currentIndex].settleMode = 'stage'
        })
      } else {
        this.$nextTick(() => {
          this.templateInfo.nodeDetailAndRatioCmdList[this.currentIndex].settleMode = 'fixed'
        })
      }
    },
    // 添加说明
    handleAddDesc(item) {
      this.descText = item.description || ''
      this.$refs.descModalRef.init({
        title: '添加说明',
        confirmText: '确认添加',
        show: true,
        confirm: () => {
          item.description = this.descText
        }
      })
    },
    // 获取模板详情
    async getCommissionTempInfo() {
      if (this.loading || !this.templateInfo.id) {
        return
      }
      this.loading = true
      const { status, data } = await this.$http('broker/commissionAssociationInfo', {
        id: this.templateInfo.id,
        showZero: true
      })
      this.loading = false
      if (!status) {
        return
      }
      // 回填表单
      const { commissionNodeRatioList: _list, ...rest } = data
      Object.assign(this.templateInfo, rest) // 回填模板信息
      // 回填节点信息
      this.templateInfo.nodeDetailAndRatioCmdList.map((item) => {
        const _remoteItem = _list.find((_) => _.settleNode === item.settleNode)
        // 回填历史数据缺失channelModes
        const currentTemplateItem = this.settlementList.find((_) => _.settleNode === item.settleNode)
        if (_remoteItem) {
          _remoteItem.channelModes = _remoteItem.channelModes ? _remoteItem.channelModes : currentTemplateItem.channelModes
          _remoteItem.giftAttachmentList = _remoteItem.giftAttachmentList || []
          _remoteItem.stageConfigList = _remoteItem.stageConfigList || []
          _remoteItem.settleMode = _remoteItem.isStage ? 'stage' : 'fixed'
        }

        return Object.assign(item, _remoteItem || {})
      })
    },
    onInput(value, field, index) {
      this.$nextTick(() => {
        // 限制只能输入一个.和2位小数
        const text = value.match(/^\d*(\.\d{0,2})?/g)?.[0] || ''
        if (!text) {
          const targetItem = this.templateInfo.nodeDetailAndRatioCmdList[index]
          if (targetItem) {
            targetItem[field] = ''
          }
          Toast('请输入正确的数字，最多两位小数！')
        }
        // 仅处理当前修改的节点
        const targetItem = this.templateInfo.nodeDetailAndRatioCmdList[index]
        if (!targetItem) {
          return
        }
        // 限制只能输入一个.和2位小数
        targetItem[field] = text

        // 将数值转换为整型避免浮点误差 (扩展函数)
        const toCent = (v) => Math.round(Number(v || 0) * 100)

        const _settleValue = toCent(targetItem.settleValue)

        // 计算企业佣金比例
        const sum = [
          toCent(targetItem.personalCommissionRatio),
          toCent(targetItem.currentDepartmentCommissionRatio),
          toCent(targetItem.superiorDepartmentCommissionRatio)
        ].reduce((a, b) => a + b, 0)
        targetItem.enterpriseCommissionRatio = +((_settleValue - sum) / 100).toFixed(2)
      })
    },
    // 保存
    async submit() {
      if (this.saveLoading) {
        return
      }
      let valid = true
      this.templateInfo.orgId = this.orgId
      if (!this.orgId) {
        return Toast('账号信息错误，请切换帐号！')
      }
      this.templateInfo.nodeDetailAndRatioCmdList.map((item) => {
        item.settleValue = item.settleType === 'gift_reward' ? 0 : item.settleValue
        if (item.settleValue > 0 && !item.settleType) {
          this.$Toast('请完善节点【' + item.settleNodeName + '】佣金配置')
          valid = false
          return
        }
      })
      if (!valid) {
        return
      }
      if (!this.templateInfo.templateName) {
        this.$Toast('请输入模板名称')
        return
      }
      if (!this.templateInfo.channelMode) {
        this.$Toast('请选择渠道模式')
        return
      }
      const _nodeDetailAndRatioCmdList = this.templateInfo.nodeDetailAndRatioCmdList.filter(
        (item) => item.isStage || item.settleMode === 'stage'
      )
      if (_nodeDetailAndRatioCmdList.some((_) => !_.stageConfigList.length)) {
        return this.$Toast('请设置阶梯配置')
      }
      // 固定模式下，清空阶梯配置
      this.templateInfo.nodeDetailAndRatioCmdList.forEach((item) => {
        if (item.settleMode === 'fixed') {
          item.stageConfigList = []
        } else if (item.stageConfigList) {
          item.stageConfigList.forEach((stage) => {
            stage.settleType = 'contract_price_ratio' // 阶梯配置的结算方式固定为“按合同额”
          })
        }
      })
      // 过滤掉非当前channelMode的节点
      this.templateInfo.nodeDetailAndRatioCmdList = this.templateInfo.nodeDetailAndRatioCmdList.filter((item) =>
        item.channelModes.includes(this.templateInfo.channelMode)
      )
      this.saveLoading = true
      const api = this.templateInfo.id ? 'broker/commissionAssociationTempUpdate' : 'broker/commissionAssociationSave'
      const { status, message } = await this.$http(api, this.templateInfo, {
        loading: '保存中...'
      })
      this.saveLoading = false
      if (!status) {
        this.$Toast(message, '设置佣金失败')
        return
      }
      this.$Toast('保存成功！')
      await asyncdDelay(1000)
      uni.$emit('refreshCommissionTempList')
      this.$back()
    },
    // 打开阶梯配置页面
    openStageConfig(index) {
      if (this.disabled) {
        return
      }
      this.$storage.setItem('stageConfigList', this.templateInfo.nodeDetailAndRatioCmdList[index].stageConfigList)
      uni.$on('stageConfigConfirm', ({ index: configIndex, stageConfigList }) => {
        this.templateInfo.nodeDetailAndRatioCmdList[configIndex].stageConfigList = stageConfigList
        this.$storage.removeItem('stageConfigList')
      })
      this.$jumpTo({
        name: 'stage-config',
        params: {
          index,
          type: this.templateInfo.nodeDetailAndRatioCmdList[index].settleType
        }
      })
    },
    // 显示阶梯模式选择器
    showSettleModePicker(index, node) {
      if (this.disabled) {
        return
      }
      const cur = this.templateInfo.nodeDetailAndRatioCmdList[index]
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
      const value = val && val.value && val.value.length ? val.value[0].value : null
      // 重置节点信息
      this.templateInfo.nodeDetailAndRatioCmdList = this.templateInfo.nodeDetailAndRatioCmdList.map((item, i) => {
        if (i === this.settleModeCurrentIndex) {
          item.settleMode = value
          item.isStage = value === 'stage' ? 1 : 0
          item.settleValue = value === 'stage' ? 100 : ''
          item.personalCommissionRatio = ''
          item.currentDepartmentCommissionRatio = ''
          item.superiorDepartmentCommissionRatio = ''
          item.enterpriseCommissionRatio = ''
          item.stageConfigList = []
        }
        return item
      })
      this.settleModePickerVisible = false
    },
    // 获取阶梯模式配置
    async getModeConfig() {
      const { status, data } = await this.$http('broker/confirmConfigInfo', { id: 3 })
      if (status) {
        this.hasModeNode = data?.content ? JSON.parse(data.content) : []
      }
    },
    getSettleTypeUnitName(row) {
      const SettleTypeUnitName = {
        one_price: '元',
        contract_price_ratio: '%',
        contract_order_price_ratio: '%',
        production_order_amount_ratio: '%'
      }
      if (!row || !row.settleType) {
        return ''
      }
      if ('settleMode' in row) {
        if (row.settleMode === 'stage') {
          return '%'
        } else {
          return row.settleType && Object.keys(SettleTypeUnitName).includes(row.settleType) ? SettleTypeUnitName[row.settleType] : ''
        }
      }
    }
  },
  onLoad(query) {
    setPageTitle(query?.title || '佣金规则详情')
    this.currentTemplateType = query?.currentTemplateType || ''
    this.templateInfo.id = query?.templateId || ''
    this.templateType = query?.type || 'detail'
    if (query?.channelMode) {
      this.templateInfo.channelMode = parseInt(query.channelMode) || 1
      this.templateInfo.channelModeName = channelModeMap[query?.channelMode] || ''
    }
    this.getCommissionTempInfo()
    this.getModeConfig()
  },
  onUnload() {
    uni.$off('stageConfigConfirm')
  }
}
</script>
<style lang="scss" scoped>
.cooperate-rule {
  padding: 19rpx 24rpx 0 24rpx;
  .rule {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 24rpx;
    .rule-head {
      font-weight: 500;
      font-size: 36rpx;
      color: #333333;
      padding-top: 16rpx;
      padding-bottom: 18rpx;
    }
    .rule-content {
      font-weight: 400;
      font-size: 24rpx;
      color: #474b4e;
    }
  }
}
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
          border-bottom: 1rpx solid #e4e7ed;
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

.btn-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
  .btn {
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    background: #4378ff;
    color: #fff;
    text-align: center;
    flex: 1;

    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 32rpx;
    &.disabled {
      opacity: 0.5;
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

::v-deep {
  .u-form-item__body {
    padding: 4rpx 0 !important;
  }
}
.error-text {
  padding-left: 240rpx;
  color: red;
  font-size: 24rpx;
  font-weight: 400;
}
</style>
