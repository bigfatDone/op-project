<script setup>
import {computed, ref} from "vue";
import test from "../../utils/test";

const show = ref(false)

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  urls: {
    type: Array,
    default: () => []
  }
})

const emits = defineEmits(["update:modelValue"])

const showValue = computed({
  get: function () {
    return props.modelValue
  },
  set: function (val) {
    emits("update:modelValue", val)
  }
})

const currentVideo = ref(null)
const videoRef = ref([])
const windowTop = ref('40px');
const preVideo = ref(0)
function onSwiper({detail}) {
  let current
  if(preVideo.value > detail.current) {
    current = detail.current+1
    if(current < props.urls.length) {
      const _videoRef = videoRef.value[current]
      _videoRef && _videoRef.pause()
    }
  } else {
    current = detail.current-1
    const _videoRef = videoRef.value[current]
    _videoRef && _videoRef.pause()
  }
  preVideo.value = detail.current
}
function handleClose() {
  showValue.value = false
}
function isLinkOrVideo(url) {
  const linkRegex = /^(bmp|mp4|avi|mkv|flv|mov)$/i;
  return linkRegex.test(url);
}

function getSrc(item) {
  if(test.url(item)) return item
  return  item.img || item.url || item.path || item.ossKey
}
</script>

<template>
  <wd-popup v-model="showValue"
            position="bottom"
            safe-area-inset-bottom
            z-index="105"
            custom-class="video-popup">
    <view
      class="video-box"
      :style="{height: `calc(100vh - ${windowTop})`}"
    >
      <view class="indicator-dots">{{preVideo+1}}/{{urls.length}}</view>
      <swiper class="swiper"
              @change="onSwiper"
              :style="{height: `calc(100vh - ${windowTop})`}">
        <swiper-item class="swiper-item" a="`${url.source}`" v-for="(url, i) in urls" :key="i"
                     :style="{height: `calc(100vh - ${windowTop})`}">
          <video
            :id="`myVideo${i}`"
            style="width: 100%"
            :src="url.source"
            controls
            :enable-progress-gesture="false"
            :poster="getSrc(url)"
          />
        </swiper-item>
      </swiper>
      <wd-icon
        custom-class="close-icon"
        name="close-circle"
        color="#ffffff"
        size="22px"
        @click="handleClose"
      />
    </view>
  </wd-popup>
</template>

<style scoped lang="scss">
.play-circle {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.video-popup {
  background-color: #f0ad4e;
  width: 100%;
}
.video-box {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #000000;
  border-top-left-radius: 6px;
  border-top-right-radius: 6px;
  position: relative;
}
.indicator-dots {
  position: absolute;
  top: 44px;
  background-color: #f5f5f5;
  z-index: 1000;
  color: #666666;
  padding: 0 10px;
  border-radius: 12px;
  font-size: 14px;
}
uni-video{
  height: 100% !important;
}
.close-icon {
  color: #FFFFFF !important;
  right: 10px;
  top: 22px;
  position: absolute;
  z-index: 999;
}
.swiper {
  height: calc(100vh - 44px);
  z-index: 998;
  width: 100%;
}
.swiper-item {
  display: block;
  height: calc(100vh - 44px);
  width: 100%;
  text-align: center;
  background-color: #f0ad4e;
}
</style>
