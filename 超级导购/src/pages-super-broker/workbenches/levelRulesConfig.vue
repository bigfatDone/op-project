<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-08-25 14:09:17
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-09-12 15:09:58
 * @FilePath: \sale-tool-frontend\src\pages-super-broker\workbenches\levelRulesConfig.vue
-->
<template>
  <view class="stage-config-page op-flex-y">
    <view class="config-content op-flex-1">
      <scroll-view class="op-height-100" scroll-y :scroll-into-view="scrollIntoViewId">
        <view v-for="(item, index) in configList" :key="index" class="stage-item op-flex-1" :id="`stage-${index}`">
          <view class="stage-title op-flex-y-center">
            <view class="op-flex-1 op-flex-y-center">
              {{ index + 1 }}、{{ levelNameMap[item.level] }}等级
              <LevelFlag class="op-m-l-20" :level="item.level"></LevelFlag>
            </view>
            <u-icon v-if="index === configList.length - 1 && index !== 0" name="trash" size="22" @click="removeItem(index)" />
          </view>
          <view v-for="(dItem, dIndex) in item.detailList" :key="dIndex" class="stage-range op-flex-y-center">
            <view class="input-box">
              <u-input v-model.number="dItem.minValue" :disabled="true" type="number" />
            </view>
            <text class="op-flex-1 op-text-center">
              {{ typeUnitMap[dItem.ruleType] }} ≤ {{ typeNameMap[dItem.ruleType] }} {{ index !== configList.length - 1 ? ' &lt;' : '' }}
            </text>
            <view class="input-box">
              <u-input
                v-if="index !== configList.length - 1"
                v-model.number="dItem.maxValue"
                type="number"
                @input="onMaxInput(index, dItem.ruleType)"
              />
            </view>
          </view>
        </view>
        <u-button
          v-if="configList.length < maxLength"
          type="info"
          :plain="true"
          :hairline="true"
          icon="plus"
          text="添加等级"
          :customStyle="{ background: '#f6faff', 'border-color': '#cddff2', color: '#4378ff' }"
          iconColor="#4378ff"
          @click="addItem"
        ></u-button>
      </scroll-view>
    </view>

    <view class="tips-text">等级规则保存后，次日凌晨0点更新（凌晨0-6点禁止修改规则）</view>
    <u-button type="primary" @click="onConfirm">确定</u-button>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { Confirm } from '@/utils/dialog'
import LevelFlag from '../components/cooperate/components/LevelFlag.vue'
import { isInteger } from '@/utils/validate'

const maxLength = 5
export default {
  name: 'StageConfig',
  components: {
    LevelFlag
  },
  data() {
    return {
      brokerDictMap: null,
      levelNameMap: {},
      typeNameMap: {},
      typeUnitMap: {
        totalReportCustomerCount: '单',
        settledTotalAmount: '元'
      },
      maxLength,
      configIndex: 0,
      configList: [],
      scrollIntoViewId: '' // 新增：用于滚动到底部
    }
  },
  async onLoad() {
    this.getDict()
    this.getConfigData()
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async getDict() {
      this.brokerDictMap = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_BROKER_level_identity', 'ROOT_MTDS_BROKER_level_rule_type']
      })
      if (!this.brokerDictMap) {
        return
      }
      this.brokerDictMap['ROOT_MTDS_BROKER_level_identity'].forEach((item) => {
        this.levelNameMap[item.value] = item.label
      })
      this.brokerDictMap['ROOT_MTDS_BROKER_level_rule_type'].forEach((item) => {
        this.typeNameMap[item.value] = item.label
      })
    },
    async getConfigData() {
      const { status, data, message } = await this.$http('broker/levelSelectByOrg', {})
      if (!status) {
        return this.$Toast(message)
      }
      this.configList = data
    },
    addItem() {
      if (this.configList.length >= this.maxLength) {
        return
      }
      const last = this.configList[this.configList.length - 1]
      const addLevel = this.brokerDictMap['ROOT_MTDS_BROKER_level_identity'][this.configList.length]
      const addItem = {
        orgId: last.orgId,
        level: parseInt(addLevel.value),
        detailList: last.detailList.map((item) => ({
          ruleId: addLevel.value,
          level: parseInt(addLevel.value),
          ruleType: item.ruleType,
          minValue: item.maxValue,
          maxValue: null
        }))
      }
      this.configList.push(addItem)

      // 滚动到底部
      this.scrollIntoViewId = `stage-${this.configList.length - 1}`
    },
    removeItem(index) {
      Confirm({
        title: '提示',
        content: '确定删除该等级吗？',
        confirm: () => {
          this.configList.splice(index, 1)
          // 删除最后一项的上限值
          this.configList[this.configList.length - 1].detailList.forEach((dItem) => {
            dItem.maxValue = null
          })
        }
      })
    },
    onMaxInput(index, type) {
      // 自动衔接下一个min
      if (this.configList[index + 1]) {
        const currentItem = this.configList[index].detailList.find((dItem) => dItem.ruleType === type)
        const nexItem = this.configList[index + 1].detailList.find((dItem) => dItem.ruleType === type)
        if (!currentItem) {
          return
        }
        nexItem.minValue = currentItem.maxValue
      }
    },
    async onConfirm() {
      // 校验
      if (!this.validateConfig()) {
        return
      }
      const { status, message } = await this.$http('broker/levelRuleSave', this.configList)
      if (!status) {
        return this.$Toast(message)
      }
      this.$Toast('保存成功！')
      uni.navigateBack()
    },
    validateConfig() {
      // 将输入数据转换为数字类型
      this.configList.forEach((item) => {
        item.detailList.forEach((dItem) => {
          dItem.minValue = dItem.minValue ? parseInt(dItem.minValue) : dItem.minValue === null ? null : 0
          dItem.maxValue = dItem.maxValue ? parseInt(dItem.maxValue) : dItem.maxValue === null ? null : 0
        })
      })
      // 添加新的判断逻辑：至少约束一个类型且同一个类型必须全部输入或全部不输入
      const hasOrderConstraint = this.configList.some((item) => {
        const orderItem = item.detailList.find((dItem) => dItem.ruleType === 'totalReportCustomerCount')
        return orderItem && !!orderItem.maxValue
      })
      const hasPriceConstraint = this.configList.some((item) => {
        const priceItem = item.detailList.find((dItem) => dItem.ruleType === 'settledTotalAmount')
        return priceItem && !!priceItem.maxValue
      })

      // 至少约束一个类型，可删剩一个等级，一个等级不校验
      if (!hasOrderConstraint && !hasPriceConstraint && this.configList.length > 1) {
        this.$Toast('请输入正确的等级规则')
        return false
      }

      // 同一个类型必须全部输入或全部不输入
      const allOrderFilled = this.configList.slice(0, -1).every((item) => {
        const orderItem = item.detailList.find((dItem) => dItem.ruleType === 'totalReportCustomerCount')
        return orderItem && !!orderItem.maxValue
      })
      const allOrderEmpty = this.configList.slice(0, -1).every((item) => {
        const orderItem = item.detailList.find((dItem) => dItem.ruleType === 'totalReportCustomerCount')
        return !orderItem || !orderItem.maxValue
      })

      const allPriceFilled = this.configList.slice(0, -1).every((item) => {
        const priceItem = item.detailList.find((dItem) => dItem.ruleType === 'settledTotalAmount')
        return priceItem && !!priceItem.maxValue
      })
      const allPriceEmpty = this.configList.slice(0, -1).every((item) => {
        const priceItem = item.detailList.find((dItem) => dItem.ruleType === 'settledTotalAmount')
        return !priceItem || !priceItem.maxValue
      })

      if (!(allOrderFilled || allOrderEmpty) || !(allPriceFilled || allPriceEmpty)) {
        this.$Toast('请输入正确的等级规则')
        return false
      }

      for (let i = 0; i < this.configList.length; i++) {
        const item = this.configList[i]

        // 获取当前项的detailList中的数据
        const orderDetail = item.detailList.find((dItem) => dItem.ruleType === 'totalReportCustomerCount')
        const priceDetail = item.detailList.find((dItem) => dItem.ruleType === 'settledTotalAmount')

        // 只校验有填写值的字段
        // 校验订单数范围：max大于min
        if (orderDetail && orderDetail.maxValue && i !== this.configList.length - 1 && orderDetail.minValue >= orderDetail.maxValue) {
          this.$Toast(`${this.levelNameMap[item.level]}等级的总单量最大值需大于最小值`)
          return false
        }

        // 校验总佣金金额范围：max大于min
        if (priceDetail && priceDetail.maxValue && i !== this.configList.length - 1 && priceDetail.minValue >= priceDetail.maxValue) {
          this.$Toast(`${this.levelNameMap[item.level]}等级的总佣金金额最大值需大于最小值`)
          return false
        }

        // 校验数值格式
        if (orderDetail && orderDetail.maxValue && !isInteger(orderDetail.maxValue)) {
          this.$Toast('请输入正整数')
          return false
        }
        if (priceDetail && priceDetail.maxValue && !isInteger(priceDetail.maxValue)) {
          this.$Toast('请输入正整数')
          return false
        }
      }
      return true
    }
  }
}
</script>

<style lang="scss" scoped>
.stage-config-page {
  padding: 32rpx;
  height: 100vh;
  box-sizing: border-box;
  .config-content {
    padding-bottom: 24rpx;
    box-sizing: border-box;
    overflow: hidden;
  }
  .stage-item {
    background: #fff;
    border-radius: 16rpx;
    margin-bottom: 24rpx;
    padding: 24rpx;
    .stage-title {
      font-size: 30rpx;
      font-weight: 600;
      margin-bottom: 24rpx;
    }
    .stage-range {
      margin-bottom: 12rpx;
      font-size: 28rpx;
      .input-box {
        width: 194rpx;
      }
    }
  }
  .tips-text {
    margin-bottom: 20rpx;
    text-align: center;
    font-size: 24rpx;
    color: #333;
  }
}
</style>
