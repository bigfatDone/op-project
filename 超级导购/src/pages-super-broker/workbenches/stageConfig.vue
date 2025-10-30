<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-05-22 10:21:00
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-09-18 10:08:46
 * @FilePath: \sale-tool-frontend\src\pages-super-broker\workbenches\stageConfig.vue
-->
<template>
  <view class="stage-config-page op-flex-y">
    <view class="config-content op-flex-1">
      <scroll-view class="op-height-100" scroll-y :scroll-into-view="scrollIntoViewId">
        <view v-for="(item, idx) in stageConfigList" :key="idx" class="stage-item op-flex-1" :id="`stage-${idx}`">
          <view class="stage-title op-flex-y-center">
            <view class="op-flex-1">阶梯{{ idx + 1 }}</view>
            <u-icon v-if="idx !== 0" name="trash" size="22" @click="removeStage(idx)" />
          </view>
          <view class="stage-range op-flex-y-center">
            <view v-if="type === 'broker_level'" class="level-box stage-width">
              <sl-drop-down-select
                title="请选择"
                :list="levelList"
                :disabled="true"
                headBgColor="#f9f9f9"
                :headIndex="10"
                headPadding="14rpx 0"
                v-model="item.min"
              ></sl-drop-down-select>
            </view>
            <view v-else class="stage-width">
              <u-input v-model.number="item.min" :disabled="true" type="digit" />
            </view>
            <view class="op-p-x-10">
              {{ type === 'broker_level' ? ' ≤ ' : '< ' }}
              <text>{{ settleNodeName }}</text>
              {{ type === 'broker_level' || type === 'total_order_count' ? '' : '(元)' }}
              <text v-if="idx !== stageConfigList.length - 1">
                {{ type === 'broker_level' ? ' < ' : ' ≤ ' }}
              </text>
            </view>
            <view v-if="idx !== stageConfigList.length - 1" class="stage-width">
              <view v-if="type === 'broker_level'" class="level-box">
                <sl-drop-down-select
                  title="请选择"
                  :list="levelList.filter((lev) => (!!item.min ? lev.value > Number(item.min) : lev.value > 0))"
                  :disabled="loading === 'loading'"
                  :headIndex="10"
                  headPadding="14rpx 0"
                  @confirm="onMaxInput(idx)"
                  v-model="item.max"
                ></sl-drop-down-select>
              </view>
              <u-input v-else v-model.number="item.max" type="digit" @input="onMaxInput(idx)" />
            </view>
          </view>
          <view class="stage-value op-flex op-flex-y-center">
            <view class="op-p-y-10">{{ type === 'one_price' ? '一口价' : '比例' }}</view>
            <view class="stage-width op-m-l-base op-flex-y-center">
              <u-input
                v-model.number="item.value"
                type="digit"
                :placeholder="type === 'one_price' ? '请输入金额' : '请输入比例'"
                @input="onProportionInput"
              />
              <text>{{ unit }}</text>
            </view>
            <view v-if="type === 'total_order_count'">（合同额）</view>
          </view>
        </view>
        <u-button
          type="info"
          :plain="true"
          :hairline="true"
          icon="plus"
          text="添加阶梯"
          :customStyle="{ background: '#f6faff', 'border-color': '#cddff2', color: '#4378ff' }"
          iconColor="#4378ff"
          @click="addStage"
        ></u-button>
      </scroll-view>
    </view>

    <u-button type="primary" @click="onConfirm">确定</u-button>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { Confirm } from '@/utils/dialog'
import { stageNodeNameMap } from '@/pages-super-broker/static'

export default {
  name: 'StageConfig',
  data() {
    return {
      levelList: [],
      configIndex: 0,
      stageConfigList: [
        { stageName: '阶梯1', stage: 1, min: 0, max: '', value: '' },
        { stageName: '阶梯2', stage: 2, min: 0, max: '', value: '' }
      ],
      type: 'one_price', // one_price, contract_price_ratio, production_order_amount_ratio
      scrollIntoViewId: '' // 新增：用于滚动到底部
    }
  },
  computed: {
    unit() {
      return this.type === 'one_price' ? '元' : '%'
    },
    settleNodeName() {
      return stageNodeNameMap[this.type]
    }
  },
  async onLoad(options) {
    await this.getDictData()
    // options.type: 结算类型
    this.configIndex = options.index
    if (options.type) {
      this.type = options.type
    }
    if (this.type === 'broker_level') {
      this.stageConfigList.forEach((item) => {
        item.min = 1
      })
    }
    const stageConfigList = this.$storage.getItem('stageConfigList')
    this.stageConfigList = stageConfigList && stageConfigList.length ? stageConfigList : this.stageConfigList
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async getDictData() {
      const dictMap = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_BROKER_level_identity', 'ROOT_MTDS_BROKER_level_rule_type']
      })
      this.levelList = (dictMap['ROOT_MTDS_BROKER_level_identity'] || []).map((item) => ({ value: Number(item.value), label: item.label }))
    },
    addStage() {
      const last = this.stageConfigList[this.stageConfigList.length - 1]
      this.stageConfigList.push({
        stageName: `阶梯${this.stageConfigList.length + 1}`,
        stage: this.stageConfigList.length + 1,
        min: last.max,
        max: '',
        value: ''
      })
      // 滚动到底部
      this.scrollIntoViewId = `stage-${this.stageConfigList.length - 1}`
    },
    removeStage(idx) {
      Confirm({
        title: '提示',
        content: '确定删除该阶梯吗？',
        confirm: () => {
          this.stageConfigList.splice(idx, 1)
          // 衔接区间
          if (idx > 0 && this.stageConfigList[idx]) {
            this.stageConfigList[idx].min = this.stageConfigList[idx - 1].max
          }
          this.stageConfigList[this.stageConfigList.length - 1].max = ''
        }
      })
    },
    onMaxInput(idx) {
      const value = this.stageConfigList[idx].max
      // 【按总单数】【按总合同额】只能为正整数
      if (
        ['total_order_count', 'total_contract_price'].includes(this.type) &&
        value !== '' &&
        (!/^\d+$/.test(value) || Number(value) <= 0)
      ) {
        this.$Toast('请输入正整数')
        this.stageConfigList[idx].max = ''
        return
      }

      // 自动衔接下一个min
      if (this.stageConfigList[idx + 1]) {
        this.stageConfigList[idx + 1].min = this.stageConfigList[idx].max
      }
    },
    overstepValue() {
      const toCent = (v) => Math.round(Number(v || 0) * 100)
      // 计算企业佣金比例
      const hasOverstep = this.stageConfigList.some((item) => toCent(item.value) > 10000)
      if (hasOverstep && this.type !== 'one_price') {
        this.$Toast('佣金比例不能超过100%')
      }
      return hasOverstep && this.type !== 'one_price'
    },
    onProportionInput(value) {
      if (this.type !== 'one_price') {
        if (value > 100) {
          return this.$Toast('佣金比例不能超过100%')
        }
      }
    },
    onConfirm() {
      // 校验
      if (!this.validateStageConfig()) {
        return
      }
      // 非一口价时候，佣金比例总和不能超过100%
      if (this.overstepValue()) {
        return
      }
      // 返回上一页并传值
      uni.$emit('stageConfigConfirm', {
        index: this.configIndex,
        stageConfigList: this.stageConfigList
      })
      uni.navigateBack()
    },
    validateStageConfig() {
      // 校验
      for (let i = 0; i < this.stageConfigList.length; i++) {
        const item = this.stageConfigList[i]
        // 最大值除了最后一级，其他层级必填；分配值必填；根据中介等级配置，最小最大值都必填
        if ((!item.max && i !== this.stageConfigList.length - 1) || !item.value || (this.type === 'broker_level' && !item.min)) {
          this.$Toast('请完善所有阶梯信息')
          return false
        }
        if (Number(item.value) <= 0) {
          this.$Toast('金额/比例需大于0')
          return false
        }
        // 校验max大于min
        if (i !== this.stageConfigList.length - 1 && Number(item.max) <= Number(item.min)) {
          this.$Toast(`${item.stageName}的最大值需大于最小值`)
          return false
        }
        const reg = /^\d+(\.\d{0,2})?$/
        if (!reg.test(item.min) || (!reg.test(item.max) && i !== this.stageConfigList.length - 1) || !reg.test(item.value)) {
          this.$Toast('请输入最多两位小数的数字')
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
    .stage-range,
    .stage-value {
      margin-bottom: 12rpx;
      font-size: 28rpx;
    }
    .stage-value text {
      margin-left: 8rpx;
    }
    .stage-width {
      width: 190rpx;
    }
    .level-box {
      border: 1rpx solid #e4e7ed;
      border-radius: 4rpx;
    }
  }
}
</style>
