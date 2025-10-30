<template>
  <div class="module-wrap">
    <ContentCard v-if="displayList.length" :title="title">
      <div class="tool-box" slot="body">
        <u-grid :col="3" :border="false">
          <u-grid-item v-for="(item, index) in displayList" :key="index">
            <div v-if="item.show" class="tool-item" @click="handleClick(item)" :style="{ background: item.background }">
              <image class="tool-img" :src="imgAddr + item.icon" mode="heightFix"></image>
              {{ item.name }}
            </div>
          </u-grid-item>
        </u-grid>
      </div>
    </ContentCard>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
import ContentCard from './ContentCard.vue'
import { Toast, Alert } from '@/utils/dialog'

export default {
  components: {
    ContentCard
  },
  props: {
    menuList: {
      type: Array,
      default: () => []
    },
    title: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      imgAddr: env.ossCdnUrl + '/oppeinAI/32lovehome/promotionTools/brand/'
    }
  },
  computed: {
    ...mapGetters(['systemInfo', 'userInfo', 'activityUser', 'activityInfo']),
    displayList() {
      return this.menuList.filter((item) => item.show)
    }
  },
  methods: {
    handleClick(item) {
      if (item.path) {
        this.$jumpTo({ name: item.path, params: item.params || {} })
      }
      // 扫码核销
      if (item.type === 'scanCheck') {
        this.scanCode()
      }
    },
    scanCode() {
      wx.scanCode({
        success: async (codeInfo) => {
          console.log(codeInfo, 'wx.scanCode')
          const result = codeInfo.result ? JSON.parse(codeInfo.result) : null
          if (!result) {
            return Toast('核销码无效！')
          }
          const params = {
            agentUserAccountId: this.activityUser.userActivityAccount.id,
            orderItemId: result.id,
            activityCardId: result.activityCardId || '',
            verifyProof: result.verifyProof || null
          }
          const { status, message } = await this.$http('activity/setVerification', params)
          if (!status) {
            return Alert(message)
          }
          Alert('核销成功')
        },
        fail: () => {}
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.module-wrap {
  margin-bottom: 30rpx;
}
.tool-box {
  margin: 0 -18rpx -24rpx;
}
.tool-item {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  width: 188rpx;
  height: 188rpx;
  font-size: 28rpx;
  margin: 30rpx 0;
  background: #f5f3ff;
  border-radius: 17rpx;
  .tool-img {
    margin-bottom: 30rpx;
    height: 56rpx;
  }
}
</style>
