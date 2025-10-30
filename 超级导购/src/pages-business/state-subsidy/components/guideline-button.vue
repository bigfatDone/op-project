<template>
  <view v-if="guidelineList.length" class="guideline" @click="toGuidelineDetail">操作指引</view>
</template>

<script>
export default {
  name: 'GuidelineButton',
  props: {
    manualCatalogId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      guidelineList: []
    }
  },
  watch: {
    manualCatalogId(val) {
      this.getGuideline(val)
    }
  },
  mounted() {
    this.manualCatalogId && this.getGuideline(this.manualCatalogId)
  },
  methods: {
    // 获取操作指引
    async getGuideline(id) {
      if (!id) {
        return
      }
      const { status, data, message } = await this.$http(
        'business/selectArticlePage',
        {
          articleStatus: 'published',
          catalogId: id
        },
        { hasToast: false }
      )
      if (!status) {
        this.$Toast(message || '活动操作指引获取失败，请稍候重试')
        return
      }
      this.guidelineList = data.records
    },
    toGuidelineDetail() {
      if (!this.guidelineList.length) {
        return
      }
      if (this.guidelineList.length > 1) {
        this.$jumpTo({
          name: 'gb-guideline-list',
          params: {
            categoryId: this.manualCatalogId
          }
        })
      } else {
        this.$jumpTo({
          name: 'gb-guideline-detail',
          params: {
            articleId: this.guidelineList[0]?.id
          }
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.guideline {
  position: absolute;
  top: 16rpx;
  right: 0;
  z-index: 10;
  padding: 12rpx 24rpx;
  font-size: 24rpx;
  color: #fff;
  background-image: linear-gradient(0deg, #4378ff 0%, #17aaff 100%);
  box-shadow: 0 2px 4px 0 #00000033;
  border-top-left-radius: 40rpx;
  border-bottom-left-radius: 40rpx;
}
</style>
