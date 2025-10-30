<template>
  <view class="op-preview-image" :style="{ 'background-color': 'rgba(0,0,0,' + opacity + ')' }" v-if="show" @touchmove.stop.prevent>
    <sl-menu-button-left-area :showBack="true" backColor="#fff">
      <!-- <view class="head">
        <view class="num">{{ index + 1 }} / {{ images.length }}</view>
      </view> -->
    </sl-menu-button-left-area>

    <view class="op-preview-image__head">
      <view class="num">{{ index + 1 }} / {{ images.length }}</view>
    </view>

    <swiper class="swiper" :current="index" @change="swiperChange" :disable-touch="swiper" :circular="circular">
      <swiper-item v-for="(img, i) in images" :key="i" :id="'swiper-item-' + i">
        <movable-area class="marea" scale-area>
          <movable-view
            :id="'movable-view-' + i"
            :key="'movable-view-' + i"
            class="mview"
            direction="all"
            :out-of-bounds="false"
            :inertia="true"
            damping="1000"
            friction="2"
            scale="true"
            scale-min="1"
            scale-max="4"
            scale-value="1"
            @scale="onScale"
            @change="movableChange"
          >
            <view :style="{ transform: 'rotateZ(' + deg + 'deg)', width: imgWidth, height: imgHeight }" :key="'movable-view' + i">
              <image
                v-if="(preload || i == index) && isImage"
                :id="'image-' + i"
                :src="img"
                :style="{ width: imgWidth, height: imgHeight }"
                mode="widthFix"
                class="image"
                :data-index="i"
                :data-src="img"
                :ref="'img' + i"
                @longpress="handleSaveImg(img)"
                @touchmove="handletouchmove"
                @touchstart="handletouchstart"
                @touchend="handletouchend"
              />
              <video
                v-if="(preload || i == index) && isVideo"
                :id="'image-' + i"
                :src="img"
                :style="{ width: imgWidth, height: imgHeight }"
                class="image"
                :ref="'img' + i"
                @longpress="handleSaveImg(img)"
                @touchmove="handletouchmove"
                @touchstart="handletouchstart"
                @touchend="handletouchend"
              ></video>
            </view>
          </movable-view>
        </movable-area>
      </swiper-item>
    </swiper>
    <view class="page" v-if="images.length > 0">
      <view class="icons">
        <i class="iconfont icon-guanbi1 add_service" @click.stop.prevent="close" />
        <i class="iconfont icon-shunshizhenxuanzhuan add_service" @click.stop.prevent="rotate(1)" />
      </view>
    </view>
    <u-popup :show="showPopup" mode="bottom" :safeAreaInsetBottom="false" :round="10" @close="showPopup = false">
      <view>
        <view class="popup-bottom-btn" @click="saveImg">{{ isVideo ? '保存视频' : '保存图片' }}</view>
        <view class="popup-bottom-btn" @click="showPopup = false">取消</view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { deepClone, removeURLParameter } from '@/utils/tools'
export default {
  name: 'OpPreviewImage',
  props: {
    imgs: {
      //图片列表
      type: [Array, Object],
      required: true,
      default: () => {
        return []
      }
    },
    //透明度,0到1之间。
    opacity: {
      type: Number,
      default: 1
    },
    //循环预览
    circular: {
      type: Boolean,
      default: false
    },
    //图片大小还原才可切换
    reduction: {
      type: Boolean,
      default: false
    },
    //预加载数量
    preload: {
      type: Boolean,
      default: true
    },
    // 是否清除url后缀
    remove: {
      type: Boolean,
      default: true
    }
  },
  data() {
    const screenWidth = uni.getSystemInfoSync().screenWidth + 'px'
    return {
      swiper: false, //是否禁用
      show: false, //显示状态
      showPopup: false, //显示状态
      index: 0, //当前页
      deg: 0, //旋转角度
      time: 0, //定时器
      interval: 1000, //长按事件
      scale: 1, //缩放比例
      degs: null,
      imgWidth: screenWidth,
      imgHeight: '',
      images: []
    }
  },
  computed: {
    isImage() {
      return this.imgs[this.index] && uni.$u.test.image(this.imgs[this.index])
    },
    isVideo() {
      return this.imgs[this.index] && uni.$u.test.video(this.imgs[this.index])
    }
  },
  methods: {
    removeURLParameter(url) {
      if (this.remove) {
        return removeURLParameter(url)
      }
      return url
    },
    //旋转 左0右1
    async rotate(type) {
      // 获取图片原宽高
      const img = await this.$u.getRect('#image-' + this.index)
      // 计算宽高比
      const scale = img.width / img.height
      // 旋转的时候把原宽度变为高度，高度根据原图宽高比计算
      const height = parseInt(img.width)
      const width = parseInt(height * scale)
      let deg = this.deg
      if (type) {
        deg = deg === 270 ? 0 : deg + 90
      } else {
        deg = deg === -270 ? 0 : deg - 90
      }
      const screenWidth = uni.getSystemInfoSync().screenWidth + 'px'
      const abx = Math.abs(deg)
      if (abx === 90 || abx === 270) {
        this.imgWidth = width + 'px'
        this.imgHeight = height + 'px'
      } else {
        this.imgWidth = screenWidth
        this.imgHeight = ''
      }
      this.deg = deg
      this.$forceUpdate()
    },
    //比例变化
    onScale(e) {
      if (!this.reduction) {
        return
      }
      if (e.detail.scale <= 1.1) {
        setTimeout(() => {
          this.swiper = false
        }, 100)
      } else {
        this.swiper = true
      }
    },

    //长按事件相关内容---------开始-------------------
    //接触开始
    handletouchstart(e) {
      const tchs = e.touches.length
      if (tchs !== 1) {
        return false
      }
      this.time = setTimeout(() => {
        this.onLongPress(e)
      }, this.interval)
      return false
    },
    //清除定时器
    handletouchend() {
      clearTimeout(this.time)
      if (this.time !== 0) {
        //处理点击时间
      }
      return false
    },
    handleSaveImg(src) {
      if (!src) {
        return
      }
      this.showPopup = true
    },
    //清除定时器
    handletouchmove() {
      clearTimeout(this.time)
      this.time = 0
    },
    // 处理长按事件
    onLongPress(e) {
      const src = e.currentTarget.dataset.src
      const index = e.currentTarget.dataset.index
      const data = { src: src, index: index }
      this.$emit('longPress', data)
    },
    //长按事件相关内容---------结束-------------------

    //图片改变
    swiperChange(e) {
      this.index = e.target.current //更新当前图片index
      this.deg = 0 //旋转角度
      this.imgWidth = uni.getSystemInfoSync().screenWidth + 'px'
      this.imgHeight = ''
      //this.swiper=true;
    },

    //移动变化
    movableChange() {},

    //保存
    saveImg() {
      const _this = this
      const src = this.images[this.index]
      console.log('src', src)
      //#ifdef MP-WEIXIN
      //提前向用户发起授权请求
      uni.authorize({
        scope: 'scope.writePhotosAlbum',
        success() {
          // console.log('kxj-previewImage:允许储存')
          _this.downloadImg(src)
        }
      })
      //#endif

      //#ifdef APP-PLUS
      this.downloadImg(src)
      //#endif

      //#ifdef H5
      //非同源图片将直接打开
      const abtn = document.createElement('a')
      abtn.href = src
      abtn.download = ''
      abtn.target = '_blank'
      abtn.click()
      //#endif
    },

    //下载并保存文件
    downloadImg(src) {
      //下载图片文件
      uni.showLoading()
      uni.downloadFile({
        url: src,
        success: (res) => {
          // console.log('kxj-previewImage:下载成功')
          uni.hideLoading()
          const saveFun = this.isVideo ? 'saveVideoToPhotosAlbum' : 'saveImageToPhotosAlbum'
          uni[saveFun]({
            filePath: res.tempFilePath,
            success: () => {
              this.showPopup = false
              uni.showToast({
                title: '已保存至相册',
                duration: 1000
              })
            }
          })
        },
        fail: function () {
          uni.hideLoading()
          uni.showToast({
            title: '图片下载失败',
            icon: 'none',
            duration: 1000
          })
        }
      })
    },
    //打开
    open(current) {
      const _current = this.removeURLParameter(current)
      this.images = deepClone(this.imgs || []).reduce((prev, next) => {
        prev.push(this.removeURLParameter(next))
        return prev
      }, [])
      if (_current === null || _current === '') {
        return
      }

      if (!isNaN(_current)) {
        if (_current >= this.images.length) {
        } else {
          this.index = _current
        }
      } else {
        const index = this.images.indexOf(_current)
        if (index === -1) {
          this.images = [_current]
          this.index = 0
        } else {
          this.index = this.images.indexOf(_current)
        }
      }
      this.show = true
    },
    //关闭
    async close() {
      this.index = 0 //当前页
      this.deg = 0 //旋转角度
      this.time = 0 //定时器
      this.interval = 1000 //长按事件
      this.scale = 1 //缩放比例
      // this.show = false
      uni.navigateBack()
    },
    //点击图片
    tapimg() {
      //阻止冒泡，有的人不想点击图片关闭，有单独的关闭按键。
      this.close() //默认点击图片也能关闭
    }
  }
}
</script>
<style lang="scss" scoped>
.op-preview-image {
  z-index: 999;
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: #000000;
  user-select: none;
  .swiper {
    width: 100%;
    height: 100%;
    /* #ifdef H5 */
    position: absolute;
    top: 0;
    /* #endif */
    .marea {
      height: 100%;
      width: 100%;
      position: fixed;
      overflow: hidden;
      .mview {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: auto;
        min-height: 100%;
      }
    }
  }
  .op-preview-image__head {
    position: fixed;
    z-index: 9999;
    left: 0;
    right: 0;
    top: 24px;
    height: 32px;
    text-align: center;
    .num {
      display: inline-block;
      color: #fff;
      font-size: 26rpx;
      background-color: rgba(0, 0, 0, 0.5);
      padding: 3rpx 16rpx;
      border-radius: 20rpx;
      user-select: none;
      line-height: 32px;
    }
  }
  .head {
    width: 100%;
    text-align: center;
    .num {
      display: inline-block;
      color: #fff;
      font-size: 26rpx;
      background-color: rgba(0, 0, 0, 0.5);
      padding: 3rpx 16rpx;
      border-radius: 20rpx;
      user-select: none;
    }
  }
  .page {
    position: absolute;
    width: 100%;
    bottom: 20rpx;
    text-align: center;
    .icons {
      display: flex;
      align-items: center;
      justify-content: space-around;
      i {
        font-size: 70rpx;
        color: #fff;
      }
    }
  }
  .save {
    position: absolute;
    left: 10rpx;
    width: 120rpx;
    height: 56rpx;
    bottom: 10rpx;
    text-align: center;
    padding: 10rpx;
    .text {
      background-color: rgba(0, 0, 0, 0.5);
      color: #fff;
      font-size: 30rpx;
      border-radius: 20rpx;
      border: 1rpx solid #f1f1f1;
      padding: 6rpx 22rpx;
      user-select: none;
    }
    .text:active {
      background-color: rgba(100, 100, 100, 0.5);
    }
  }
  .rotate {
    position: absolute;
    right: 10rpx;
    width: 120rpx;
    height: 56rpx;
    bottom: 10rpx;
    text-align: center;
    padding: 10rpx;
    .text {
      background-color: rgba(0, 0, 0, 0.5);
      color: #fff;
      font-size: 30rpx;
      border-radius: 20rpx;
      border: 1rpx solid #f1f1f1;
      padding: 6rpx 22rpx;
      user-select: none;
    }
    .text:active {
      background-color: rgba(100, 100, 100, 0.5);
    }
  }
  .desc {
    position: absolute;
    top: 0;
    width: 100%;
    padding: 5rpx 10rpx;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    background-color: rgba(0, 0, 0, 0.5);
    color: #fff;
    font-size: 28rpx;
    letter-spacing: 3rpx;
    user-select: none;
  }
  .popup-bottom-btn {
    height: 100rpx;
    line-height: 100rpx;
    text-align: center;
    border-bottom: 1rpx solid #eee;
  }
}
</style>
