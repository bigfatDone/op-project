<template>
  <div class="wrap">
    <image
      class="bg-img"
      :src="handlePath(`oppeinAI/32lovehome/promotionTools/follow/follow-qrcode-bg.png`)"
      mode="widthFix"
      style="width: 750rpx; height: 1624rpx"
      :show-menu-by-longpress="true"
    ></image>
  </div>
</template>

<script>
import { request } from '@/services'
import { H5_APPID } from '@/utils/_var'
import env from '@/utils/env'
import { handlePath } from '@/utils/tools'

export default {
  data() {
    return {
      query: {}
    }
  },
  onLoad(query) {
    this.query = query
  },
  onShow() {
    setTimeout(() => {
      this.isSubscribe()
    }, 1000)
  },
  methods: {
    handlePath,
    async isSubscribe() {
      const { status, data } = await request('activity/isSubscribe', {
        userId: this.query.userId,
        appid: H5_APPID[env.nodeEnvType]
      })
      if (status && data === 'Subscribe') {
        // 进入系统
        uni.redirectTo({ url: '/pages-activity/home/index' })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.wrap {
  position: relative;
  width: 100%;
  height: 100vh;

  .bg-img {
    width: 100%;
    height: 100%;
  }
}
</style>
