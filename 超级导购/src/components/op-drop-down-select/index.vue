<template>
  <view class="op-drop-down-select" v-if="list && list.length">
    <view @click="toggle">
      <slot name="header">
        <view class="head op-flex-xy-center" :style="{ backgroundColor: headBgColor, padding: headPadding, 'z-index': headIndex }">
          <view class="title" :class="{ active: active }" :style="{ 'font-size': `${titleSize}rpx` }">{{ selectedLabel }}</view>
          <view class="icon" :class="{ active: active }">
            <u-icon name="arrow-down" :color="active ? activeColor : defaultColor" :size="iconSize"></u-icon>
          </view>
        </view>
      </slot>
    </view>

    <view id="dropDownSelectRect"></view>
    <view class="transition" :style="{ height: transitionHeight, top: dropDownSelectRectTop + 'px' }">
      <view id="dropDownSelectContent" class="content" :class="{ active: active }" :style="{ backgroundColor: bgColor }">
        <u-line color="#EAEAEA" />
        <view class="drop-down">
          <view class="options">
            <view class="options-item" @click="selectItemAll()" v-if="multiple" :class="{ active: isSelectAll }">
              <view class="options-item-label op-flex-y-center">
                <view class="op-m-r-10">全部</view>
                <u-icon name="checkbox-mark" color="#4578ff" v-if="isSelectAll" size="18"></u-icon>
              </view>
              <u-line color="#EAEAEA" />
            </view>
            <view
              class="options-item"
              v-for="(item, index) in list"
              :key="index"
              @click="selectItem(item)"
              :class="{ active: isSelect(item) }"
            >
              <view class="options-item-label op-flex-y-center">
                <view class="op-m-r-10" v-if="item.icon">
                  <sl-icon :name="item.icon" :color="isSelect(item) ? '#4578ff' : '#333333'" size="16"></sl-icon>
                </view>
                <view class="op-m-r-10">{{ item.label }}</view>
                <u-icon name="checkbox-mark" color="#4578ff" v-if="isSelect(item)" size="16"></u-icon>
              </view>
              <view v-if="index !== list.length - 1">
                <u-line color="#EAEAEA" />
              </view>
            </view>
          </view>
        </view>
        <u-line color="#EAEAEA" v-if="multiple" />
        <view v-if="multiple" class="op-flex-xy-center op-p-lg footer-content">
          <view class="button reset-button" @click="reset">重置</view>
          <view class="button confirm-button" @click="confirm(value)">确认</view>
        </view>
      </view>
    </view>

    <view
      class="mask"
      v-if="maskHeight && active"
      :style="{ height: maskHeight, top: dropDownSelectRectTop + 'px' }"
      @click="maskClick"
    ></view>
  </view>
</template>

<script>
import { isArray, deepClone } from '@/utils/tools'
import { EventBus } from '@/utils/eventBus'
export default {
  props: {
    // 默认值
    value: {
      type: [Number, String, Array, Boolean],
      default: null
    },
    disabled: {
      type: Boolean,
      default: false
    },
    // 是否多选
    multiple: {
      type: Boolean,
      default: false
    },
    // 默认提示文字
    title: {
      type: String,
      default: '请选择'
    },
    // 文字大小
    titleSize: {
      type: String,
      default: '22'
    },
    // icon大小
    iconSize: {
      type: String,
      default: '10'
    },
    // 默认提示文字
    list: {
      type: Array,
      default: () => []
    },
    // 默认颜色
    defaultColor: {
      type: String,
      default: '#333333'
    },
    // 激活颜色
    activeColor: {
      type: String,
      default: '#4578ff'
    },
    headPadding: {
      type: String,
      default: '20rpx 0'
    },
    headBgColor: {
      type: String,
      default: '#fff'
    },
    bgColor: {
      type: String,
      default: '#fff'
    },
    // 面板展示高度 默认auto
    height: {
      type: [String, Number],
      default: 'auto'
    },
    // 头部层级
    headIndex: {
      type: [String, Number],
      default: 9999
    },
    // 是否展示已选值 多选不生效 默认为true
    showSelectedLabel: {
      type: Boolean,
      default: true
    },
    //是否必要参数，是就不可以清空，不是就可以
    isEssential: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // 激活状态
      active: false,
      transitionCustomStyle: {
        position: 'absolute',
        top: '56rpx',
        left: 0,
        right: 0
      },
      dropDownSelectRectTop: 0,
      // 实际内容高度
      contentHeight: 0
    }
  },
  computed: {
    // 当前面板展示高度 props height为auto时取内容的实际高度否则取传入的高度
    transitionHeight() {
      let height = this.height ? this.height : '150'
      if (this.height === 'auto' && this.contentHeight) {
        height = this.contentHeight
      }
      if (!this.active) {
        height = 0
      }
      return height + 'px'
    },
    // 已选值label
    selectedLabel() {
      if (!this.showSelectedLabel || this.multiple || !this.value) {
        return this.title
      }
      const selectedLabel = (this.list || []).reduce((prev, next) => {
        if (next.value === this.value) {
          prev = next.label
        }
        return prev
      }, '')
      return selectedLabel
    },
    // 判断是否选中全部
    isSelectAll() {
      let isSelectAll = false
      if (this.multiple && isArray(this.value)) {
        isSelectAll = this.value.length === this.list.length
      } else {
        isSelectAll = false
      }
      return isSelectAll
    },
    // 遮罩层高度
    maskHeight() {
      return `calc(100vh - ${this.dropDownSelectRectTop}px)`
    }
  },
  async mounted() {
    this.initHeight()
    // 关闭组件激活状态
    EventBus.$on('DROP_DOWN_SELECT_TOGGLE', () => {
      this.active = false
      this.$emit('handleToggle', this.active)
    })
  },
  methods: {
    initHeight() {
      this.$nextTick(async () => {
        // 获取内容实际高度
        const contentEle = await this.$u.getRect('#dropDownSelectContent')
        const dropDownSelectRectEle = await this.$u.getRect('#dropDownSelectRect')
        let contentHeight = 0
        if (contentEle?.height) {
          contentHeight = contentEle?.height + 30
          if (contentHeight > 350) {
            contentHeight = 350
          }
        }
        this.contentHeight = contentHeight
        this.dropDownSelectRectTop = dropDownSelectRectEle?.top
      })
    },
    // 切换面板激活状态
    async toggle() {
      if (this.disabled) {
        return
      }
      if (!this.active) {
        // 先关闭所有组件的激活状态
        EventBus.$emit('DROP_DOWN_SELECT_TOGGLE')
      }
      // 再激活当前组件
      this.active = !this.active
      this.initHeight()
      this.$emit('handleToggle', this.active)
    },
    // 选择全部数据
    selectItemAll() {
      const modelValue = (this.list || []).reduce((prev, next) => {
        prev.push(next.value)
        return prev
      }, [])
      this.$emit('input', modelValue)
    },
    // 判断是否选中
    isSelect(item) {
      if (this.multiple && isArray(this.value)) {
        return this.value.includes(item.value)
      } else {
        return this.value === item.value
      }
    },
    // 选择数据
    selectItem(item) {
      let modelValue = deepClone(this.value)
      if (this.multiple) {
        if (!isArray(modelValue)) {
          console.error('多选模式下value需要传入数组')
          return
        }
        const valueIndex = modelValue.indexOf(item.value)
        if (valueIndex > -1) {
          modelValue.splice(valueIndex, 1)
        } else {
          modelValue.push(item.value)
        }
        this.$emit('input', modelValue)
      } else {
        // modelValue = item.value
        if (item.value === modelValue) {
          if (!this.isEssential) {
            modelValue = ''
          }
        } else {
          modelValue = item.value
        }
        this.$emit('input', modelValue)
        this.confirm(modelValue)
      }
    },
    // 点击遮罩层
    maskClick() {
      this.confirm(this.value)
    },
    // 点击确认按钮
    confirm(modelValue) {
      this.active = false
      this.$emit('confirm', modelValue)
      this.$emit('handleToggle', this.active)
    },
    // 点击重置按钮
    reset() {
      this.$emit('input', [])
    }
  }
}
</script>

<style lang="scss" scoped>
.op-drop-down-select {
  position: relative;
  .head {
    position: relative;
    border-radius: 4rpx;
    padding: 20rpx 0;
    z-index: 10;
    background-color: #fff;
    z-index: 9999;
  }
  .title {
    font-weight: 400;
    color: #333333;
    &.active {
      color: #4578ff;
      font-weight: 500;
    }
  }
  .icon {
    margin-left: 6rpx;
    transition: 0.3s all;
    &.active {
      transform: rotate(180deg);
    }
  }
  .drop-down {
    padding: 0 12rpx;
  }
  .transition {
    position: fixed;
    left: 0;
    right: 0;
    height: 0;
    overflow-y: scroll;
    transition: 0.2s all;
    z-index: 8999;
  }
  .options {
    padding: 0 24rpx;
    &-item {
      &.active {
        .options-item-label {
          color: #4578ff;
        }
      }
      &-label {
        color: #333;
        font-size: 24rpx;
        font-weight: 400;
        padding: 20rpx 0;
      }
    }
  }
  .mask {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 8899;
    background-color: rgba(0, 0, 0, 0.5);
  }

  .footer-content {
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    .button {
      height: 80rpx;
      line-height: 80rpx;
      text-align: center;
      font-size: 30rpx;
      font-weight: 400;
      flex: 1;
    }
    .reset-button {
      border-top-left-radius: 40rpx;
      border-bottom-left-radius: 40rpx;
      color: #3278ff;
      background: #fff;
      border: 1rpx solid #4378ff;
    }
    .confirm-button {
      border-top-right-radius: 40rpx;
      border-bottom-right-radius: 40rpx;
      background: #3278ff;
      color: #fff;
      border: 1rpx solid #3278ff;
    }
  }
}
</style>
