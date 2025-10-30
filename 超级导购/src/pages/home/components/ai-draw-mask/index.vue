<template>
  <div v-if="isShow" class="guidance-mask op-flex-xy-center" @click="onClickMaskOutside">
    <div @click.stop="onClickMask" class="mask-content">
      <sl-image-custom
        src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/guidance/0-1.png"
        width="580rpx"
        height="678rpx"
        bgColor="transparent"
        mode="aspectFit"
      ></sl-image-custom>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
export default {
  data() {
    return {
      loading: false,
      show: false
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 是否已登录
    isLogined() {
      return this.userInfo ? this.userInfo.id : undefined
    },
    isShow() {
      return this.isLogined && this.show
    }
  },
  watch: {
    isLogined(value) {
      // console.log('isLogined changed', value, new Date())
      if (value) {
        this.getActionIsExist()
      }
    }
  },
  mounted() {
    this.isLogined && this.getActionIsExist()
  },
  methods: {
    // 获取当前手机号用户是否已使用ai绘图
    async getActionIsExist() {
      const { status, data } = await this.$http('home/getOperation', {
        operateType: 'view',
        businessType: 'ai-drawing',
        businessCode: 'home-guidance',
        mainUserId: this.userInfo.mainUserId
      })
      if (status) {
        this.show = !data
      }
      if (this.show) {
        uni.$once('ai-drawing-guidance-end', () => {
          this.show = false
        })
      }
    },
    onClickMaskOutside() {
      // 测试环境可以点击mask直接关闭，生产环境不允许直接关闭
      if (env.nodeEnvType === 'PRO') {
        return
      }
      this.show = false
    },
    onClickMask() {
      if (this.loading) {
        return
      }
      this.loading = true
      setTimeout(() => {
        this.loading = false
      }, 3000)
      this.$jumpTo({
        name: 'ai-drawing',
        params: { guidance: 'yes' }
      })
    }
  }
}
</script>
<style lang="scss">
.guidance-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 99999;
  background: rgba(0, 0, 0, 0.5);
}
</style>
