<template>
  <div class="progress-block" :style="{ width, height, borderRadius: radius, background: blockBackground, border }">
    <div
      class="progress"
      :style="{ width: progress, height, background, borderRadius: progress !== '100%' ? `${radius} 0 0 ${radius}` : radius }"
    >
      <span class="progress-data" v-if="showData">{{ cur }}/{{ sum }}</span>
    </div>
    <slot name="circle"></slot>
  </div>
</template>

<script>
export default {
  name: 'Progress',
  props: {
    width: {
      type: String,
      default: '244rpx'
    },
    height: {
      type: String,
      default: '31rpx'
    },
    radius: {
      type: String,
      default: '16rpx'
    },
    background: {
      type: String,
      default: '#ffffff'
    },
    blockBackground: {
      type: String,
      default: '#ffffff'
    },
    sum: {
      type: Number,
      default: 100
    },
    cur: {
      type: Number,
      default: 100
    },
    showData: {
      type: Boolean,
      default: true
    },
    border: {
      type: String,
      default: 'unset'
    }
  },
  computed: {
    progress() {
      return (this.cur / this.sum) * 100 + '%'
    }
  }
}
</script>

<style scoped lang="scss">
.progress-block {
  display: flex;
  align-items: center;
  overflow: hidden;
}
.progress-data {
  margin-left: 19rpx;
  color: #ffffff;
  font-size: 19rpx;
}
.progress {
  display: flex;
  align-items: center;
  background-size: 100% 100% !important;
}
</style>
