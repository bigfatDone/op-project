<template>
  <van-popup
    v-model="showStatus"
    v-if="showStatus"
    position="bottom"
    :closeable="true"
    :style="{ height }"
  >
    <video
      id="selfIntroduction"
      ref="video"
      controls
      class="video-js vjs-big-play-centered"
      preload="metadata"
      data-setup="{}"
    >
      <source :src="videoUrl" type="video/mp4" />
    </video>
  </van-popup>
</template>

<script>
export default {
  props: {
    videoUrl: {
      type: String,
      default: ""
    }
  },
  data() {
    var userAgent = navigator.userAgent;
    var isUCBrowser = userAgent.indexOf("UCBrowser") !== -1;
    var height = isUCBrowser ? `${window.innerHeight - 46}px` : `100%`;
    return {
      height,
      isUCBrowser,
      showStatus: true
    };
  },
  mounted() {
    this.$nextTick(() => {
      if (this.isUCBrowser) return;
      const video = this.$refs.video;
      if (video.readyState >= 2) {
        // 如果视频已经准备好，则尝试播放
        video.play();
      } else {
        // 否则，监听 canplay 事件
        video.addEventListener("canplay", () => {
          video.play();
        });
      }
    });
    // 添加全屏监听
    document.addEventListener("fullscreenchange", this.onFullscreenChange);
    document.addEventListener(
      "webkitfullscreenchange",
      this.onFullscreenChange
    );
    document.addEventListener("mozfullscreenchange", this.onFullscreenChange);
  },
  methods: {
    onFullscreenChange() {
      if (
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement
      ) {
        console.log("进入全屏");
        this.showStatus = false;
        this.destroyListener();
      } else {
        console.log("退出全屏");
      }
    },
    destroyListener() {
      document.removeEventListener("fullscreenchange", this.onFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        this.onFullscreenChange
      );
      document.removeEventListener(
        "mozfullscreenchange",
        this.onFullscreenChange
      );
    }
  }
};
</script>
<style lang="scss" scoped>
.video-js {
  width: 100%;
  height: 100%;
}
</style>
