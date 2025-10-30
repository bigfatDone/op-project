<script>
import { categoryName, productOptions } from '@/pages-crm/customer-info/components/followup/constant'

export default {
  name: 'CategoryFormItem',
  filters: {
    categoryName
  },
  props: {
    value: {
      type: [Array, String, Number],
      default: () => []
    },
    disabled: {
      type: Boolean,
      default: false
    },
    activeList: {
      type: Array,
      default: () => []
    },
    multiple: {
      type: Boolean,
      default: false
    },
    label: {
      type: String,
      default: '产品需求'
    }
  },
  data() {
    return {
      productOptions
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
  methods: {
    onChange(e) {
      console.log(e)
      this.$emit('change', e)
    }
  }
}
</script>

<template>
  <view class="form-item">
    <text class="form-label">{{ label }}</text>
    <text class="form-value" v-if="disabled">{{ modelValue | categoryName }}</text>
    <template v-else>
      <u-checkbox-group v-model="modelValue" placement="row" v-if="multiple" @change="onChange">
        <view class="u-radio-row u-radio-row__plus">
          <u-checkbox
            :customStyle="{ marginBottom: '8px' }"
            v-for="(item, index) in productOptions"
            :key="index"
            :label="item.label"
            :name="item.value"
            :disabled="!!activeList.length && !activeList.includes(item.value)"
          ></u-checkbox>
        </view>
      </u-checkbox-group>
      <u-radio-group v-model="modelValue" v-else>
        <view class="u-radio-row u-radio-row__plus">
          <u-radio v-for="(item, index) in productOptions" :key="index" :label="item.label" :name="item.value"></u-radio>
        </view>
      </u-radio-group>
    </template>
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
  border-radius: 12rpx;
  padding: 12rpx;
  width: 28%;
}
.u-radio__active {
  background-color: #007aff;
  color: #fff !important;
}
</style>
