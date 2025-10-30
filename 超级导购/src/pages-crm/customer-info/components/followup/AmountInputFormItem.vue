<script>
export default {
  name: 'AmountInputFormItem',
  props: {
    value: {
      type: [Number, String],
      default: 0
    },
    disabled: {
      type: Boolean,
      default: false
    },
    isRow: {
      type: Boolean,
      default: false
    },
    label: {
      type: String,
      default: '退定金额'
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(value) {
        this.$emit('input', value)
      }
    }
  }
}
</script>

<template>
  <view class="form-item" :class="{ 'form-item__flex': isRow && !disabled }">
    <text class="form-label">{{ label }}</text>
    <text class="form-value" v-if="disabled">{{ modelValue || '' }}</text>
    <u--input :placeholder="`请输入${label}`" v-model="modelValue" border="bottom" :disabled="disabled" v-else></u--input>
  </view>
</template>

<style scoped lang="scss">
.form-item {
  margin-bottom: 14rpx;
  border-bottom: solid 1px #f0f0f0;
  padding-bottom: 24rpx;
}
.form-item__flex {
  flex-direction: row;
  display: flex;
  color: #999;
  align-items: center;
  gap: 10rpx;
}
.form-label {
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 12rpx;
  display: block;
  font-weight: 500;
  height: 48rpx;
  line-height: 48rpx;
}
.form-value {
  font-size: 28rpx;
  color: #333333;
  height: 48rpx;
}
</style>
