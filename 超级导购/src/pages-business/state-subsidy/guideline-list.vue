<template>
  <view class="guideline-list">
    <view v-for="(item, index) in list" :key="index" class="guideline-item op-flex" @click="toDetail(item)">
      <view class="guideline-item__img">
        <sl-image-custom width="100%" height="100%" :src="handlePath(item.coverImage, 400)"></sl-image-custom>
      </view>
      <view class="guideline-item__info">
        <view class="guideline-item__title">{{ item.title }}</view>
        <view class="guideline-item__time">更新时间：{{ formatDate(item.lastUpdateDt, 'yyyy年MM月dd日') }}</view>
      </view>
    </view>
    <u-empty v-if="!loading && !list.length" mode="list" text="暂无数据" :icon="emptyImg"></u-empty>
  </view>
</template>
<script>
import { EMPTY_LIST_IMG } from '@/utils/_var'
import { handlePath, formatDate } from '@/utils/tools'

export default {
  data() {
    return {
      emptyImg: EMPTY_LIST_IMG,
      list: [],
      loading: false,
      pageQuery: {}
    }
  },
  methods: {
    handlePath,
    formatDate,
    async getList() {
      this.loading = true
      const { status, data, message } = await this.$http('business/selectArticlePage', {
        articleStatus: 'published',
        catalogId: this.pageQuery.categoryId,
        pageNo: 1,
        pageSize: 50
      })
      this.loading = false
      if (!status) {
        return this.$Toast(message)
      }
      this.list = data.records
    },
    toDetail(item) {
      this.$jumpTo({
        name: 'gb-guideline-detail',
        params: {
          articleId: item?.id
        }
      })
    }
  },
  onLoad(query) {
    this.pageQuery = query
    this.getList()
  }
}
</script>
<style lang="scss" scoped>
.guideline-list {
  padding: 24rpx;
  .guideline-item {
    margin-bottom: 20rpx;
    padding: 20rpx;
    border-radius: 16rpx;
    background: #fff;
    &__img {
      width: 180rpx;
      height: 180rpx;
      background: #f5f5f5;
      border-radius: 16rpx;
      overflow: hidden;
    }
    &__info {
      margin-left: 24rpx;
    }
    &__title {
      margin-bottom: 24rpx;
      font-size: 34rpx;
      font-weight: 500;
      color: #333;
    }
    &__time {
      font-size: 24rpx;
      color: #666;
    }
  }
}
</style>
