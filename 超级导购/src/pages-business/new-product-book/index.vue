<template>
  <view class="pages__new-product-book op-flex op-flex-column">
    <sl-navbar></sl-navbar>
    <view class="book__head" v-if="newProductBook.picture">
      <sl-image-custom
        :lazyLoad="true"
        :showError="false"
        :showLoading="false"
        :src="handlePath(newProductBook.picture)"
        bgColor="transparent"
        width="100%"
        mode="widthFix"
      ></sl-image-custom>
    </view>
    <view class="book__content">
      <view
        class="book__content-group op-flex-xy-center op-flex-wrap"
        v-for="(item, index) in bookList"
        :key="index"
        @click="goToPage(item)"
      >
        <view class="group__bg">
          <sl-image-custom :src="handlePath(pictureFrame)" bgColor="transparent" width="100%" mode="widthFix"></sl-image-custom>
        </view>
        <view class="group__book-image">
          <sl-image-custom
            :lazyLoad="true"
            :showError="false"
            :showLoading="false"
            :src="handlePath(item.picture)"
            bgColor="transparent"
            width="100%"
            mode="widthFix"
          ></sl-image-custom>
        </view>
        <view class="group__book-name">{{ item.name }}</view>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath, btnCollector } from '@/utils/tools'
import { mapGetters } from 'vuex'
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
      pictureFrame: '/MTDS/sale-tool-frontend/images/pages-business/new-product-book/picture-frame.png',
      // 新品画册
      newProductBook: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 画册list
    bookList() {
      return this.newProductBook?.children || []
    }
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePath(path, size)
    },
    // 获取新品画册目录结构
    async getCatalogList() {
      if (!this.userInfo?.id) {
        return
      }
      const catalogId = {
        UAT: '904329006542393344',
        PRO: '904329006542393344'
      }
      const { status, data, message } = await this.$http(
        'business/selectCatalogTreePerm',
        {
          id: catalogId[env.nodeEnvType],
          hostUserId: this.userInfo?.id || ''
        },
        { loading: '正在加载画册' }
      )
      if (!status) {
        this.$Toast(message || '目录获取失败')
        return
      }
      this.newProductBook = data || {}
      this.dataList = data?.children || []
    },
    // 点击右侧内容列表
    goToPage(item = {}) {
      btnCollector(`sale-tool-new-product-book-list-click`)
      this.$jumpTo({
        name: 'new-product-book-list',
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
<style>
page {
  background: #241a16;
}
</style>
<style lang="scss" scoped>
.pages__new-product-book {
  .book__content {
    padding-top: 58rpx;
    padding-bottom: 58rpx;
  }
  .book__content-group {
    position: relative;
    .group__bg {
      width: calc(100% - 48rpx);
    }
    .group__book-name {
      font-size: 36rpx;
      font-weight: 400;
      text-align: center;
      color: #ffffff;
      line-height: 1;
      padding: 10rpx 0 30rpx;
    }
    .group__book-image {
      position: absolute;
      left: 85rpx;
      right: 90rpx;
      top: 19rpx;
      box-shadow: 0 3rpx 6rpx 0 #00000059;
    }
  }
}
</style>
