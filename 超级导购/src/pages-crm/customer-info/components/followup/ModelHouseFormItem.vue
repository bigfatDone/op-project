<script>
import { modelHouseTypeAsObject, modelHouseTypeOptions } from '@/pages-crm/customer-info/components/followup/constant'

export default {
  name: 'ModelHouseFormItem',
  props: {
    value: {
      type: [String, Number],
      required: true
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      modelHouseTypeOptions,
      modelHouseTypeAsObject
    }
  },
  computed: {
    modelValue: {
      get: function () {
        return this.value
      },
      set: function (value) {
        this.$emit('input', value)
      }
    }
  }
}
</script>

<template>
  <view class="form-item">
    <text class="form-label">样板房类型</text>
    <text class="form-value" v-if="disabled">{{ modelHouseTypeAsObject[`key_${modelValue}`] }}</text>
    <u-radio-group v-model="modelValue" v-else>
      <view class="u-radio-row u-radio-row__max">
        <u-radio v-for="(item, index) in modelHouseTypeOptions" :key="index" :label="item.label" :name="item.value"></u-radio>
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
</style>
