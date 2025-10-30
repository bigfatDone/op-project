<template>
  <div class="radio-stations">
    <van-cell
      v-for="(_radio, _index) in stations"
      :key="_index"
      :title="_radio.title"
      @click="onplay(_index)"
      icon="volume"
      :style="{
        padding: '3px 5px',
        borderRadius: '6px',
        borderBottom: `dashed 1px ${
          currentRadioIndex === _index ? 'rgba(255,119,28,0.5)' : '#ffffff'
        }`,
        backgroundColor:
          currentRadioIndex === _index ? 'rgba(255,119,28,0.15)' : '#ffffff'
      }"
    >
      <template>
        <van-icon name="pause" v-if="currentRadioIndex === _index" />
        <van-icon name="play" v-else />
      </template>
    </van-cell>
  </div>
</template>

<script>
import Vue from "vue";
import { Cell, Icon } from "vant";
import { Howl } from "howler";
Vue.use(Cell);
Vue.use(Icon);
export default {
  name: "Radio",
  props: {
    radios: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      radio: "",
      currentRadio: null,
      currentRadioIndex: null,
      sound: null,
      stations: [],
      Plus: null
    };
  },
  watch: {
    radios: {
      immediate: true,
      deep: true,
      handler: function(val) {
        if (val) {
          this.stations = val;
        }
      }
    }
  },
  mounted() {
    this.stations = this.radios;
    console.log(this.radios);
    this.Plus = window.plus;
  },
  methods: {
    // "https://pic1.zhimg.com/v2-5fc4f2092e40d1c32cc6944828d81e73_r.jpg"
    onplay(index) {
      if (this.currentRadioIndex !== null) {
        this.stop();
      }
      // 重复点击同一音频
      if (index === this.currentRadioIndex) {
        if (this.stations[index] && this.stations[index].howl) {
          this.stop();
          this.play(index);
        }
      } else {
        // 切换播放
        let isNotPlaying = false;
        const hasHowl =
          this.currentRadioIndex !== null &&
          this.stations[this.currentRadioIndex].howl;
        if (this.Plus) {
          isNotPlaying =
            hasHowl && !this.stations[this.currentRadioIndex].howl.isPaused();
        } else {
          isNotPlaying =
            hasHowl && this.stations[this.currentRadioIndex].howl.playing();
        }
        this.stop();
        this.play(index);
      }
    },
    play(index) {
      const data = this.stations[index];
      if (data.howl) {
        this.sound = data.howl;
      } else {
        if (this.Plus) {
          this.sound = data.howl = this.Plus.audio.createPlayer({
            backgroundControl: true,
            src: data.src,
            title: data.attachmentName || "音频播放",
            coverImgUrl:
              "https://pic1.zhimg.com/v2-5fc4f2092e40d1c32cc6944828d81e73_r.jpg"
          });
        } else {
          this.sound = data.howl = new Howl({
            src: data.src,
            html5: true, // A live stream can only be played through HTML5 Audio.
            format: ["mp3", "aac"]
          });
        }
      }
      this.sound.play();
      this.currentRadioIndex = index;
    },
    stop() {
      if (
        this.currentRadioIndex === null ||
        !this.stations[this.currentRadioIndex] ||
        !this.stations[this.currentRadioIndex].howl
      )
        return;
      // Get the Howl we want to manipulate.
      this.sound = this.stations[this.currentRadioIndex].howl;

      // Stop the sound.
      if (this.sound) {
        if (this.Plus) {
          this.sound.stop();
        } else {
          this.sound.unload();
        }
      }
    }
  },
  destroyed() {
    // 离开页面关闭语音，推出后台app 默认关闭
    this.stations.map(_s => {
      if (_s.howl) {
        if (this.Plus) {
          _s.howl.close();
        } else {
          _s.howl.unload();
        }
      }
    });
  }
};
</script>

<style lang="scss" scoped>
.radio-stations {
  ::v-deep .van-cell__title {
    flex: 3;
    font-size: 12px;
    line-height: 30px;
    overflow: hidden;
    text-overflow: ellipsis;
    height: 30px;
  }
}
</style>
