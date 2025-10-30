<template>
  <div className="custom-scrollbar-container">
    <div ref="wrapper" className="custom-scrollbar-wrapper">
      <div className="custom-scrollbar-content">
        <slot></slot>
      </div>
      <div className="custom-horizontal-scrollbar" ref="horizontal">
        <div className="custom-horizontal-indicator"></div>
      </div>
    </div>
  </div>
</template>
<script>
import BScroll from "@better-scroll/core";
import ScrollBar from "@better-scroll/scroll-bar";

BScroll.use(ScrollBar);

export default {
  data() {
    return {
      scrollbar: null,
    };
  },
  activated() {
    this.scrollbar.refresh();
  },
  methods: {
    initBscroll() {
      if (!this.scrollbar) {
        this.scrollbar = new BScroll(this.$refs.wrapper, {
          scrollX: true,
          scrollY: false,
          click: true,
          scrollbar: {
            customElements: [this.$refs.horizontal],
            fade: false,
            interactive: true,
            scrollbarTrackClickable: true,
          },
        });
      } else {
        this.scrollbar.refresh();
      }
      console.log(this.scrollbar)
    },
    onload() {
      this.initBscroll();
    },
    updateScroll() {
      this.scrollbar.scrollTo(0, 0);
      this.onload();
    },
  },
};
</script>

<style scoped>
.custom-scrollbar-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.custom-scrollbar-content {
  display: inline-block;
  height: 100%;
}

.custom-scrollbar-content > img {
  max-width: none;
}

.custom-horizontal-scrollbar {
  position: absolute;
  left: 50%;
  bottom: 10px;
  width: 32px;
  height: 3px;
  border-radius: 99px;
  transform: translateX(-50%) translateZ(0);
  background-color: #ccc;
}

.custom-horizontal-indicator {
  height: 100%;
  width: 16px !important;
  border-radius: 99px;
  background-color: #ff7f26;
}
</style>
