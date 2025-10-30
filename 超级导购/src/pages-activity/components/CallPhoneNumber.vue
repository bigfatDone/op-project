<template>
  <span :style="{ color: color, fontSize: fontSize, fontWeight: fontWeight }" @click.stop="callPhone">{{ phone }}</span>
</template>

<script>
export default {
  name: 'CallPhoneNumber',
  props: {
    phone: {
      type: String,
      default: null
    },
    color: {
      type: String,
      default: '#000000'
    },
    fontWeight: {
      type: String,
      default: 'bold'
    },
    fontSize: {
      type: String,
      default: '12rpx'
    }
  },
  methods: {
    callPhone() {
      uni.makePhoneCall({
        phoneNumber: this.phone //仅为示例
      })
    }
  }
}
</script>

<style scoped lang="scss"></style>
