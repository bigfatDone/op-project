<template>
  <view class="holdon">
    <image
      class="ball"
      :class="{ 'ball-radius': radius }"
      :style="
        'left:' +
        ((moveX == 0) & (x > 0) ? x : moveX) +
        'px;top:' +
        ((moveY == 0) & (y > 0) ? y : moveY) +
        'px;' +
        'width:' +
        width +
        ';height:' +
        height
      "
      @touchstart="drag_start"
      @touchmove.stop="drag_hmove"
      :src="image"
      :mode="imgMode"
      @click="onClick"
    ></image>
  </view>
</template>

<script>
export default {
  props: {
    x: {
      type: Number,
      default: 0
    },
    y: {
      type: Number,
      default: 0
    },
    width: {
      type: String,
      default: '140rpx'
    },
    height: {
      type: String,
      default: '140rpx'
    },
    image: {
      type: String,
      default: ''
    },
    imgMode: {
      type: String,
      default: 'aspectFill'
    },
    radius: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      start: [0, 0],
      moveY: 0,
      moveX: 0
    }
  },
  methods: {
    onClick() {
      this.$emit('click')
    },
    drag_start(event) {
      this.start[0] = event.touches[0].clientX - event.target.offsetLeft
      this.start[1] = event.touches[0].clientY - event.target.offsetTop
    },
    drag_hmove(event) {
      const tag = event.touches
      this.moveX = tag[0].clientX - this.start[0]
      this.moveY = tag[0].clientY - this.start[1]
    }
  }
}
</script>

<style lang="scss">
.holdon {
  width: 100%;
  height: 100%;
}

.ball {
  display: flex;
  justify-content: center;
  align-items: center;
  position: fixed !important;
  z-index: 1000000;
}
.ball-radius {
  border-radius: 50%;
}
</style>
