<template>
  <view class="pages__guileituijian-case">
    <sl-navbar searchType="GUILEITUIJIAN_CASE"></sl-navbar>
    <view id="case-scroll-list"></view>
    <sl-b-case-scroll-list
      :loading="loadStatus"
      :dataList="dataList"
      :height="scrollListHeight"
      @scrolltolower="reachBottom"
      :businessType="caseType"
      :recommend="recommendData"
      pageType="guileituijian-case"
    >
      <view>
        <FilterTags ref="filterTagsRef" @confirm="screenConfirm"></FilterTags>
      </view>
    </sl-b-case-scroll-list>
  </view>
</template>

<script>
import { asyncdDelay, btnCollector, handlePath } from '@/utils/tools'
import { getBoundingClientRect } from '@/utils/uniapi'

import FilterTags from './components/filter-tags.vue'

export default {
  components: { FilterTags },
  data() {
    return {
      query: {},
      tagList: [],
      params: {
        caseType: 'LIFESTYLE_STORE',
        orderBy: '',
        topFlag: true,
        tags: []
      },
      loadStatus: 'loadmore',
      total: 0,
      dataList: [],
      scrollListHeight: `100vh`
    }
  },
  methods: {
    biCollectFn() {
      btnCollector(`sale-tool-guileituijian-case-list-click`)
    },
    // 筛选面板确认回调
    screenConfirm(tagList) {
      this.tagList = tagList
      this.getDataList()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      const tags = this.tagList.reduce((prev, next) => {
        const select = this.$deepClone(next?.select || [])
        select.forEach((item) => {
          const itemInfo = item.split('_')
          itemInfo[0] !== 'all' &&
            prev.push({
              code: itemInfo[0],
              typeCode: itemInfo[1]
            })
        })
        return prev
      }, [])
      if (this.loadStatus === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loadStatus = 'loading'
      const params = {
        ...this.params,
        tags: tags,
        catalogIdPaths: [this.query.lv4Id]
      }
      const { status, data, message } = await this.$http('case/getCaseListV2', params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loadStatus = 'error'
        this.$Toast(message || '数据获取失败')
        return
      }

      const list = (data.records || []).map((x) => ({
        ...x,
        businessType: 'GUILEITUIJIAN_CASE',
        image: handlePath(x.coverImg, '720', true)
      }))
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.totalPages = data.pages
      this.loadStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async selectLabelGroupList(params) {
      const { status, data } = await this.$http('business/selectLabelGroupList', params)
      if (status) {
        return data[0].labelList.reduce((acc, item) => {
          // const key = `${item.typeCode}-${item.typeName}`
          if (!Array.isArray(acc)) {
            acc = []
          }
          if (!acc.some((x) => x.typeCode === item.typeCode)) {
            acc.push({
              typeCode: item.typeCode,
              name: item.typeName,
              id: item.id,
              children: []
            })
          }
          acc.forEach((x) => {
            if (x.typeCode === item.typeCode) {
              x.children.push(item)
            }
          })
          return acc
        }, {})
      }
      return []
    },
    async getTagTypeList() {
      //   if (!this?.query?.lv4Id) {
      //     return
      //   }
      //   const { status, data } = await this.$http('case/listTagCustomProducts', {
      //     id: this.query.lv4Id
      //   })
      // 处理下拉筛选项 （子级标签code_父级标签code）code_typeCode
      const handleTagChildren = (data = [], parentData) => {
        return data.reduce((prev, next) => {
          prev.push({ name: next.labelName, code: `${next.labelCode}_${parentData.typeCode}` })
          return prev
        }, [])
      }
      const arr = await this.selectLabelGroupList({
        groupCode: 'shenghuofangshiguan'
      })
      this.tagList = (arr || []).reduce((prev, next) => {
        next.children = handleTagChildren(next?.children || [], next)
        next.children.unshift({
          name: '全部',
          code: `all_${next.code}`
        })
        next.select = [`all_${next.code}`]
        prev.push(next)
        return prev
      }, [])
      this.$refs.filterTagsRef.init(this.tagList)
    },
    // 初始化滚动组件高度
    async initScroll() {
      await asyncdDelay(100)
      const _elementRect = await getBoundingClientRect('#case-scroll-list')
      const top = _elementRect?.top || 0
      this.scrollListHeight = 'calc(100vh - ' + top + 'px)'
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loadStatus = 'loadmore'
    this.dataList = []
    this.getDataList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  async onLoad(query) {
    this.query = query
    this.getTagTypeList()
    this.getDataList()
    this.initScroll()
  }
}
</script>

<style lang="scss" scoped>
.pages__guileituijian-case {
  .filter-box {
    padding: 0 24rpx;
    background-color: #fff;
    width: calc(100% - 150rpx);

    /deep/ .u-scroll-list {
      padding-bottom: 0;
    }
  }

  .filter-icon {
    padding-right: 24rpx;
  }

  .filter-box--item {
    background-color: #f5f5f5;
    border-radius: 40px;
    margin-right: 16rpx;
    font-size: 24rpx;
    font-weight: 400;
    color: #333;
    text-align: center;
    padding: 12rpx 24rpx;
    margin-bottom: 12rpx;

    &.active {
      background-color: #d1deff;
      font-weight: bold;
      color: #4378ff;
    }
  }

  .filter-box--item-name {
    max-width: 100rpx;
  }
}
</style>
