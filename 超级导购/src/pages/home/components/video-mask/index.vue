<template>
  <view class="mask">
    <view class="mask-content" :style="{ ' margin-top': `${menuButton.top + menuButton.height}px` }">
      <view
        :style="{ 'background-image': `url(${imageConfig.bg})`, height: `${height - 15}px`, width: `${windowWidth}px` }"
        class="mask-content-box"
      >
        <view class="icon">
          <u-icon name="close-circle" size="30" color="#9e9e9e" @tap="closeMask"></u-icon>
        </view>
        <view class="mask-content-video">
          <view>
            <video
              id="myVideo"
              :src="imageConfig.video"
              object-fit="fill"
              :autoplay="true"
              :style="{
                height: `${windowWidth / 1.8}px`,
                width: `${windowWidth}px`
              }"
            ></video>
          </view>

          <!-- <sl-video
            :videoWidth="`${windowWidth - (windowWidth / 670) * 76}px`"
            :videoHeight="`${(windowWidth - (windowWidth / 670) * 76) / 1.75}px`"
            :isShow="true"
            :autoplay="true"
            :src="imageConfig.video"
          ></sl-video> -->
          <view class="img op-flex op-flex-center op-p-t-30">
            <view @click="uploadVideo">
              <sl-image
                :height="`${(windowWidth - (windowWidth / 670) * 76) / 5.8}px`"
                :width="`${windowWidth - (windowWidth / 670) * 76}px`"
                shape="circle"
                :isOssUrl="false"
                :src="imageConfig.btn"
              ></sl-image>
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="op-p-t-50">
      <view class="op-p-b-10">
        <u-text text="#欧派品牌全球代言人胡歌" color="#f4de9d" :size="15" align="center"></u-text>
      </view>
      <u-text text="欧派携手 @胡歌 一起" color="#fff" :size="12" align="center"></u-text>
      <u-text text="以至臻品质满足你对家的想象" color="#fff" :size="12" align="center"></u-text>
      <u-text text="陪你打造有质感的生活" color="#fff" :size="12" align="center"></u-text>
    </view>
    <view class="op-flex-x-center op-p-t-50" v-if="false">
      <u-icon name="close-circle" size="30" color="#9e9e9e" @tap="closeMask"></u-icon>
    </view>
    <view class="modal-mask" v-if="showModal">
      <view class="modal" :style="{ ' top': `${height / 2}px` }">
        <view class="op-p-y-30">
          <u-text :text="modalObj.title" color="#000" :size="16" :bold="true" align="center"></u-text>
          <u-text :text="modalObj.desc" color="#000" :size="16" :bold="true" align="center"></u-text>
        </view>
        <u-line></u-line>
        <view @click="closeModal" class="op-p-y-20">
          <u-text text="确定" color="#000" :size="15" align="center"></u-text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/home`
const imageConfig = {
  bg: `${imageOssPath}/bg.png`,
  btn: `${imageOssPath}/btn.png`,
  video: `${imageOssPath}/video.mp4`,
  img: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/CMS/Public/864204805747933184.jpg'
}
export default {
  data() {
    return {
      modalObj: {
        title: '视频保存和复制话术成功',
        desc: '打开朋友圈上传视频分享'
      },
      videoUrl: '',
      videoStyle: '',
      videoDuration: '',
      homeVideo: null,
      imageConfig,
      // 胶囊按钮的位置
      menuButton: {
        height: 0,
        width: 0,
        left: 0,
        right: 0,
        top: 0,
        bottom: 0
      },
      showModal: false
    }
  },
  computed: {
    ...mapGetters(['workPermissionsMapList']),
    windowWidth() {
      let windowWidth = 0
      uni.getSystemInfo({
        success: (res) => {
          windowWidth = res.windowWidth
        }
      })
      return windowWidth - 40
    },
    windowHeight() {
      let h = 0
      uni.getSystemInfo({
        success: (res) => {
          h = res.screenHeight
        }
      })
      return h
    },
    height() {
      let w = 0
      uni.getSystemInfo({
        success: (res) => {
          w = (res.windowWidth - 40) * 1.5304
        }
      })
      return w
    }
  },
  methods: {
    ...mapActions(['getWorkUcPermissions']),
    // 下载视频
    uploadVideo() {
      // 提醒用户下载中
      uni.showToast({ title: '下载中', icon: 'loading' })
      // 1 将远程文件下载到小程序的内存中
      uni.downloadFile({
        url: this.imageConfig.video,
        success: (res) => {
          console.log(88, res)
          // 2 成功下载后而且状态码为200时将视频保存到本地系统
          if (res.statusCode === 200) {
            uni.saveVideoToPhotosAlbum({
              filePath: res.tempFilePath,
              success: () => {
                // Toast('已保存至相册')
                this.showModal = true
                this.$copyText('#欧派品牌全球代言人胡歌\n欧派携手 @胡歌 一起\n以至臻品质满足你对家的想象\n陪你打造有质感的生活', '话术')
              },
              fail: (err) => {
                console.error(err)
                // 如果是授权失败，则跳转授权设置页面
                if (err.errMsg === 'saveVideoToPhotosAlbum:fail auth deny') {
                  uni.showModal({
                    title: '提示',
                    content: '若点击不授权，将无法使用保存图像功能',
                    cancelText: '不授权',
                    cancelColor: '#999',
                    confirmText: '去授权',
                    confirmColor: '#f94218',
                    success: (res) => {
                      if (res.confirm) {
                        uni.openSetting({
                          success() {}
                        })
                      } else if (res.cancel) {
                        this.$Toast('已取消')
                      }
                    }
                  })
                }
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
    closeMask() {
      this.$emit('closeMask')
    },
    closeModal() {
      this.showModal = false
    }
  },
  // eslint-disable-next-line vue/order-in-components
  mounted() {
    const menuButton = uni.getMenuButtonBoundingClientRect()
    Object.keys(menuButton).forEach((key) => {
      this.menuButton[key] = menuButton[key]
    })
  }
}
</script>

<style lang="scss" scope>
.mask {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 100vh;
  z-index: 99999;
  overflow: hidden;
  background: #000000b3;
  &-content {
    border-radius: 20rpx;
    overflow: hidden;
    &-box {
      background-position: center 0px;
      background-size: cover;
      position: relative;
      margin: 0 auto;
      border-radius: 20rpx;
      overflow: hidden;
    }
    &-video {
      position: absolute;
      top: 450rpx;
      // left: 15px;
      // width: calc(100% - 30px);
    }
  }
}
.box {
  background-position: center 0px;
  background-size: cover;
  position: relative;
}
.icon {
  position: absolute;
  right: 0;
}
.modal {
  background: white;
  position: fixed;
  width: 560rpx;
  left: calc(50% - 280rpx);
  border-radius: 20rpx;
}
.modal-mask {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 100vh;
  z-index: 999999;
  overflow: hidden;
  background: #000000b3;
}
</style>
