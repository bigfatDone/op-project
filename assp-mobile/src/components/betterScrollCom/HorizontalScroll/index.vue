<template>
  <div class="horizontal-container">
    <div class="scroll-wrapper" ref="scroll">
      <div class="scroll-content">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script>
import BScroll from '@better-scroll/core'
export default {
  name: "horizontalScroll",
  mounted() {
    this.initData()
  },
  methods: {
    initData() {
      this.bscroll = new BScroll(this.$refs.scroll, {
        scrollX: true,
        probeType: 3
      });
    },
    toTopBSCroll() {
      this.bscroll.scrollTo(0, 0);
      this.bscroll.refresh();
    },
    refreshHorizontal() {
      this.bscroll.refresh();
    }
  }
}
</script>

<style lang="scss" scoped>
.horizontal-container {
  .scroll-wrapper {
    position: relative;
    width: 100%;
    white-space: nowrap;
    overflow: hidden;
    .scroll-content {
      display: inline-block;
    }
  }
}
</style>
