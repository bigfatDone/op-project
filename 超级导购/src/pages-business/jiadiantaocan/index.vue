<template>
  <view class="pages__jiadiantaocan op-flex op-flex-column">
    <sl-navbar></sl-navbar>
    <view class="jiadiantaocan__content">
      <view class="jiadiantaocan__content-group" v-for="(item, index) in dataList" :key="index" @click="goToPage(item)">
        <view>
          <sl-image-custom
            :lazyLoad="true"
            :showError="false"
            :showLoading="false"
            :src="handlePath(item.picture)"
            bgColor="transparent"
            width="100%"
            radius="12rpx"
            mode="widthFix"
          ></sl-image-custom>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath, btnCollector } from '@/utils/tools'
import env from '@/utils/env'

export default {
  data() {
    return {
      params: {
        keyWord: '',
        categoryIds: '',
        orderBy: 'orderNo',
        desc: true,
        tags: [],
        pageNo: 1,
        pageSize: 10
      },
      // 家配套餐
      jiapeitaocan: {},
      dataList: []
    }
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePath(path, size)
    },
    // 获取家配套餐目录结构
    async getCatalogList() {
      const catalogId = {
        UAT: '911243729993109504',
        PRO: '910248301995278341'
      }
      try {
        const { status, data, message } = await this.$http(
          'business/getTreeByRootId',
          {
            id: catalogId[env.nodeEnvType]
          },
          { loading: '正在加载套餐' }
        )
        if (!status) {
          this.$Toast(message || '套餐目录获取失败')
          return
        }
        this.jiapeitaocan = data || {}
        this.dataList = data?.children || []
      } catch (error) {
        throw new Error(error)
      }
    },
    // 点击右侧内容列表
    goToPage(item = {}) {
      btnCollector(`sale-tool-new-product-book-list-click`)
      this.$jumpTo({
        name: 'jiadiantaocan-list',
        params: {
          articleId: '',
          categoryId: item?.id,
          title: item?.name
        }
      })
    }
  },
  async onLoad() {
    this.getCatalogList()
  }
}
</script>
<style lang="scss" scoped>
.pages__jiadiantaocan {
  .jiadiantaocan__content {
    padding: 24rpx;
    .jiadiantaocan__content-group {
      margin-bottom: 24rpx;
    }
  }
}
</style>
