<template>
  <div class="group-product__search op-flex op-flex-column">
    <sl-navbar :showSearchBtn="false" :title="navTitle" id="navBox"></sl-navbar>
    <div class="head op-bg-fff op-p-b-base">
      <sl-search
        @onSearch="onSearch"
        placeholder="请搜索内容名称"
        v-model="params.keyword"
        clearabled
        bgColor="#F0F1F4"
        backgroundColor="#ffffff"
        padding="16rpx 24rpx 0 24rpx"
      >
        <template #right>
          <view class="filter-btn" @click="handleFilter">
            <sl-icon
              label="筛选"
              labelPos="right"
              labelSize="26rpx"
              labelColor="#fff"
              space="5"
              name="shaixuan"
              color="#fff"
              size="14"
            ></sl-icon>
          </view>
        </template>
      </sl-search>
      <sl-u-tabs
        :list="tabsList"
        :current="currentIndex"
        lineWidth="20"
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
        itemStyle="height: 60rpx;"
        :scrollable="false"
        @change="changeTabs"
      ></sl-u-tabs>
    </div>
    <GTagScreen ref="GTagScreenRef" :navBoxHeight="navBoxHeight + 'px'" @confirm="handleSearch"></GTagScreen>
    <sl-scroll-list
      ref="scrollList"
      :list="dataList"
      :total="total"
      :loading="loading"
      @reachBottom="reachBottom"
      :customStyle="scrollStyle"
      class="op-flex-1 scroll-list-wrapper op-height-100"
    >
      <template slot="content" v-if="dataList.length">
        <view class="scroll-list op-p-20">
          <Item
            v-for="(item, index) in dataList"
            :key="index"
            :item="item"
            :showCategoryName="true"
            :isBigHome="false"
            :isRelated="params.uCCodes && params.uCCodes.length > 1"
            :type="groupMap[currentTab]"
            class="scroll-list-item op-flex-self-stretch"
            @onDetail="toDetail(item)"
          ></Item>
        </view>
      </template>
    </sl-scroll-list>
  </div>
</template>
<script>
import { handlePathV2, formatDate } from '@/utils/tools'
import { stringify } from 'qs'
import { uniRequestPromise } from '@/utils/uniapi'
import env from '@/utils/env'
import GTagScreen from './components/g-tag-screen.vue'
import Item from './components/item.vue'
import { mapGetters } from 'vuex'

export default {
  components: { GTagScreen, Item },
  data() {
    return {
      navTitle: '搜索',
      dataList: [],
      total: 0,
      loading: false,
      currentTab: '套系',
      currentIndex: 0,
      params: {
        keyword: '',
        uCCodes: [],
        pageIndex: 1,
        pageSize: 10
      },
      query: {},
      tabsList: [
        {
          name: '套系',
          value: '套系',
          badge: {
            value: 10,
            bgColor: '#D1DEFF',
            color: '#4378FF',
            customStyle: {
              fontSize: '22rpx',
              marginLeft: '10rpx'
            }
          }
        },
        {
          name: '产品',
          value: '产品',
          badge: {
            value: 10,
            bgColor: '#D1DEFF',
            color: '#4378FF',
            customStyle: {
              fontSize: '22rpx',
              marginLeft: '10rpx'
            }
          }
        },
        {
          name: '成品',
          value: '成品柜',
          badge: {
            value: null,
            bgColor: '#D1DEFF',
            color: '#4378FF',
            customStyle: {
              fontSize: '22rpx',
              marginLeft: '10rpx'
            }
          }
        },
        {
          name: '材料',
          value: '材料',
          badge: {
            value: 10,
            bgColor: '#D1DEFF',
            color: '#4378FF',
            customStyle: {
              fontSize: '22rpx',
              marginLeft: '10rpx'
            }
          }
        },
        {
          name: '工艺',
          value: '工艺',
          badge: {
            value: 10,
            bgColor: '#D1DEFF',
            color: '#4378FF',
            customStyle: {
              fontSize: '22rpx',
              marginLeft: '10rpx'
            }
          }
        }
      ],
      navBoxHeight: 0,
      groupMap: {
        材料: 'materials',
        工艺: 'technology',
        产品: 'product',
        成品柜: 'product',
        套系: 'set'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    scrollStyle() {
      return { height: `100%` }
    },
    // 老板 集团人员看全部 不传hasPrice
    isBossOrGroupPerson() {
      return ['LaoBan'].includes(this.userInfo?.positionType) || this.userInfo?.orgId === '1'
    }
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    handleFilter() {
      this.$refs.GTagScreenRef.handleMore()
    },
    toDetail(item) {
      const params = {
        id: item.Oid,
        uCCodes: this.params.uCCodes,
        isBigHome: '0',
        isRelated: this.params.uCCodes.length > 1 ? '1' : '0'
      }

      params.type = this.groupMap[this.currentTab]
      this.$jumpTo({
        name: `group-product-${['materials', 'technology'].includes(params.type) ? 'default' : params.type}Details`,
        params
      })
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageIndex + 1)
      }
    },
    async getSum() {
      const reqParams = {
        ...this.params
      }
      delete reqParams.pageIndex
      delete reqParams.pageSize
      const { Msg, Data, Succeed } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/OpenSearchSum?${stringify(reqParams, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      if (!Succeed) {
        this.$Toast(Msg || '统计数量获取失败')
        return
      }
      Data.forEach((item) => {
        this.tabsList.forEach((tab) => {
          if (tab.value === item.Key) {
            tab.badge.value = item.Count <= 99 ? item.Count : '99+'
          }
        })
      })
    },
    async getDataList(pageIndex = 1) {
      pageIndex === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageIndex = pageIndex

      const now = new Date()
      const reqParams = {
        ...this.params,
        // 统计文件未读
        userName: this.userInfo?.account,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd')
      }

      reqParams.isSet = this.currentTab === '套系'
      reqParams.assembledCabinet = this.currentTab === '成品柜'
      reqParams.categoryGroup = ['套系', '成品柜'].includes(this.currentTab) ? '产品' : this.currentTab

      // 老板 集团人员看全部 不传hasPrice
      !this.isBossOrGroupPerson && (reqParams.hasPrice = false)

      const { Msg, Data, TotalCount, Succeed } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/OpenSearch?${stringify(reqParams, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      this.loading = 'success'
      if (!Succeed) {
        this.loading = 'error'
        this.$Toast(Msg || '列表获取失败')
        return
      }
      const records = Data
      this.dataList = pageIndex === 1 ? records : this.dataList.concat(records)
      this.total = TotalCount
    },
    onSearch() {
      this.getSum()
      this.getDataList()
    },
    handleSearch(reqParams) {
      this.params = {
        ...this.params,
        ...reqParams
      }
      this.onSearch()
    },
    changeTabs(item) {
      this.currentTab = item.value
      this.getDataList()
    }
  },
  async onLoad(query) {
    const typeMap = {
      product: '产品',
      set: '套系',
      materials: '材料',
      technology: '工艺',
      finished: '成品柜'
    }
    this.query = query
    this.params.keyword = query.keyword || ''
    if (query?.type) {
      this.currentTab = typeMap[query.type]
      const index = this.tabsList.findIndex((item) => item.value === this.currentTab)
      this.currentIndex = index > -1 ? index : 0
    }

    if (!this.navBoxHeight) {
      const navBox = await this.$u.getRect('#navBox')
      this.navBoxHeight = navBox.height
    }
  }
}
</script>
<style lang="scss" scoped>
.group-product__search {
  height: 100vh;
  .filter-btn {
    background: #4378ff;
    border-radius: 35px;
    padding: 18rpx 14rpx;
    margin-left: 10rpx;
  }
  .filter-total {
    font-size: 22rpx;
    color: #4378ff;
    width: 30rpx;
    height: 30rpx;
    background: #d1deff;
    border-radius: 50%;
  }
  .scroll-list-wrapper {
    overflow: hidden;
  }
  .scroll-list {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    .scroll-list-item {
      width: 350rpx;
      margin-bottom: 10rpx;
    }
  }
}
</style>
