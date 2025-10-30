<template>
  <view class="safe-padding-bottom detail-content op-text-center">跳转微信视频号...</view>
</template>
<script>
import { Toast } from '@/utils/dialog'

export default {
  onLoad(query) {
    const { finderUserName } = query
    wx.openChannelsUserProfile({
      finderUserName: finderUserName,
      complete(res) {
        if (res?.errMsg.includes('cancel')) {
          Toast('已取消')
        } else if (res?.errMsg.includes('fail')) {
          Toast(`打开失败：${res?.errno} - ${res?.errMsg}`)
        }
      }
    })
  }
}
</script>
<style lang="scss" scoped></style>
