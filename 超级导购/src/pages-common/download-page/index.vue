<template>
  <view></view>
</template>
<script>
/**
 * 提供给H5下载的公共页面
 * @property {String} downloadUrl 从url带过来的下载链接 目前只兼容图片下载
 */

import { asyncdDelay } from '@/utils/tools.js'
import { Toast } from '@/utils/dialog'
import { checkAuthor } from '@/utils/uniapi'
export default {
  data() {
    return {}
  },
  methods: {},
  async onLoad(options) {
    if (options?.downloadUrl) {
      const _photos = await checkAuthor('scope.writePhotosAlbum')

      if (_photos !== 1) {
        Toast('相册权限获取失败')
        await asyncdDelay(300)
        this.$back()
        return
      }
      uni.downloadFile({
        url: decodeURIComponent(options.downloadUrl),
        success: (res) => {
          uni.hideLoading()
          uni.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: async () => {
              Toast('已保存至相册')
              await asyncdDelay(300)
              this.$back()
            }
          })
        },
        fail: async (error) => {
          console.error(error)
          uni.hideLoading()
          Toast('图片下载失败')
          await asyncdDelay(300)
          this.$back()
        }
      })
    } else {
      Toast('下载地址不存在')
      await asyncdDelay(300)
      this.$back()
    }
  }
}
</script>
<style lang="scss" scoped></style>
