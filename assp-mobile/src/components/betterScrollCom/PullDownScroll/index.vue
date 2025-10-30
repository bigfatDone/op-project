<template>
  <div class="pulldown">
    <div class="pulldown-bswrapper" ref="bsWrapper">
      <div class="pulldown-scroller">
        <div class="pulldown-wrapper">
          <div v-show="beforePullDown">
            <span>下拉刷新</span>
          </div>
          <div v-show="!beforePullDown">
            <div v-show="isPullingDown">
              <span>Loading...</span>
            </div>
            <div v-show="!isPullingDown">
              <span>刷新成功</span>
            </div>
          </div>
        </div>
        <ul class="pulldown-list">
          <slot></slot>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
import BScroll from "@better-scroll/core";
import PullDown from "@better-scroll/pull-down";
BScroll.use(PullDown);
const TIME_BOUNCE = 800;
// const REQUEST_TIME = 1000;
const THRESHOLD = 70;
const STOP = 56;
// let STEP = 0;
export default {
  name: "bScroll",
  data() {
    return {
      beforePullDown: true,
      isPullingDown: false,
      data: 10,
    };
  },
  mounted() {
    this.initBscroll();
  },
  activated() {
    this.refreshBSCroll();
  },
  methods: {
    initBscroll() {
      this.bscroll = new BScroll(this.$refs.bsWrapper, {
        click: true,
        tap: true,
        scrollY: true,
        bounceTime: TIME_BOUNCE,
        useTransition: false,
        pullDownRefresh: {
          threshold: THRESHOLD,
          stop: STOP,
        },
      });
      this.bscroll.on("pullingDown", this.pullingDownHandler);
      // this.bscroll.on("scroll", this.scrollHandler);
      // this.bscroll.on("scrollEnd", (e) => {
      //   console.log("scrollEnd", e);
      // });
    },
    // scrollHandler(pos) {
    //   console.log(pos.y);
    // },
    async pullingDownHandler() {
      this.beforePullDown = false;
      this.isPullingDown = true;
      // STEP += 1;
      this.$emit("refreshData");
      this.isPullingDown = false;
      this.finishPullDown();
    },
    async finishPullDown() {
      this.bscroll.finishPullDown();
      setTimeout(() => {
        this.beforePullDown = true;
        this.bscroll.refresh();
      }, TIME_BOUNCE + 100);
    },
    refreshBSCroll() {
      this.bscroll.refresh();
    },
    toTopBSCroll() {
      this.bscroll.scrollTo(0, 0);
    },
  },
};
</script>

<style scoped>
.pulldown {
  height: 100%;
}
.pulldown-bswrapper {
  position: relative;
  height: 100%;
  padding: 0;
  border: 1px solid #eee;
  overflow: hidden;
}
.pulldown-list {
  padding: 0;
}
.pulldown-list-item {
  padding: 10px 0;
  list-style: none;
  border-bottom: 1px solid #ccc;
}
.pulldown-wrapper {
  position: absolute;
  width: 100%;
  padding: 20px;
  box-sizing: border-box;
  transform: translateY(-100%) translateZ(0);
  text-align: center;
  color: #999;
}
</style>
