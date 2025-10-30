<script setup>

import {computed, onMounted, ref, watch} from "vue";
import {onReady} from "@dcloudio/uni-app";
import {ATTACHMENT_TYPE} from "../../utils/constant";

const props = defineProps({
  urls: {
    type: Array,
    default: () => []
  },
  useSlot: {
    type: Boolean,
    default: false
  }
})

const windowTop = ref('40px');
const show = ref(false)
const currentVideo = ref(null)
const videoRef = ref([])
onMounted(() => {
  console.log('windowTop.value', windowTop.value)
  onReady(() => {
  })
})

// 预览图片
function onPreviewTap(item) {
  if(item.attachmentType === ATTACHMENT_TYPE.VIDEO || isLinkOrVideo(item.attachmentFormat)) {
    currentVideo.value = item.source
    show.value = true
    props.urls.map((_, index) => {
      videoRef.value.push(uni.createVideoContext(`myVideo${index}`))
    })
    return;
  }
  if(!props.urls || !Array.isArray(props.urls) || !props.urls.length) {
    return
  }
  let urls = props.urls;
  if(typeof props.urls[0] !== "string") {
    urls = props.urls.map(u => {
      return u.img || u.path || u.url || u.ossKey
    })
  }
  const current = urls.findIndex(_item => getSrc(_item) === getSrc(item))
  uni.previewImage({
    current,
    urls,
    indicator: "number"
  })
}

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
  show.value = false
}

/**
 * 验证URL格式
 */
function url(value) {
  return /^((https|http|ftp|rtsp|mms):\/\/)(([0-9a-zA-Z_!~*'().&=+$%-]+: )?[0-9a-zA-Z_!~*'().&=+$%-]+@)?(([0-9]{1,3}.){3}[0-9]{1,3}|([0-9a-zA-Z_!~*'()-]+.)*([0-9a-zA-Z][0-9a-zA-Z-]{0,61})?[0-9a-zA-Z].[a-zA-Z]{2,6})(:[0-9]{1,4})?((\/?)|(\/[0-9a-zA-Z_!~*'().;?:@&=+$,%#-]+)+\/?)$/
    .test(value)
}

function isLinkOrVideo(url) {
  const linkRegex = /^(bmp|mp4|avi|mkv|flv|mov)$/i;
  return linkRegex.test(url);
}

function getSrc(item) {
  if(url(item)) return item
  return  item.img || item.url || item.path || item.ossKey
}

</script>

<template>
  <wd-grid :column="3" :gutter="10" custom-class="op-album" square>
    <wd-grid-item use-slot v-for="(item, index) in urls"
                  :key="index"
                  style="height: 100px;"
                  custom-class="grid-item"
                  @click="onPreviewTap(item)">
      <wd-img
        width="100"
        :height="100"
        :src="getSrc(item)"
        radius="6px"
        mode="aspectFill"
      />
      <wd-icon
        v-if="isLinkOrVideo(item.attachmentFormat)"
        custom-class="play-circle"
        name="play-circle"
        color="#999999"
        size="24px"
      />
    </wd-grid-item>
    <wd-grid-item use-slot>
      <slot v-if="useSlot"> </slot>
    </wd-grid-item>
  </wd-grid>
  <wd-popup v-model="show"
            position="bottom"
            safe-area-inset-bottom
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
.grid-item {
  position: relative;
  padding-top: 0 !important;
}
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
.op-album{
  width: 100%;
}
</style>
