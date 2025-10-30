<script lang="ts">
export default {
  name: 'RuleTemplateSwitchType',
  props: {
    value: {
      type: Number,
      default: 0
    }
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(value) {
        this.$emit('change', value)
        this.$emit('input', value)
      }
    }
  }
}
</script>

<template>
  <view class="template-type">
    <u-button :type="modelValue === 0 ? 'primary' : 'info'" size="small" custom-style="width: 30%;margin:0" @click="modelValue = 0">
      个人模板
    </u-button>
    <u-button :type="modelValue === 1 ? 'primary' : 'info'" size="small" custom-style="width: 30%;margin:0" @click="modelValue = 1">
      企业模板
    </u-button>
  </view>
</template>

<style scoped lang="scss">
.template-type {
  display: flex;
  gap: 24rpx;
  padding: 24rpx;
  box-sizing: border-box;
  justify-content: flex-start;
}
</style>
