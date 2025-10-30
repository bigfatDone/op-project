<template>
  <view>
    <view class="op-width-100 op-flex">
      <view class="op-width-100 op-flex-xy-center image-wrap">
        <image :src="imgSrc" :lazy-load="true" mode="widthFix" style="width: 100%; display: block" @click="handlerImgFn"></image>
      </view>
    </view>
    <view class="op-text-center op-m-t-20 op-font-28 op-color-666">点击图片支持放大查看、保存下载</view>
  </view>
</template>
<script>
// import { handlePath } from '@/utils/tools'
export default {
  data() {
    return {
      ossPath: 'https://mtdsosscdn.oppein.com',
      imgSrc: ''
    }
  },
  methods: {
    handlerImgFn() {
      uni.showActionSheet({
        itemList: ['查看图片', '保存图片'],
        success: (res) => {
          if (res?.tapIndex === 0) {
            uni.previewImage({
              urls: [this.imgSrc]
            })
          } else if (res?.tapIndex === 1) {
            uni.authorize({
              scope: 'scope.writePhotosAlbum',
              success: (authorizeRes) => {
                uni.showLoading()
                uni.downloadFile({
                  url: this.imgSrc,
                  success: (downloadRes) => {
                    if (downloadRes.statusCode === 200) {
                      uni.saveImageToPhotosAlbum({
                        filePath: downloadRes.tempFilePath,
                        success: () => {
                          this.$Toast('已保存至相册')
                        }
                      })
                    }
                  },
                  fail: () => {
                    uni.hideLoading()
                    this.$Toast('图片下载失败')
                  }
                })
              }
            })
          }
        }
      })
    }
  },
  onLoad(query) {
    if (query?.status === '-3') {
      // 审核指引图
      this.imgSrc = this.ossPath + '/MTDS/sale-tool-frontend/images/my/account_audit_guidance.png'
    } else if (query?.status === '2') {
      // 启用指引图
      this.imgSrc = this.ossPath + '/MTDS/sale-tool-frontend/images/my/start_using_guidance.png'
    }
  }
}
</script>
<style lang="scss" scoped>
.image-wrap {
  height: 80vh;
}
</style>
