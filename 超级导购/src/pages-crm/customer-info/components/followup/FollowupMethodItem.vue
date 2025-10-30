<script>
import { followUpMethods, followUpMethodsAsObject } from '@/pages-crm/customer-info/components/followup/constant'

export default {
  name: 'FollowupMethodItem',
  props: {
    value: {
      type: [Number, String],
      required: true
    },
    disabled: {
      type: Boolean,
      default: false
    },
    methodName: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      followUpMethods
    }
  },
  computed: {
    followUpMethodsAsObject() {
      return followUpMethodsAsObject
    },
    modelValue: {
      get: function () {
        return this.value
      },
      set: function (_value) {
        this.$emit('input', _value)
      }
    },
    methodNameValue: {
      get: function () {
        return this.methodName
      },
      set: function (_value) {
        this.$emit('update:methodName', _value)
      }
    }
  },
  methods: {
    onChange: function (value) {
      this.methodNameValue = followUpMethodsAsObject[this.modelValue]
      this.$emit('change', value)
    }
  }
}
</script>

<template>
  <view class="form-item">
    <text class="form-label">跟进方式:</text>
    <text v-if="disabled" class="form-value">{{ followUpMethodsAsObject[modelValue] }}</text>
    <u-radio-group v-model="modelValue" @change="onChange" :disabled="disabled" v-else>
      <view class="u-radio-row">
        <view
          class="u-radio-col"
          :class="{ 'u-radio__active': item.value === modelValue }"
          v-for="(item, index) in followUpMethods"
          :key="index"
        >
          <u-radio :labelColor="item.value === modelValue ? '#ffffff' : '#333333'" labelSize="14" :label="item.label" :name="item.value"></u-radio>
        </view>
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
  gap: 16rpx;
  &__plus {
    gap: 28rpx !important;
  }
  &__max {
    gap: 48rpx !important;
  }
}
.u-radio-col {
  box-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.15);
  border-radius: 12rpx;
  padding: 12rpx;
  width: 28%;
}
.u-radio__active {
  background-color: #007aff;
  color: #fff !important;
}
</style>
