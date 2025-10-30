<template>
  <div class="slide-banner">
    <div
      class="banner-wrapper"
      v-if="nums"
    >
      <div class="slide-banner-wrapper" ref="bannerSlide">
        <div
          class="slide-banner-content"
          :style="slideBannerContentStyle"
        >
          <div
            v-for="item in nums"
            class="slide-page"
            :class="'page' + item"
            :key="item"
          >
            <img
              class="banner-img"
              :style="changeBannerImgStyle"
              :src="bannerData.length > 0 ? bannerData[item - 1] && bannerData[item - 1].img : ''"
              alt=""
              @click="handlerClick(item)"
              @load="imgLoad"
              @error="imgError()"
            />
          </div>
        </div>
      </div>
      <div
        v-if="bannerData.length > 1"
        class="dots-wrapper"
      >
        <span
          class="dot"
          v-for="num in bannerData.length"
          :key="num"
          :class="{
            active: currentPageIndex === num - 1,
          }"
        ></span>
      </div>
    </div>
  </div>
</template>

<script>
import BScroll from "@better-scroll/core";
import Slide from "@better-scroll/slide";
import { imgError } from "@/mixins/imgError.js";
BScroll.use(Slide);
export default {
  mixins: [imgError],
  data() {
    return {
      nums: 0,
      currentPageIndex: 0,
    };
  },
  props: {
    bannerData: {
      type: Array,
      default: () => {
        return [];
      },
    },
    bannerImgStyle: {
      type: String,
      default: () => {
        return "";
      },
    },
    paddingPx: {
      type: Number,
      default: 0
    }
  },
  computed: {
    changeBannerImgStyle() {
      let style = "";
      style = `border-radius: ${this.bannerImgStyle};height: calc(50vw - ${this.paddingPx}px)`;
      return style;
    },
    slideBannerContentStyle() {
      return `height: calc(50vw - ${this.paddingPx}px)`;
    },
  },
  mounted() {
    this.nums = this.bannerData.length;
    this.initData();
  },
  activated() {
    if (this.slice && this.nums) {
      this.slide.refresh();
    }
  },
  beforeDestroy() {
    this.slide.destroy();
  },
  methods: {
    initData() {
      this.$nextTick(() => {
        this.init();
      });
    },
    imgLoad() {
      this.slide.refresh();
    },
    init() {
      if (!this.slide) {
        this.slide = new BScroll(this.$refs.bannerSlide, {
          scrollX: true,
          scrollY: false,
          momentum: false,
          bounce: false,
          probeType: 3,
          slide: true,
          useTransition: false,
        });
      } else {
        this.slide.refresh();
      }
      this.$emit("refreshScroll");
      this.slide.on("slideWillChange", (page) => {
        this.currentPageIndex = page.pageX;
      });
    },
    refreshBanner() {
      this.slide.refresh();
      this.initData();
    },
    async handlerClick(item) {
      item = this.bannerData[item - 1];
      this.$emit("toProjectDetail", item)
    },
  },
};
</script>

<style scoped>
.banner-wrapper {
  position: relative;
}
.slide-banner-wrapper {
  min-height: 1px;
  overflow: hidden;
}
.slide-banner-content {
  height: 50vw;
  margin-bottom: 0;
  white-space: nowrap;
  font-size: 0;
}
.slide-page {
  display: inline-block;
  height: 90vw;
  width: 100%;
  line-height: 200px;
  text-align: center;
  font-size: 26px;
  /*transform: translate3d(0, 0, 0);*/
  /*backface-visibility: hidden;*/
}
.dots-wrapper {
  position: absolute;
  bottom: 4px;
  height: 32px;
  width: 100%;
  text-align: center;
}
.dot {
  display: inline-block;
  margin: 0 4px;
  width: 10px;
  height: 3px;
  border-radius: 3px;
  background: #fff;
}
.dot.active {
  background: #FF7F26;
}
.banner-img {
  width: 100%;
  height: 50vw;
  object-fit: cover;
  vertical-align: unset;
}
</style>
