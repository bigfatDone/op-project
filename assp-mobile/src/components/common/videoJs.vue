<template>
  <div class="">
    <video
      :id="domId"
      ref="video"
      controls
      class="video-js vjs-big-play-centered"
      :height="height"
      preload="metadata"
      data-setup="{}"
    >
      <source :src="videoUrl" type="video/mp4" />
    </video>
  </div>
</template>

<script>
import asyncLoadCss from "@/helper/asyncLoadCss";
import asyncLoadJs from "@/helper/asyncLoadJs.js";
export default {
  name: "videoJS",
  props: {
    domId: {
      type: String,
      default: "videojs"
    },
    videoUrl: {
      type: String,
      default: ""
    },
    height: {
      type: Number,
      default: 200
    },
    isTwoMounted: {
      // 二次加载需要手动加载js文件
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      ossPath: window.context.oss,
      player: null,
      canplaythrough: null,
      isPayStatus: null
    };
  },
  watch: {
    videoUrl: {
      handler() {
        if (this.player) {
          this.player.ready(() => {
            this.player.src(this.videoUrl);
            this.player.load();
          });
        }
      },
      deep: true
    }
  },
  mounted() {
    if (!this.isTwoMounted) this.initData();
    if (this.autoplay)
      setTimeout(() => {
        var botton = document.getElementById(this.bottonId);
        botton.click();
      }, 1000);
  },
  methods: {
    initData() {
      let self = this;
      asyncLoadCss(`${this.ossPath}/CMS/videojs/video-js.min.css`).then(() => {
        asyncLoadJs(`${this.ossPath}/CMS/videojs/video.min.js`, true).then(
          () => {
            self.player = window.videojs(self.domId);
            self.fullScreen();
          }
        );
      });
    },
    fullScreen() {
      const self = this;
      document.addEventListener("fullscreenchange", e => {
        const target = e.target || window.target;
        if (target.id !== self.domId) return;
        const targetClassArr = [...target.classList];
        if (targetClassArr.includes("vjs-fullscreen")) {
          if (window.plus) {
            self.landscape();
          } else {
            document.addEventListener("plusready", self.landscape, false);
          }
        } else {
          if (window.plus) {
            self.unlandscape();
          } else {
            document.addEventListener("plusready", self.unlandscape, false);
          }
        }
      });
    },
    landscape() {
      window.plus.screen.lockOrientation("landscape-primary"); //锁死屏幕方向为横屏
    },
    unlandscape() {
      window.plus.screen.lockOrientation("portrait-primary"); //锁死屏幕方向为竖屏
    }
  }
};
</script>

<style lang="postcss" scoped>
video {
  width: 100%;
}
.video-js {
  width: 100% !important;
}
</style>
<style>
.vjs-paused .vjs-big-play-button,
.vjs-paused.vjs-has-started .vjs-big-play-button {
  display: block;
}
.video-js.vjs-playing .vjs-tech {
  pointer-events: auto !important;
}
.video-js .vjs-time-control {
  display: block !important;
}
.video-js .vjs-remaining-time {
  display: none !important;
}
</style>
