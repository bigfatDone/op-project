<template>
  <!-- 滚动列表 -->
  <scroll-view :style="scrollStyle" scroll-y @scrolltolower="scrolltolower">
    <!-- 滚动列表内容 -->
    <view class="op-case-content op-p-lg" v-if="dataList.length">
      <view
        class="package-item"
        v-for="(item, index) in dataList"
        :key="index"
        @click="hanaleItem(item)"
        :class="{ 'op-m-t-lg': index > 0 }"
      >
        <view class="package-item-title">
          {{ item.name }}&nbsp;&nbsp;
          <span class="package-item-sub-title">[{{ getCustomPageName(item) }}]</span>
        </view>
        <view class="package-item-last-updator op-m-t-10">
          最后修改人：
          <span class="text-536dfe">{{ item.lastUpdator }}</span>
        </view>
        <view class="package-item-status op-m-t-10">
          状态：
          <span :class="item.status">{{ getStatus(item.status) }}</span>
        </view>
      </view>
    </view>
    <view>
      <!-- 滚动列表loadmore状态 -->
      <view class="op-p-y-10" :style="{ 'background-color': 'transparent' }">
        <u-loadmore
          v-if="loading === 'loading' || (loading !== 'loading' && dataList.length)"
          :status="loading"
          loading-text="努力加载中"
          loadmore-text="轻轻上拉"
          nomore-text="我是有底线的"
          bgColor="transparent"
        />
        <view v-else-if="dataList.length > 0 && dataList.length < 10"></view>
        <u-empty
          v-else-if="!dataList.length && loading === 'nomore'"
          mode="list"
          text="暂时没有数据"
          icon="https://mtdsosscdn.oppein.com/empty/list.png"
        ></u-empty>
      </view>
    </view>
    <slot name="bottom"></slot>
  </scroll-view>
</template>

<script>
import { objectToStyle } from '@/utils/tools.js'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
export default {
  data() {
    return {
      loading: 'loadmore',
      current: 0,
      total: 0,
      dataList: [],
      DEFAULT_NO_DATA_IMAGE,
      params: {
        pageNo: 1,
        pageSize: 10,
        searchText: null,
        type: 'discovery_page',
        status: null
      }
    }
  },
  computed: {
    scrollStyle() {
      return objectToStyle({
        height: '100vh',
        boxSizing: 'border-box',
        backgroundColor: '#F1F3F5'
      })
    }
  },
  methods: {
    scrolltolower() {
      if (this.dataList.length < this.total) {
        this.getPageList(this.params.pageNo + 1)
      }
    },
    hanaleItem(item) {
      const brand = (item?.brandList || [])[0] || ''
      const belongClassify = (item?.belongClassifyList || [])[0] || ''
      const status = item?.status || ''
      this.$jumpTo({
        name: 'custom-page-inside-detail',
        params: {
          pageType: item.pageType,
          brand: brand,
          belongClassify: belongClassify,
          status
        }
      })
    },
    getCustomPageName(item) {
      const brandName = (item?.brandNameList || [])[0]
      const belongClassifyName = (item?.belongClassifyNameList || [])[0]
      return `${(brandName ? brandName : '') + (belongClassifyName ? ' - ' + belongClassifyName : '')}`
    },
    getStatus(type) {
      switch (type) {
        case 'draft':
          return '草稿'
        case 'put_on_shelves':
          return '上架'
        case 'pull_off_shelves':
          return '下架'
        default:
          return '未知'
      }
    },
    async getPageList(pageNo, pageType = '') {
      if (pageNo === 1) {
        this.dataList = []
      }
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageNo = pageNo
      pageType && (this.params.type = pageType)
      const { status, data } = await this.$http('pricePackage/getCustomPageList', this.params, { hasToast: true })
      if (!status) {
        this.loading = 'nomore'
        return
      }
      const list = data.records || []
      this.total = data?.total || 0
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    }
  },
  onLoad(query) {
    this.getPageList('1', query?.pageType)
  }
}
</script>

<style lang="scss" scoped>
.text-536dfe {
  color: #536dfe;
}
.package-item {
  padding: 24rpx;
  background-color: #fff;
  border-radius: 16rpx;
}
.package-item-title {
  font-weight: 500;
  font-size: 32rpx;
  color: #333333;
}
.package-item-sub-title {
  font-weight: 400;
  font-size: 28rpx;
  color: #666666;
}
.package-item-last-updator {
  font-weight: 400;
  font-size: 28rpx;
  color: #666666;
}
.package-item-status {
  font-weight: 400;
  font-size: 28rpx;
  color: #666666;
  .draft {
    color: #666666;
  }
  .put_on_shelves {
    color: #67c23a;
  }
  .pull_off_shelves {
    color: #f56c6c;
  }
}
.empty-data {
  font-size: 28rpx;
  color: #333;
  padding: 20rpx;
}
</style>
