<template>
  <view>
    <view class="package-list-tabs">
      <sl-u-tabs
        :list="catalogList"
        lineWidth="40"
        line-height="2"
        lineColor="#4378ff"
        :activeStyle="{
          color: '#4378ff',
          fontWeight: '600'
        }"
        :inactiveStyle="{
          color: '#333',
          fontWeight: '400'
        }"
        itemStyle="height: 94rpx;"
        :scrollable="false"
        :current="curCatalogIndex"
        @change="changeTabs"
      ></sl-u-tabs>
    </view>
    <view id="caseScrollList">
      <scroll-view :style="scrollStyle" scroll-y>
        <view v-if="curCatalogName === '套餐配置'">
          <PackageItem
            v-for="(item, index) in articleList"
            :key="index"
            :item="item"
            :imgRadius="0"
            width="702rpx"
            height="527rpx"
            mode="aspectFill"
            :customClick="true"
            @clickItem="toDetail(item)"
          ></PackageItem>
        </view>

        <sl-waterfall v-else-if="curCatalogName === '套餐案例'" :list="articleList" ref="opWaterfallRef">
          <template #left="{ leftList }">
            <view v-for="(leftItem, leftIndex) in leftList" :key="leftIndex">
              <PackageItem :item="leftItem" :imgRadius="0" :customClick="true" @clickItem="toDetail(leftItem)"></PackageItem>
            </view>
          </template>
          <template #right="{ rightList }">
            <view v-for="(rightItem, rightIndex) in rightList" :key="rightIndex">
              <PackageItem :item="rightItem" :imgRadius="0" :customClick="true" @clickItem="toDetail(rightItem)"></PackageItem>
            </view>
          </template>
        </sl-waterfall>

        <template v-if="curCatalogName === '配套产品'">
          <view v-for="catalogItem in curCatalogChildren" :key="catalogItem.id" class="catalog-box">
            <view class="catalog-name">{{ catalogItem.name }}</view>
            <view class="product-box op-flex op-flex-wrap">
              <view v-for="item in catalogItem.articleList" :key="item.id" class="product-item">
                <CaseItem :item="item" pageType="hotpackage-product"></CaseItem>
              </view>
            </view>
          </view>
        </template>

        <!-- 滚动列表loadmore状态 -->
        <view class="op-p-y-10" :style="{ 'background-color': 'transparent' }">
          <u-loadmore
            v-if="loading === 'loading' || (loading !== 'loading' && articleLength)"
            :status="loading"
            loading-text="努力加载中"
            loadmore-text="轻轻上拉"
            nomore-text="我是有底线的"
            bgColor="transparent"
          />
          <u-empty
            v-else-if="!articleLength && loading === 'nomore'"
            mode="list"
            :text="emptyText"
            icon="https://mtdsosscdn.oppein.com/empty/list.png"
          ></u-empty>
        </view>
      </scroll-view>
    </view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { setPageTitle } from '@/utils/uniapi'
import PackageItem from '../family-picture-book/components/package-item.vue'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import { objectToStyle } from '@/utils/tools'

export default {
  components: { PackageItem, CaseItem },
  data() {
    return {
      loading: '',
      scrollHeight: 'calc(100vh)',
      catalogList: [],
      curCatalogIndex: 0,
      curCatalogId: '',
      articleParams: {
        articleStatus: 'published',
        searchType: 'mtds_superguide',
        sortList: [
          {
            col: 'publish_dt',
            desc: true
          }
        ],
        wechatContent: '',
        tagBrandList: [],
        tagCategoryList: [],
        pageNo: 1,
        pageSize: 10,
        catalogIdList: [],
        catalogId: '',
        tagList: []
      },
      articleList: [],
      total: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    curCatalogName() {
      return this.catalogList?.[this.curCatalogIndex]?.name || ''
    },
    curCatalogChildren() {
      let list = this.catalogList?.[this.curCatalogIndex]?.children || []
      list = list.filter((item) => item.articleList && item.articleList.length)
      return list
    },
    scrollStyle() {
      return objectToStyle({
        height: this.scrollHeight
      })
    },
    articleLength() {
      return this.curCatalogName === '配套产品' ? this.curCatalogChildren.length : this.articleList.length
    }
  },
  methods: {
    // 获取分类目录
    async getCatalog(catalogId) {
      const { status, data, message } = await this.$http('business/selectCatalogTreePerm', {
        id: catalogId,
        hostUserId: this.userInfo?.id
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
      }
      this.catalogList = data?.children || []
      this.curCatalogId = this.catalogList?.[this.curCatalogIndex]?.id
      this.getArticleList()
    },
    async changeTabs(item) {
      if (this.curCatalogIndex === item.index) {
        return
      }
      this.curCatalogIndex = item.index
      this.curCatalogId = this.catalogList?.[this.curCatalogIndex]?.id
      if (item?.name === '配套产品') {
        const catalogClildren = this.catalogList?.[this.curCatalogIndex]?.children || []
        this.loading = 'loading'
        for (let i = 0; i < catalogClildren.length; i++) {
          this.$set(catalogClildren[i], 'articleList', await this.getArticleListByCatalogId(catalogClildren[i].id))
        }
        this.loading = 'nomore'
      } else {
        this.getArticleList()
      }
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = `calc(100vh - ${caseScrollList.top}px)`
    },
    async getArticleList(pageNo = 1) {
      if (this.loading === 'loading') {
        return
      }
      if (!this.curCatalogId) {
        return
      }
      if (pageNo === 1) {
        this.articleList = []
      }
      this.loading = 'loading'
      this.articleParams.catalogId = this.curCatalogId
      this.articleParams.pageNo = pageNo
      const { status, data, message } = await this.$http('business/selectArticlePage', this.articleParams)
      if (!status) {
        this.$Toast(message || '内容获取失败')
        return
      }
      const records = data?.records || []
      records.forEach((item) => {
        item.name = item.title
      })
      this.articleList = pageNo === 1 ? records : this.articleList.concat(records)
      this.total = data?.total || 0
      this.loading = this.articleList.length < this.total ? 'loadmore' : 'nomore'
    },
    async getArticleListByCatalogId(categoryId) {
      const params = {
        categoryId,
        keyWord: '',
        orderBy: '',
        desc: true,
        pageSize: 99,
        pageNo: 1,
        tags: []
      }
      if (!categoryId) {
        return []
      }
      const { status, data } = await this.$http('material/materialArticlePage', params)
      const records = data?.records || []
      const list = records.map((item) => {
        return {
          ...item,
          title: item.name,
          businessType: 'product',
          coverHeight: '260rpx'
        }
      })
      return list
    },
    toDetail(item) {
      if (this.curCatalogName === '套餐配置') {
        this.$jumpTo({ url: '/pages-common/mcs-detail/index', params: { articleId: item.id } })
      }
      if (this.curCatalogName === '套餐案例') {
        this.$jumpTo({
          name: 'case-info',
          params: { caseId: item.id, businessType: 'DESIGN_CASE', isShowRelation: true }
        })
      }
    }
  },

  async onLoad(query) {
    query?.title && setPageTitle(query.title)
    query.id && (await this.getCatalog(query.id))
    await this.getScrollHeight()
  }
}
</script>
<style lang="scss" scoped>
.package-list-tabs {
  margin-bottom: 24rpx;
  background: #fff;
}
#caseScrollList {
  /deep/ .package-item {
    margin: 0 24rpx 24rpx;
    padding: 0;

    &-title {
      padding: 24rpx;
    }
  }
}
.catalog-box {
  padding: 0 24rpx 24rpx;
  .catalog-name {
    padding-bottom: 24rpx;
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
  }
  .product-box {
    .product-item {
      width: calc(50% - 12rpx);
    }
    .product-item:nth-child(odd) {
      margin-right: 12rpx;
    }
    .product-item:nth-child(even) {
      margin-left: 12rpx;
    }
  }
}
</style>
