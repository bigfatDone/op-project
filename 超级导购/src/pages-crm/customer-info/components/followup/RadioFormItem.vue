<script>
export default {
  name: 'RadioFormItem',
  props: {
    value: {
      type: Number,
      required: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    label: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      layoutOptions: [
        { label: '是', value: 1 },
        { label: '否', value: 0 }
      ]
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
  }
}
</script>

<template>
  <view class="form-item">
    <text class="form-label">{{ label }}</text>
    <text class="form-value" v-if="disabled">{{ modelValue ? '是' : '否' }}</text>
    <u-radio-group v-model="modelValue" v-else>
      <view class="u-radio-row u-radio-row__max">
        <u-radio v-for="(item, index) in layoutOptions" :key="index" :label="item.label" :name="item.value"></u-radio>
      </view>
    </u-radio-group>
  </view>
</template>

<style scoped lang="scss">
.form-item {
  margin-bottom: 14rpx;
  border-bottom: solid 1px #f0f0f0;
  padding-bottom: 24rpx;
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
}
.u-radio-row {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 12rpx;
  &__plus {
    gap: 28rpx !important;
  }
  &__max {
    gap: 48rpx !important;
  }
}
.u-radio-col {
  border: solid 1rpx #999999;
  border-radius: 12rpx;
  padding: 12rpx;
  width: 28%;
}
.u-radio__active {
  background-color: #007aff;
  color: #fff !important;
}
</style>
