<script>
import { deepClone } from '@/utils/tools'
import env from '@/utils/env'
export default {
  props: {
    item: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      salesLanguageList: []
    }
  },
  computed: {
    ids() {
      return this.salesLanguageList.map((lang) => {
        return lang.id
      })
    }
  },
  mounted() {
    this.salesLanguageList = this.item?.salesLanguageList.map((item) => {
      item.actionTypes = []
      item.praiseCount = 0
      return item
    })
    this.getPraise()
  },
  methods: {
    isPraise(lang) {
      return lang.actionTypes.includes('praise')
    },
    async praise(lang) {
      let api = 'business/saveBehavior'
      if (lang.actionTypes.includes('praise')) {
        api = 'business/cancelBehavior'
      }
      const { status, message } = await this.$http(api, {
        businessType: 'case_template_sales_language',
        appType: 'B',
        appCode: env.appCode,
        subAppCode: env.subAppCode,
        businessId: lang.id,
        actionType: 'praise'
      })
      if (!status) {
        this.$Toast(message || '操作失败')
        return
      }
      if (lang.actionTypes.includes('praise')) {
        lang.praiseCount -= 1
        lang.actionTypes = []
      } else {
        lang.praiseCount += 1
        lang.actionTypes = ['praise']
      }
    },
    copy(lang) {
      this.$copyText(lang.content)
    },
    jumpToDetail(lang) {
      console.log(lang)
      uni.setStorageSync('SalesLanguage', lang)
      this.$jumpTo({
        name: 'sales-language-detail'
      })
    },
    async getPraise() {
      const { status, data, message } = await this.$http('business/queryCounterByList', {
        businessIdList: this.ids,
        businessType: 'case_template_sales_language'
      })
      if (!status) {
        this.$Toast(message || '获取失败')
        return
      }
      if (!data || !data.length) {
        return
      }
      const list = deepClone(this.salesLanguageList)
      list.forEach((lang) => {
        data.forEach((item) => {
          if (lang.id === item.businessId) {
            lang.praiseCount = item.praiseCount
            lang.actionTypes = item.actionTypes
          }
        })
      })
      this.$set(this, 'salesLanguageList', list)
    }
  }
}
</script>

<template>
  <view class="sales-language" v-if="salesLanguageList.length">
    <view class="sales-language-li" v-for="(lang, index) in salesLanguageList" :key="index" @click="jumpToDetail(lang)">
      <view class="li-title">{{ lang.title }}</view>
      <view class="li-desc">{{ lang.content }}</view>
      <view class="li-other">
        <view class="li-other-item" @click.stop="praise(lang)">
          <sl-icon :name="isPraise(lang) ? 'yidianzan' : 'dianzan'" :color="isPraise(lang) ? '#4378ff' : '#666'" size="28rpx"></sl-icon>
          <view class="li-other-item-text">{{ lang.praiseCount || 0 }}</view>
        </view>
        <view class="li-other-item li-other-item-copy" @click.stop="copy(lang)">
          <sl-icon name="fuzhi1" color="#4378ff" size="28rpx"></sl-icon>
          <view class="li-other-item-text">复制</view>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.sales-language {
  .sales-language-li {
    box-shadow: 0 0 12rpx 0 #bbbbbb80;
    border-radius: 16rpx;
    padding: 24rpx;
    margin-bottom: 24rpx;
    .li-title {
      font-weight: 600;
      font-size: 32rpx;
      color: #333333;
      margin-bottom: 12rpx;
    }
    .li-desc {
      font-weight: 400;
      font-size: 26rpx;
      color: #333333;
      line-height: 42rpx;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      overflow: hidden;
    }
    .li-other {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 20rpx;
      .li-other-item {
        display: flex;
        align-items: center;
        font-weight: 400;
        font-size: 28rpx;
        color: #666;
      }
      .li-other-item-copy {
        color: #4378ff;
      }
      .li-other-item-text {
        margin-left: 10rpx;
      }
    }
  }
}
</style>
