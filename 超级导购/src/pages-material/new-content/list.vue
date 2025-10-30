<template>
  <view class="page-wrap">
    <sl-navbar :title="pageTitle"></sl-navbar>
    <!-- 上新模块 -->
    <template v-if="pageType === 'module'">
      <NewContent></NewContent>
    </template>
    <view v-else class="case-box">
      <!-- 套餐案例上新 -->
      <template v-if="pageType === 'service_tool'">
        <PackageItem
          v-for="(item, index) in list"
          :key="index"
          :item="item"
          :imgRadius="0"
          :customClick="true"
          @clickItem="toPackDetail"
        ></PackageItem>
      </template>
      <template v-else>
        <sl-waterfall :list="list" ref="opWaterfallRef">
          <template #left="{ leftList }">
            <view v-for="(leftItem, leftIndex) in leftList" :key="leftIndex">
              <CaseItem :item="leftItem" pageType="new-content"></CaseItem>
            </view>
          </template>
          <template #right="{ rightList }">
            <view v-for="(rightItem, rightIndex) in rightList" :key="rightIndex">
              <CaseItem :item="rightItem" pageType="new-content"></CaseItem>
            </view>
          </template>
        </sl-waterfall>
      </template>
      <template v-if="!list.length">
        <u-empty mode="list" text="暂无内容上新" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        <view class="more-btn">
          <u-button size="small" @click="toMore">查看更多</u-button>
        </view>
      </template>
    </view>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import PackageItem from '../family-picture-book/components/package-item.vue'
import NewContent from './components/new-content/index.vue'

export default {
  components: {
    CaseItem,
    PackageItem,
    NewContent
  },
  data() {
    return {
      list: [],
      pageType: 'module',
      query: {}
    }
  },
  computed: {
    pageTitle() {
      const pageTitleMap = {
        module: '内容上新',
        case: '案例上新',
        product: '配套产品上新',
        certificate_related: '证书上新',
        service_tool: '套餐案例上新'
      }
      return pageTitleMap[this.pageType]
    }
  },
  onLoad(query) {
    this.query = query
    this.pageType = query.moduleCode
    if (query?.id) {
      this.getList()
    }
  },
  methods: {
    update() {
      this.$refs.opWaterfallRef.update()
    },
    async getList() {
      const { status, data, message } = await this.$http('material/getArticleActivityListById', {
        // articleActivityId: '1046024788227579906'
        articleActivityId: this.query.id
      })
      if (!status) {
        this.$Toast(message || '获取数据失败')
        return
      }
      this.pageType = data.moduleCode
      data.articleList.forEach((item) => {
        item.coverImg = handlePath(item.coverImage)
        item.categoryId = item.catalogId
        if (this.pageType === 'case') {
          item.businessType = 'DESIGN_CASE'
          item.createDataSource = ''
          const tagFilter = {}
          item.tagList.forEach((item) => {
            if (!tagFilter[item.parentTagCode]) {
              tagFilter[item.parentTagCode] = {
                code: item.parentTagCode,
                tags: [
                  {
                    code: item.tagCode,
                    name: item.tagValue,
                    typeCode: item.parentTagCode
                  }
                ]
              }
            } else {
              tagFilter[item.parentTagCode].tags.push({ code: item.tagCode, name: item.tagValue, typeCode: item.parentTagCode })
            }
          })
          item.tagTypes = Object.values(tagFilter)
        }
        if (this.pageType === 'product') {
          item.createDataSource = ''
          item.businessType = this.pageType
        }
        if (this.pageType === 'certificate_related') {
          item.businessType = this.pageType
        }
        if (this.pageType === 'service_tool') {
          item.name = item.title
        }
      })
      this.list = data.articleList
    },
    toPackDetail(item) {
      this.$jumpTo({
        name: 'mcs-article-detail',
        params: {
          articleId: item.id,
          categoryId: item.catalogId
        }
      })
    },
    toMore() {
      const routeNameMap = {
        case: 'tuijiananli',
        product: 'scenarioization-product',
        certificate_related: 'brand-strength',
        service_tool: 'hot-package'
      }
      this.$jumpTo({
        name: routeNameMap[this.pageType],
        type: 'redirectTo'
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.page-wrap {
  padding: 24rpx 0;
  .case-box {
    padding: 0 24rpx;
  }
  .more-btn {
    margin: 20rpx auto 0;
    width: 200rpx;
  }
}
</style>
