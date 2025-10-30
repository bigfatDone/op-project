<template>
  <view
    class="drag-ball"
    id="dragBall"
    :style="{ top: hasMove ? `${moveY}px` : `${top}px`, left: hasMove ? `${moveX}px` : `${left}px` }"
    @touchstart="drag_start"
    @touchmove.stop="drag_hmove"
  >
    <slot></slot>
  </view>
</template>

<script>
export default {
  props: {
    left: {
      type: Number,
      default: 0
    },
    top: {
      type: Number,
      default: 0
    },
    safeBottom: {
      type: Number,
      default: 60
    }
  },
  data() {
    return {
      width: 0,
      height: 0,
      startX: 0,
      startY: 0,
      moveX: 0,
      moveY: 0
    }
  },
  computed: {
    hasMove() {
      return !!(this.moveX || this.moveY)
    }
  },
  mounted() {
    const query = uni.createSelectorQuery().in(this)
    query.select('#dragBall').boundingClientRect()
    query.exec((res) => {
      this.width = res[0].width
      this.height = res[0].height
    })
  },
  methods: {
    drag_start(event) {
      this.startX = event.touches[0].clientX - event.target.offsetLeft
      this.startY = event.touches[0].clientY - event.target.offsetTop
    },
    drag_hmove(event) {
      const tag = event.touches
      let moveX = tag[0].clientX - this.startX
      let moveY = tag[0].clientY - this.startY
      const { windowWidth, windowHeight } = uni.getSystemInfoSync()
      moveX = moveX + this.width > windowWidth ? windowWidth - this.width : moveX
      moveX = moveX < 0 ? 0 : moveX
      moveY = moveY + this.height > windowHeight ? windowHeight - this.height - this.safeBottom : moveY
      moveY = moveY < 0 ? 0 : moveY
      this.moveX = moveX
      this.moveY = moveY
    }
  }
}
</script>
<style lang="scss" scoped>
.drag-ball {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
}
</style>
