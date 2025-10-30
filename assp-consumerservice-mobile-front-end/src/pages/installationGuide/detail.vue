<script setup>

import {onLoad} from "@dcloudio/uni-app";
import {computed, ref} from "vue";
import {useContentStore} from "../../stores/content";
import {fullOssUrl} from "../../utils/format";
import {Base64} from "js-base64";

const total = ref(0)
const direction = ref(0)
const currentPage = ref(0)
const detail = ref(null)
const contentStore = useContentStore()
const list = computed(() => contentStore.list || [])
const currentUrl = ref(null)
const exceedHeight = ref(48)

onLoad((query) => {
  total.value = list.value.length || 0
  detail.value = list.value.length && list.value[parseInt(query.index)]
  currentPage.value = parseInt(query.index)+1
  uni.setNavigationBarTitle({ title: detail.value.name || query.title })
  const {windowBottom, windowTop} = uni.getSystemInfoSync()
  exceedHeight.value = exceedHeight.value + windowTop + windowBottom
  if(detail.value && detail.value.type === 'PDF') {
    currentUrl.value = getUrl(detail.value.ossKey)
  }
})

function videoErrorCallback(e) {
  console.log('videoErrorCallback', e)
}
function fullscreenclick(e) {
  console.log('fullscreenclick', e)
}

const imageGroup = [
  { width: '375px' },
  { width: '375px' },
  { height: '171px' }, 1, { width: '107px' },
]

function handleChange({value}) {
  detail.value = list.value[value-1]
  if(detail.value.name) {
    uni.setNavigationBarTitle({ title: detail.value.name })
  }
  if(detail.value.type === 'PDF') {
    currentUrl.value = getUrl(detail.value.ossKey)
  }
}
function getUrl(url) {
  const fullUrl = fullOssUrl(url)
  return `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
    Base64.encode(fullUrl)
  )}`
}
</script>

<template>
  <view v-if="detail">
    <template v-if="detail && detail.type==='PDF'">
      <web-view class="webview" :style="{height: `calc(100vh - ${exceedHeight}px) !important`}" :fullscreen="false" :src="currentUrl"></web-view>
    </template>
    <view class="webview" :style="{height: `calc(100vh - ${exceedHeight}px)`}" v-if="detail.type==='VIDEO'">
      <view class="tip text-limit2">{{ detail.name }} {{detail.remark}}</view>
      <view class="video-box">
        <video id="myVideo" :src="fullOssUrl(detail.ossKey)"
               :direction="direction"
               @fullscreenclick="fullscreenclick"
               @error="videoErrorCallback" controls></video>
      </view>
    </view>
    <wd-pagination
      v-model="currentPage"
      :total="total"
      :page-size="1"
      prev-text="上一个"
      next-text="下一个"
      @change="handleChange"
    />
  </view>
  <view style="padding: 15px;" v-else>
    <wd-skeleton :row-col="imageGroup" />
  </view>
</template>
<style>
page{
  background-color: #f5f5f5;
}
</style>
<style scoped lang="scss">
::v-deep {
  .webview, iframe, uni-web-view {
    width: 100% !important;
  }
}
.tip {
  font-size: 14px;
  height: 30px;
}
.tip:before {
  content: "";
  height: 17px;
  width: 3px;
  display: inline-block;
  background-color: var(--primary-color);
  position: absolute;
  left: 8px;
  top: 12px;
  border-radius: 45px;
}
.video-box {
  width: 100%;
  padding: 15px 0;
  video {
    width: 100%;
  }
}
.button-group{
  width: 100%;
  box-sizing: border-box;
  display: flex;
  justify-content: space-between;
  padding: 10px 30px;
  flex: 1;
  z-index: 999;
}
</style>
