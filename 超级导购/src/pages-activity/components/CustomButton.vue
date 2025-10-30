<template>
  <div class="button-box" :class="{ 'com-scale': isScale }">
    <template v-if="!image">
      <button
        @click.stop="onClick"
        :disabled="disabled"
        class="custom-button"
        :open-type="openType"
        :style="{
          'padding-left': leftRightPadding,
          'padding-right': leftRightPadding,
          width: width,
          height: height,
          'line-height': height,
          'font-size': fontSize,
          'border-radius': radius,
          color: textColor,
          background: background || color,
          'background-image': backgroundImage ? `url(${backgroundImage})` : '',
          'background-repeat': 'no-repeat',
          'background-size': '100% 100%',
          margin: margin,
          border: border,
          fontWeight: fontWeight
        }"
      >
        <slot></slot>
      </button>
    </template>
    <template v-else>
      <image
        :src="image"
        :lazy-load="true"
        @click.stop="onClick"
        mode="aspectFit"
        :style="{ width: width, height: height, 'border-radius': radius }"
      ></image>
    </template>
  </div>
</template>

<script>
/**
 * size: medium / small / mini
 * */

export default {
  props: {
    fontSize: {
      type: String,
      default: ''
    },
    disabled: {
      type: Boolean,
      default: false
    },
    margin: {
      type: String,
      default: ''
    },
    fontWeight: {
      type: String,
      default: 'normal'
    },
    color: {
      type: String,
      default: '#EB7F2F'
    },
    background: {
      type: String,
      default: null
    },
    backgroundImage: {
      type: String,
      default: ''
    },
    textColor: {
      type: String,
      default: ''
    },
    radius: {
      type: String,
      default: '16rpx'
    },
    width: {
      type: String,
      default: 'auto'
    },
    height: {
      type: String,
      default: 'auto'
    },
    leftRightPadding: {
      type: String,
      default: ''
    },
    image: {
      type: String,
      default: ''
    },
    border: {
      type: String,
      default: ''
    },
    openType: {
      type: String,
      default: ''
    },
    isScale: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  computed: {},
  created() {},
  methods: {
    onClick() {
      this.$emit('onClick')
    }
  }
}
</script>

<style lang="scss" scoped>
.button-box {
  display: inline-block;
  font-size: 0;
}
.custom-button {
  display: inline-block;
  border: 0;
  color: #ffffff;
  padding: 0;
}
.custom-button:after {
  width: 0;
  height: 0;
}
</style>
