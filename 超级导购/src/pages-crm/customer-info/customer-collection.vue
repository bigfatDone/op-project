<template>
  <!-- 互动雷达-客户收藏 -->
  <div class="op-height-100">
    <u-tabs
      :list="tabsList"
      :itemStyle="{ height: '44px', backgroundColor: '#ffffff' }"
      :current="tabsKey"
      :scrollable="false"
      @change="tabsEmit"
      lineColor="#3c5efe"
    ></u-tabs>
    <sl-scroll-list ref="scrollList" :list="dataList" :total="total" :loading="loading" @reachBottom="reachBottom" :maxCount="100">
      <template slot="content" v-if="dataList.length">
        <div
          class="design-panel op-bg-fff op-p-lg op-m-x-lg op-m-y-lg op-flex-y-center"
          v-for="item in dataList"
          :key="item.id"
          @click="gotoDetail(item)"
        >
          <div class="picture op-m-r-lg">
            <sl-image-custom
              width="240rpx"
              height="180rpx"
              mode="aspectFit"
              :src="handlePath(item.image || item.imgUrl, 720)"
              radius="8rpx"
            ></sl-image-custom>
          </div>
          <div class="info-panel op-flex-1">
            <div class="title op-nowrap-2 op-m-b-sm">{{ item.businessName || item.displayName }}</div>
            <div class="desc">{{ tabsKey === 0 ? '收藏' : '点赞' }}时间：{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm:ss') }}</div>
          </div>
        </div>
      </template>
    </sl-scroll-list>
  </div>
</template>
<script>
import { btnCollector } from '@/utils/tools'
import { mapGetters } from 'vuex'
import { handleCopy } from '@/utils/uniapi'
import { formatDate, handlePath } from '@/utils/tools'
export default {
  data() {
    return {
      isLoadEnd: false,
      params: {
        customerId: '',
        pageSize: 20,
        pageNo: 1
      },
      dataList: [],
      total: 0,
      loading: '',
      tabsKey: 0,
      tabsList: [
        {
          name: '客户收藏',
          value: 'collect'
        },
        {
          name: '客户点赞',
          value: 'like'
        }
      ]
    }
  },
  computed: {
    ...mapGetters(['customerInfo']),
    serviceNoInfo() {
      return this.customerInfo ? this.customerInfo.serviceNoInfo : null
    }
  },
  methods: {
    handleCopy,
    formatDate,
    handlePath,
    // tab切换
    tabsEmit(item) {
      this.tabsKey = item.index
      this.params.pageNo = 1
      this.getDataList()
    },
    async getDataList(pageNo = 1) {
      if (!this.params.customerId) {
        this.loading = 'error'
        return
      }
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        let res = null
        if (this.tabsKey === 0) {
          res = await this.$http('customer/getCustomerCollectionList', this.params)
        } else {
          const params = {
            actionType: 'PRAISE',
            creatorId: this.params.customerId,
            pageSize: this.params.pageSize,
            pageNo: this.params.pageNo
          }
          res = await this.$http('collection/getBehaviorPage', params)
        }

        const { status, data, message } = res

        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '互动轨迹列表获取失败')
          return
        }
        if (!data.records.length) {
          this.dataList = []
        } else {
          const list = data.records || []
          this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        }
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    reachBottom() {
      this.getDataList(this.params.pageNo + 1)
    },
    gotoDetail(item) {
      btnCollector('sales-tool-interactTrail-detail-enter')
      const _businessType = item?.businessType
      const _actionType = item?.actionType
      if (item.deleted === 1) {
        return this.$Toast('该内容已下架')
      } else if (['PRODUCT', 'product', 'oboni_applet_product', 'oboni_applet_style'].includes(_businessType)) {
        // 配套产品
        this.$jumpTo({
          name: 'material-good-things-detail',
          params: {
            articleId: item.businessId,
            categoryId: item.categoryId
          }
        })
      } else if (_businessType === 'CMS_CHUGUI_HUODONG') {
        // 橱柜活动
        this.$jumpTo({ name: 'activity-detail', params: { articleId: item.businessId, categoryId: item.categoryId } })
      } else if (_businessType === 'SALES_LANGUAGE') {
        // 话术
        this.$jumpTo({ name: 'wording-detail', params: { id: item.businessId } })
      } else if (
        ['COLLECT', 'PRAISE'].includes(_actionType) &&
        ['CASE', 'DESIGN_CASE', 'TEMPLATE_CASE', 'LOCAL_CASE', 'KN_CASE'].includes(_businessType)
      ) {
        // 案例 ps：此处KN_CASE有其他地方用到 必须增加限制条件。
        this.$jumpTo({
          name: 'case-info',
          params: { caseId: item.businessId, businessType: item.businessType }
        })
      } else if (item.jumpUrl?.indexOf('http') === 0) {
        // 跳转到h5
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(item.jumpUrl),
            title: '跳转'
          }
        })
      } else if (['pages/containers/jsonConfigDetail', 'mp-weixin://pages/containers/JsonConfigDetail'].includes(item.jumpUrl)) {
        this.$jumpTo({
          name: 'jsonConfigDetail',
          params: {
            id: item.businessId
          }
        })
      } else if (
        [
          'pages/customShow/customerShowArticle',
          'mp-weixin://pages/containers/CustomerShowArticle',
          'pages/ouboli/home/customerShow/Article'
        ].includes(item.jumpUrl)
      ) {
        this.$jumpTo({
          name: 'customerShowArticle',
          params: {
            id: item.businessId
          }
        })
      } else if (item.categoryId) {
        // 跳转到通用文章详情
        this.$jumpTo({
          name: 'mcs-article-detail',
          params: {
            articleId: item.businessId,
            categoryId: item.categoryId
          }
        })
      } else {
        this.$Toast('此内容暂未配置关联页面')
      }
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {
    await this.getDataList()
    uni.stopPullDownRefresh()
  },
  onLoad(query) {
    this.params.customerId = query.customerId
    this.tabsKey = query.tabsKey === 'like' ? 1 : 0
    this.getDataList()
    this.$nextTick(function () {
      this.$refs.scrollList.initScroll()
    })
  }
}
</script>
<style lang="scss" scoped>
.design-panel {
  border-radius: 16rpx;
  .picture {
    width: 240rpx;
    height: 180rpx;
    background: #cccccc;
    border-radius: 8rpx;
  }
  .title {
    word-break: break-all;
    font-size: 30rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 42rpx;
  }
  .desc {
    font-size: 22rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #666666;
    line-height: 30rpx;
  }
}
</style>
