<template>
  <view class="video">
    <sl-menu-button-left-area :showBack="true" :roundBack="true" backColor="#fff"></sl-menu-button-left-area>
    <view>
      <view :style="{ paddingTop: `${videoTop}px` }">
        <sl-video
          videoWidth="750rpx"
          :videoHeight="swiperHeight + 'px'"
          :isShow="true"
          :src="imageConfig.video"
          :autoplay="true"
        ></sl-video>
      </view>
      <view class="foot">
        <view class="op-flex op-flex-center op-p-x-30">
          <view v-for="(button, index) in buttonList" :key="index" class="op-flex op-flex-y-center button" @click="operate(button.icon)">
            <sl-icon :name="button.icon" color="#fff" size="22"></sl-icon>
            <u-text :text="button.label" color="#fff" :size="14"></u-text>
          </view>
        </view>
      </view>
    </view>

    <view class="modal" v-if="showModal">
      <view class="op-p-t-20 op-p-b-10">
        <u-text :text="modalObj.title" color="#000" :size="16" :bold="true" align="center"></u-text>
        <u-text :text="modalObj.desc" color="#000" :size="16" :bold="true" align="center"></u-text>
      </view>
      <view class="op-p-x-60 op-p-b-10">
        <p>#欧派品牌全球代言人胡歌</p>
        <p>欧派携手 @胡歌 一起</p>
        <p>以至臻品质满足你对家的想象</p>
        <p>陪你打造有质感的生活</p>
      </view>
      <u-line></u-line>
      <view @click="closeModal" class="op-p-y-20">
        <u-text text="确定" color="#000" :size="15" align="center"></u-text>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/home`
const imageConfig = {
  video: `${imageOssPath}/video.mp4`
}
export default {
  components: {},
  data() {
    return {
      videoLoading: true,
      showModal: false,
      modalObj: {
        title: '视频保存和复制话术成功',
        desc: '打开朋友圈上传视频分享'
      },
      imageConfig,
      buttonList: [
        { label: '下载分享朋友圈', icon: 'pengyouquan' }
        // { label: '复制物料文件下载地址', icon: 'fuzhi' }
      ]
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    userInfoId() {
      return this.userInfo?.id || 'userInfoId'
    },
    // 轮播图高度
    swiperHeight() {
      let windowWidth = 0
      uni.getSystemInfo({
        success: (res) => {
          windowWidth = res.windowWidth
        }
      })
      return windowWidth * 0.8
    },
    videoTop() {
      let h = 0
      uni.getSystemInfo({
        success: (res) => {
          h = (res.windowHeight - res.windowWidth * 0.8 - 150) / 2
        }
      })
      return h
    }
  },
  methods: {
    operate(type) {
      if (this.showModal) {
        return
      }
      if (type === 'pengyouquan') {
        this.uploadVideo()
      }
    },
    // 下载视频
    uploadVideo() {
      // 提醒用户下载中
      uni.showToast({ title: '下载中', icon: 'loading' })
      // 1 将远程文件下载到小程序的内存中
      uni.downloadFile({
        url: this.imageConfig.video,
        success: (res) => {
          // 2 成功下载后而且状态码为200时将视频保存到本地系统
          if (res.statusCode === 200) {
            uni.saveVideoToPhotosAlbum({
              filePath: res.tempFilePath,
              success: () => {
                this.showModal = true
                this.$copyText(
                  '#欧派品牌全球代言人胡歌\n欧派携手 @胡歌 一起\n以至臻品质满足你对家的想象\n陪你打造有质感的生活',
                  '话术',
                  false
                )
              }
            })
            uni.hideLoading()
          }
          // 如果该资源不可下载或文件格式出错则提示用户
          else {
            uni.showToast({ title: '资源格式错误，请联系管理员' })
          }
        },
        fail: (err) => {
          // 下载失败提醒
          uni.hideLoading()
          uni.showToast({ title: '下载失败' })
        }
      })
    },
    closeModal() {
      this.showModal = false
    }
  },
  onUnload() {}
}
</script>

<style lang="scss" scoped>
.video {
  width: 100%;
  height: 100vh;
  background: #000;
  position: relative;
}

.button {
  height: 72rpx;
  line-height: 72rpx;
  border-radius: 50rpx;
  background: #4378ff;
  padding: 0 20rpx;
}
.foot {
  position: fixed;
  bottom: 80rpx;
  width: 100%;
}
.modal {
  background: white;
  position: fixed;
  bottom: 200rpx;
  width: 560rpx;
  left: calc(50% - 280rpx);
  border-radius: 20rpx;
}
</style>
