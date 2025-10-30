<script>
import selectLabelGroupList from '../selectLabelGroupList'

export default {
  name: 'LabelPanel',
  props: {
    value: {
      type: [Object, Array],
      default: null
    }
  },
  data() {
    return {
      labelList: [],
      activeIndexs: [],
      selected: {},
      selectedCodeList: []
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      }
    }
  },
  async mounted() {
    this.labelList = await selectLabelGroupList.call(this, 'ZJSCBDJSBQZ')
    // 设置默认选中全部
    const _value = []
    this.labelList.forEach((item, index) => {
      item.children = [{ labelName: '全部', labelCode: `${index}_ALL` }].concat(item.children)
      this.selectedCodeList.push(`${item.typeCode}_${index}_ALL`) // 选中全部
      _value.push({ labelType: item.typeCode, labelCodeList: [] }) // 设置默认值
      this.selected[item.typeCode] = [{ labelName: '全部', labelCode: `${index}_ALL` }] // 设置默认选中
    })
    this.modelValue = _value
  },
  methods: {
    handleClickTabs(value, typeCode) {
      // 初始化当前分类的选中数组
      if (!this.selected[typeCode]) {
        this.selected[typeCode] = []
      }
      const currentSelection = this.selected[typeCode]
      const isAllSelected = value.labelCode.indexOf('_ALL') !== -1
      // 处理全选逻辑
      if (isAllSelected) {
        this.selected[typeCode] = [value]
      } else {
        // 移除可能存在的全选项
        const filtered = currentSelection.filter((item) => item.labelCode.indexOf('_ALL') === -1)

        // 切换选中状态
        const hasExisting = filtered.some((item) => item.labelCode === value.labelCode)
        this.selected[typeCode] = hasExisting ? filtered.filter((item) => item.labelCode !== value.labelCode) : [...filtered, value]

        // 如果选项为空，回选全部选项
        if (this.selected && this.selected[typeCode].length === 0) {
          const _currentLabelGroup = this.labelList.find((item) => item.typeCode === typeCode)
          this.selected[typeCode] =
            _currentLabelGroup && _currentLabelGroup.children && _currentLabelGroup.children.length ? [_currentLabelGroup.children[0]] : []
        }
      }

      // 生成带前缀的选中代码列表
      const selectedCodeList = Object.entries(this.selected).flatMap(([key, items]) => items.map((item) => `${key}_${item.labelCode}`))

      // 生成简化版选中数据（处理全选的特殊情况）
      const simplifiedSelection = Object.entries(this.selected).reduce((acc, [key, items]) => {
        acc[key] = items.length === 1 && items[0].labelCode.indexOf('_ALL') !== -1 ? [] : items.map((x) => x.labelCode)
        return acc
      }, {})

      // 触发变更事件
      this.selectedCodeList = Array.from(new Set(selectedCodeList)) // 确保唯一性
      this.modelValue = Object.entries(simplifiedSelection).flatMap(([labelType, labelCodeList]) => ({
        labelType,
        labelCodeList
      }))
      this.$emit('change', { ...this.selected }, simplifiedSelection)
    }
  }
}
</script>

<template>
  <view class="label-container">
    <view class="label-panel" v-for="(label, index) in labelList" :key="index">
      <view class="label-title" style="display: inline-block">{{ label.typeName }}:</view>
      <scroll-view class="label-panel-scroll" scroll-x>
        <view
          v-for="subLabel in label.children"
          :key="subLabel.labelCode"
          class="label-item"
          :class="{ 'label-item__active': selectedCodeList.includes(`${label.typeCode}_${subLabel.labelCode}`) }"
          @click="handleClickTabs(subLabel, label.typeCode, label.children)"
        >
          {{ subLabel.labelName }}
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.label-container {
  padding: 12rpx 0;
  .label-panel {
    display: flex;
    align-items: center;
    margin-bottom: 12rpx;

    &-scroll {
      width: calc(100% - 120rpx);
      padding: 0 12rpx;
      box-sizing: border-box;
      white-space: nowrap;
      display: inline-block;
    }
  }
  .label-panel-title {
    padding: 0 12rpx;
    width: 125rpx;
    text-align: right;
    font-size: 24rpx;
    color: #333333;
  }

  .label-title {
    width: 120rpx;
    text-align: right;
    display: inline-block;
    font-size: 24rpx;
    height: 48rpx;
    line-height: 48rpx;
  }
  .label-item {
    margin-right: 12rpx;
    display: inline-block;
    padding: 0 16rpx;
    font-size: 24rpx;
    color: #333333;
    height: 48rpx;
    line-height: 48rpx;
    &__active {
      background-color: #4378ff;
      border-radius: 24rpx;
      color: #ffffff;
    }
  }
}
</style>
