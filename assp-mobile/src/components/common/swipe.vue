<template>
  <div class="slide-banner">
    <div class="banner-wrapper" v-if="nums">
      <div class="slide-banner-wrapper" ref="bannerSlide">
        <div class="slide-banner-content">
          <div
            v-for="(item, index) in bannerData"
            class="slide-page"
            :key="'banner-' + index"
          >
            <img
              v-if="isImg(item.src)"
              class="banner-img"
              :src="item.src"
              alt=""
              @load="imgLoad"
            />
            <VideoJs
              v-else
              class="banner-img"
              :videoUrl="item.src"
              :height="videoHeight"
              :domId="'videojs' + index"
              @load="imgLoad"
            />
          </div>
        </div>
      </div>
      <div v-if="bannerData.length > 1" class="dots-wrapper">
        <span
          class="dot"
          v-for="num in bannerData.length"
          :key="num"
          :class="{
            active: currentPageIndex === num - 1
          }"
        ></span>
      </div>
    </div>
  </div>
</template>

<script>
import VideoJs from "@/components/common/videoJs.vue";
import BScroll from "@better-scroll/core";
import Slide from "@better-scroll/slide";
BScroll.use(Slide);
export default {
  components: {
    VideoJs
  },
  data() {
    return {
      ImgTypeList: ["jpg", "jpeg", "png", "gif", "JPG", "JPEG", "PNG", "GIF"],
      nums: 0,
      currentPageIndex: 0
    };
  },
  props: {
    bannerData: {
      type: Array,
      default: () => {
        return [];
      }
    },
    autoplay: {
      type: Boolean,
      default: true
    },
    bannerImgStyle: {
      type: String,
      default: () => {
        return "";
      }
    }
  },
  computed: {
    videoHeight() {
      return 0.5 * window.innerWidth;
    }
  },
  mounted() {
    this.nums = this.bannerData.length;
    this.$nextTick(() => {
      this.init();
    });
  },
  activated() {
    this.slide.refresh();
  },
  beforeDestroy() {
    this.slide.destroy();
  },
  methods: {
    isImg(src) {
      let suffixs = src.split(".");
      return this.ImgTypeList.includes(suffixs[suffixs.length - 1]);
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
          slide: {
            autoplay: this.autoplay
          },
          useTransition: false
        });
      } else {
        this.slide.refresh();
      }
      this.$emit("refreshScroll");
      this.slide.on("slideWillChange", page => {
        this.currentPageIndex = page.pageX;
      });
    },
    async handlerClick(item) {
      item = this.bannerData[item - 1];
    }
  }
};
</script>

<style scoped>
.banner-wrapper {
  position: relative;
}
.slide-banner-wrapper {
  min-height: 1px;
  overflow: hidden;
  height: 50vw;
  padding-bottom: 32px;
}
.slide-banner-content {
  height: 50vw;
  white-space: nowrap;
  font-size: 0;
}
.slide-page {
  display: inline-block;
  height: 50vw;
  width: 100%;
  line-height: 200px;
  text-align: center;
  font-size: 26px;
}
.dots-wrapper {
  position: absolute;
  width: 100%;
  bottom: 0px;
  height: 32px;
  text-align: center;
}
.dot {
  display: inline-block;
  margin: 0 4px;
  width: 10px;
  height: 3px;
  border-radius: 3px;
  background: #eee;
}
.dot.active {
  background: #ff7f26;
}
.banner-img {
  width: 100vw;
  height: 50vw;
  vertical-align: unset;
  object-fit: cover;
}
</style>
<style>
.person .el-form-item--small.el-form-item {
  margin-bottom: 0 !important;
}
</style>
