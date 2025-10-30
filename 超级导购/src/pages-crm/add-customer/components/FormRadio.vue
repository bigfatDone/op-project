<template>
  <u-radio-group v-model="val" placement="row" iconPlacement="right">
    <view class="op-flex-1 op-flex op-flex-end op-flex-wrap">
      <u-radio
        v-for="(item, index) in options"
        :key="index"
        :label="item.label"
        :name="item.value"
        :customStyle="{ margin: '10rpx 0 10rpx 64rpx' }"
      ></u-radio>
    </view>
  </u-radio-group>
</template>

<script>
export default {
  props: {
    value: {
      type: [String, Number],
      default: ''
    },
    options: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      val: ''
    }
  },
  watch: {
    val: {
      handler(value) {
        this.$emit('input', value)
      }
    }
  },
  mounted() {
    console.log(this.value)
    this.val = this.value
  }
}
</script>

<style></style>
