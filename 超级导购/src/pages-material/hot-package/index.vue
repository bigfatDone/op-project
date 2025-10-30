<template>
  <view>
    <view class="package-list-tabs">
      <sl-u-tabs
        :list="tabsList"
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
        :current="curTab"
        @change="changeTabs"
      ></sl-u-tabs>
    </view>
    <view class="package-list-tags" v-if="catalogList.length">
      <u-scroll-list :indicator="false">
        <view
          class="market-classify-menu-item"
          v-for="(item, index) in catalogList"
          :key="index"
          :class="{ active: index === curCatalogIndex }"
          @click="changeTags(index)"
        >
          {{ item.name }}
        </view>
      </u-scroll-list>
    </view>
    <view id="caseScrollList">
      <scroll-view :style="scrollStyle" scroll-y>
        <!-- 滚动列表内容 -->
        <view class="package-list-content" v-if="curCatalogChildren.length">
          <PackageItem
            v-for="(item, index) in curCatalogChildren"
            :key="index"
            :item="item"
            :imgRadius="0"
            :customClick="true"
            @clickItem="hanaleItem(item)"
          ></PackageItem>
        </view>
      </scroll-view>
    </view>
    <sl-b-charging-mask></sl-b-charging-mask>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
import { objectToStyle, isJSON } from '@/utils/tools.js'
import PackageItem from '../family-picture-book/components/package-item.vue'

export default {
  components: { PackageItem },
  data() {
    return {
      loading: 'nomore',
      scrollHeight: 'calc(100vh)',
      tabsList: [
        {
          name: '热销套餐',
          value: 'hot'
        },
        {
          name: '智慧套餐',
          value: 'agent'
        }
      ],
      curTab: 0,
      catalogList: [],
      curCatalogIndex: 0,
      pageQuery: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    scrollStyle() {
      return objectToStyle({
        height: this.scrollHeight
      })
    },
    curCatalogChildren() {
      const list = this.catalogList?.[this.curCatalogIndex]?.children || []
      list.map((item) => {
        item.coverImage = item.picture
      })
      return list
    },
    // 是否已登录
    isLogined() {
      return this.userInfo?.id
    }
  },
  watch: {
    isLogined: {
      immediate: true,
      deep: true,
      handler: async function (value) {
        if (value) {
          this.getCatalog()
        }
      }
    }
  },
  methods: {
    // 获取分类目录
    async getCatalog() {
      // mcs - 超级导购大屏 - 热销套餐
      const catalogIds = {
        // UAT: '2026201737931567108',
        // PRO: '2026201737931567108'
        UAT: '1026201737931567108',
        PRO: '1026201737931567108'
      }
      const { status, data, message } = await this.$http('business/selectCatalogTreePerm', {
        id: catalogIds[env.nodeEnvType],
        hostUserId: this.userInfo?.id
      })
      if (!status) {
        this.$Toast(message || '热销套餐数据异常')
      }
      this.catalogList = data?.children || []
      if (this.pageQuery?.catalog) {
        const catalogIndex = this.catalogList.findIndex((item) => {
          const _expandInfo = isJSON(item?.expandInfo) ? JSON.parse(item?.expandInfo || '{}') : {}
          return _expandInfo?.catalog === this.pageQuery?.catalog
        })
        this.curCatalogIndex = catalogIndex > -1 ? catalogIndex : 0
      }
    },
    changeTabs(item) {
      this.curTab = item.index
      if (item.index) {
        this.$jumpTo({
          name: 'marketing-package'
        })
        setTimeout(() => {
          this.curTab = 0
        }, 1000)
      }
    },
    changeTags(index) {
      this.curCatalogIndex = index
    },
    async getScrollHeight() {
      const caseScrollList = await this.$u.getRect('#caseScrollList')
      this.scrollHeight = `calc(100vh - ${caseScrollList.top}px)`
    },
    hanaleItem(item) {
      this.$jumpTo({
        name: 'hot-package-list',
        params: {
          title: item.name,
          id: item.id
        }
      })
    }
  },

  async onLoad(query) {
    this.pageQuery = query
    if (this.isLogined) {
      await this.getCatalog()
    }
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

.market-classify-menu-item {
  min-width: 150rpx;
  height: 64rpx;
  line-height: 64rpx;
  padding: 0 10rpx;
  background-color: #f5f5f5;
  border-radius: 40px;
  margin-right: 16rpx;
  font-size: 28rpx;
  font-weight: 400;
  color: #333;
  text-align: center;

  &.active {
    background-color: #d1deff;
    font-weight: 500;
    color: #4378ff;
  }
}

.package-list-tags {
  padding: 0 24rpx 10rpx;
}
.package-list-content {
  padding-bottom: 24rpx;
}
</style>
