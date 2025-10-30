<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-05-27 18:33:40
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-05-28 11:04:17
 * @FilePath: \sale-tool-frontend\src\pages-super-broker\components\StageInfo.vue
-->
<template>
  <view v-if="stageConfigList && stageConfigList.length" class="stage-info" :class="{ 'stage-info-small': isSmall }">
    <view v-for="(stageConfig, lIdx) in stageConfigList" :key="lIdx" class="stage-row op-flex op-flex-between">
      <view class="stage-row__name">{{ stageConfig.stageName }}</view>
      <view class="op-flex-1">
        {{ handleValue(stageConfig.min) }} {{ settleType === 'broker_level' ? ' ≤ ' : ' < ' }}
        {{ settleNodeName }}
        {{ stageConfig.max ? `${settleType === 'broker_level' ? ' < ' : ' ≤ '}${handleValue(stageConfig.max)}` : '' }}
      </view>
      <view class="op-m-l-10">{{ stageConfig.value }} %</view>
    </view>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { stageNodeNameMap } from '@/pages-super-broker/static'

export default {
  name: 'StageInfo',
  props: {
    stageConfigList: {
      type: Array,
      default: () => []
    },
    settleType: {
      type: String,
      default: ''
    },
    isSmall: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      levelList: []
    }
  },
  computed: {
    settleNodeName() {
      return stageNodeNameMap[this.settleType]
    }
  },
  watch: {
    stageConfigList: {
      handler(newVal) {
        console.log('newVal', newVal)
      },
      deep: true
    }
  },
  async created() {
    const dictMap = await this.selectDictMapByCon({
      dictTypeList: ['ROOT_MTDS_BROKER_level_identity']
    })
    this.levelList = (dictMap['ROOT_MTDS_BROKER_level_identity'] || []).map((item) => ({ value: Number(item.value), label: item.label }))
    console.log('levelList', this.levelList)
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    handleValue(val) {
      if (this.settleType === 'broker_level') {
        return this.levelList.find((item) => Number(item.value) === Number(val))?.label || ''
      }
      return val
    }
  }
}
</script>

<style lang="scss" scoped>
.stage-info {
  padding: 0 20rpx;
  .stage-row {
    padding: 10rpx 0;
    font-size: 28rpx;
    color: #666;
    &__name {
      width: 140rpx;
    }
  }
  &.stage-info-small {
    padding: 0;
    .stage-row {
      &__name {
        width: 100rpx;
      }
    }
  }
}
</style>
