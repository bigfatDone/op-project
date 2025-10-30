<template>
  <view class="pages-measuring__recommend-case">
    <view class="case-group">
      <view class="case-group__title">
        <span class="case-group__title-text">本地案例推荐</span>
      </view>
      <view v-if="!loadingConfig.local" class="op-m-t-lg">
        <view
          class="op-flex op-flex-xy-center op-m-b-lg"
          v-if="!measureData.locationAddress.locationAddress"
          @click="
            $jumpTo({
              name: 'pages-measuring-familyInfo',
              params: {
                measuringId: measuringId
              }
            })
          "
        >
          <view class="op-m-r-10">
            <sl-icon name="weizhi" color="#4378ff" size="36rpx"></sl-icon>
          </view>
          <view class="case-group__tips op-flex-1">点击完善定位后自动推荐案例</view>
        </view>
        <view class="op-flex-x-center op-flex-wrap op-flex-between" v-if="localCaseList.length">
          <template v-for="(item, index) in localCaseList">
            <view :key="index" style="width: calc(50% - 12rpx)">
              <CaseItem :item="item" source="measuringCase" :detailParams="caseItemDetailParams" :process="720"></CaseItem>
            </view>
          </template>
        </view>
        <view v-else class="case-group__no-data-tips">暂无匹配数据</view>
      </view>
      <view class="case-group__more" @click="handleMoreCase('local')">查看更多本地案例 &gt;</view>
      <sl-loading v-model="loadingConfig.local" scale="0.8"></sl-loading>
    </view>
    <view class="case-group op-m-t-30">
      <view class="case-group__title">
        <span class="case-group__title-text">精品案例推荐</span>
      </view>
      <view class="op-m-t-lg">
        <view class="op-flex-x-center op-flex-wrap op-flex-between" v-if="designCaseList.length">
          <template v-for="(item, index) in designCaseList">
            <view :key="index" style="width: calc(50% - 12rpx)">
              <CaseItem :item="item" source="measuringCase" :detailParams="caseItemDetailParams" :process="720"></CaseItem>
            </view>
          </template>
        </view>
        <view v-else class="case-group__no-data-tips">暂无匹配数据</view>
        <view class="op-m-t-lg" v-if="designRecommendCaseList.length">
          <view class="case-group__recommend-tips">同空间其他推荐</view>
          <view class="op-flex-x-center op-flex-wrap op-flex-between">
            <template v-for="(item, index) in designRecommendCaseList">
              <view :key="index" style="width: calc(50% - 12rpx)">
                <CaseItem :item="item" source="measuringCase" :detailParams="caseItemDetailParams" :process="720"></CaseItem>
              </view>
            </template>
          </view>
        </view>
      </view>
      <view class="case-group__more" @click="handleMoreCase('design')">查看更多精品案例 &gt;</view>
      <sl-loading v-model="loadingConfig.design" scale="0.8"></sl-loading>
    </view>
  </view>
</template>

<script>
import { queryToObject } from '@/utils/tools'

import CaseItem from '@/components/business/case-scroll-list/item.vue'
const GROUP_CASE_TAGS_FROM_MEASURING = 'GROUP_CASE_TAGS_FROM_MEASURING'
const LOCAL_CASE_TAGS_FROM_MEASURING = 'LOCAL_CASE_TAGS_FROM_MEASURING'
export default {
  components: {
    CaseItem
  },
  props: {
    // 量尺记录id
    measuringId: {
      type: String,
      default: ''
    },
    // 量尺详情数据
    measureData: {
      type: Object,
      default: null
    },
    // 当前空间详情数据
    topTabItemInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // 当前空间左边tab详情数据
    leftTabItemInfo: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      // 本地案例
      localCaseList: [],
      LOCAL_CASE_TAGS_FROM_MEASURING: [],
      // 精品案例
      designCaseList: [],
      GROUP_CASE_TAGS_FROM_MEASURING: [],
      // 精品推荐案例
      designRecommendCaseList: [],
      // 加载状态 loading success
      loadingConfig: {
        local: true,
        design: true
      },
      // 打开案例详情的拓展参数
      caseItemDetailParams: {}
    }
  },
  computed: {
    floorName() {
      return this?.measureData?.locationAddress?.floorName
    },
    // 当前空间下的空间详情信息
    spaceInfo() {
      const children = this?.topTabItemInfo?.children || []
      const spaceInfo = children.reduce((prev, next) => {
        if (next.code === 'level_4_kongjianxinxi') {
          prev = next
        }
        return prev
      }, {})
      return spaceInfo
    },
    // 取出空间信息下的标签组
    spaceTags() {
      const tagsChildren = this.spaceInfo?.children || []
      const tags = tagsChildren.reduce((prev, next) => {
        if (['fengge', 'mianji'].includes(next?.code)) {
          prev[next.code] = (next?.children || []).reduce((prev1, next1) => {
            if (next1?.checked) {
              const remakeTags = (next1?.columnOptionValue?.remark || '').split(',')
              const jingpin = queryToObject(remakeTags[0])?.jingpin || ''
              const bendi = queryToObject(remakeTags[1])?.bendi || ''
              !prev1['jingpin'] && (prev1['jingpin'] = [])
              !prev1['bendi'] && (prev1['bendi'] = [])
              jingpin && prev1['jingpin'].push(jingpin.replaceAll('/', ','))
              bendi && prev1['bendi'].push(bendi.replaceAll('/', ','))
            }
            return prev1
          }, {})
        }
        return prev
      }, {})
      const kongjian = {
        jingpin: [],
        bendi: []
      }
      const kongjianTags = (this?.topTabItemInfo?.columnOptionValue?.remark || '').split(',')
      const jingpinkongjian = queryToObject(kongjianTags[0])?.jingpin || ''
      const bendikongjian = queryToObject(kongjianTags[1])?.bendi || ''
      if (jingpinkongjian === 'kecanting') {
        kongjian['jingpin'] = ['keting', 'canting']
        kongjian['bendi'] = ['keting', 'canting']
      } else {
        jingpinkongjian && kongjian['jingpin'].push(jingpinkongjian.replaceAll('/', ','))
        bendikongjian && kongjian['bendi'].push(bendikongjian.replaceAll('/', ','))
      }
      tags.kongjian = kongjian
      return tags
    }
  },
  watch: {
    topTabItemInfo: {
      deep: true,
      immediate: true,
      handler(val) {
        const spaceName = val?.name
        if (spaceName) {
          this.caseItemDetailParams = {
            topSpaceName: spaceName
          }
        }
      }
    },
    spaceTags: {
      deep: true,
      handler(val) {
        // this.initData()
      }
    },
    // 楼盘标签
    floorName: {
      deep: true,
      handler(val) {
        if (val) {
          this.initData()
        }
      }
    }
  },
  async mounted() {
    this.initData()
  },
  methods: {
    // 获取本地案例列表数据
    async getLocalCaseList() {
      this.localCaseList = []
      this.loadingConfig.local = true
      const params = {
        caseType: 'LOCAL_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: 'createTime',
        scope: 'org',
        marketCode: '',
        desc: true,
        upShelf: 'ONLINE',
        pageNo: 1,
        pageSize: 10
      }

      // 空间标签
      const kongjianList = this?.spaceTags?.kongjian?.bendi || []
      kongjianList.forEach((item) => {
        params.tags.push({ typeCode: 'kongjian', code: item })
      })

      // 楼盘标签
      const floorName = this?.measureData?.locationAddress?.floorName
      if (floorName) {
        params.tags.push({ typeCode: 'bendiloupan', code: floorName })
      }

      // 风格标签
      const fenggeList = this?.spaceTags?.fengge?.bendi || []
      fenggeList.forEach((item) => {
        if (item !== 'qita') {
          params.tags.push({ typeCode: 'fengge', code: item })
        }
      })

      // 面积标签
      const mianjiList = this?.spaceTags?.mianji?.bendi || []
      mianjiList.forEach((item) => {
        params.tags.push({ typeCode: 'mianji', code: item })
      })
      // 【ID1151795】新增定制柜类专区（原定制柜类专区改为“智能设计”新入口）
      params.tags.push({ typeCode: 'anlileixing', code: 'guileituijian' })
      this.LOCAL_CASE_TAGS_FROM_MEASURING = params.tags
      const { status, data } = await this.$http('case/getCaseListV2', params)
      this.loadingConfig.local = false
      if (!status) {
        // this.$Toast(message || '数据获取失败')
        return
      }
      this.localCaseList = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          image: next.coverImg,
          businessType: this.caseType,
          scope: params.scope,
          biType: 'local-case'
        })
        return prev
      }, [])
    },
    // 获取精品案例列表数据
    async getDesignList() {
      this.loadingConfig.design = true
      this.designCaseList = []
      const params = {
        caseType: 'DESIGN_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: 'createTime',
        scope: '',
        marketCode: '',
        desc: true,
        pageNo: 1,
        pageSize: 10
      }

      // 空间标签
      const kongjianList = this?.spaceTags?.kongjian?.jingpin || []
      kongjianList.forEach((item) => {
        params.tags.push({ typeCode: 'kongjian', code: item })
      })

      // 风格标签
      const fenggeList = this?.spaceTags?.fengge?.jingpin || []
      fenggeList.forEach((item) => {
        if (item !== 'qita') {
          params.tags.push({ typeCode: 'fengge', code: item })
        }
      })

      // 面积标签
      const mianjiList = this?.spaceTags?.mianji?.jingpin || []
      mianjiList.forEach((item) => {
        params.tags.push({ typeCode: 'mianji', code: item })
      })
      // 【ID1151795】新增定制柜类专区（原定制柜类专区改为“智能设计”新入口）
      params.tags.push({ typeCode: 'anlileixing', code: 'guileituijian' })
      this.GROUP_CASE_TAGS_FROM_MEASURING = params.tags
      const { status, data } = await this.$http('case/getCaseListV2', params)
      this.loadingConfig.design = false
      if (!status) {
        // this.$Toast(message || '数据获取失败')
        return
      }
      this.designCaseList = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          image: next.coverImg,
          businessType: this.caseType,
          searchType: data.recommendData ? '' : params.searchType,
          biType: 'group-case'
        })
        return prev
      }, [])
      this.designRecommendCaseList = []
      if (!this.designCaseList.length) {
        this.getDesignRecommendCaseList()
      }
    },
    // 精品案例无数据时去除多余标签获取同空间下的其他案例
    async getDesignRecommendCaseList() {
      this.loadingConfig.design = true
      this.designRecommendCaseList = []
      const params = {
        caseType: 'DESIGN_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: 'createTime',
        scope: '',
        marketCode: '',
        desc: true,
        pageNo: 1,
        pageSize: 10
      }

      // 空间标签
      const kongjianList = this?.spaceTags?.kongjian?.jingpin || []
      kongjianList.forEach((item) => {
        params.tags.push({ typeCode: 'kongjian', code: item })
      })
      // 【ID1151795】新增定制柜类专区（原定制柜类专区改为“智能设计”新入口）
      params.tags.push({ typeCode: 'anlileixing', code: 'guileituijian' })
      this.GROUP_CASE_TAGS_FROM_MEASURING = params.tags
      const { status, data } = await this.$http('case/getCaseListV2', params)
      this.loadingConfig.design = false
      if (!status) {
        // this.$Toast(message || '数据获取失败')
        return
      }
      this.designRecommendCaseList = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          image: next.coverImg,
          businessType: this.caseType,
          searchType: data.recommendData ? '' : params.searchType,
          biType: 'group-case'
        })
        return prev
      }, [])
    },
    handleMoreCase(type) {
      if (type === 'local') {
        this.$storage.setItem(LOCAL_CASE_TAGS_FROM_MEASURING, this.LOCAL_CASE_TAGS_FROM_MEASURING)
        this.$jumpTo({ name: 'local-case', params: { fromPage: 'measuring' } })
      } else if (type === 'design') {
        // 空间标签
        this.$storage.setItem(GROUP_CASE_TAGS_FROM_MEASURING, this.GROUP_CASE_TAGS_FROM_MEASURING)
        this.$jumpTo({ name: 'group-case', params: { fromPage: 'measuring' } })
      }
    },
    initData() {
      this.getLocalCaseList()
      this.getDesignList()
    }
  }
}
</script>
<style lang="scss" scoped>
.pages-measuring__recommend-case {
  padding: 0 24rpx;
  border-radius: 12rpx;
  .case-group {
    position: relative;
    min-height: 300rpx;
    .case-group__title-text {
      font-size: 28rpx;
      color: #333;
      font-weight: 400;
      position: relative;
      z-index: 2;
      &::after {
        content: '';
        background-color: rgba(209, 222, 255, 1);
        height: 12rpx;
        position: absolute;
        bottom: 8rpx;
        left: 4rpx;
        right: 4rpx;
        z-index: -1;
        border-radius: 6rpx;
      }
    }
    .case-group__more {
      font-size: 24rpx;
      color: #333;
      font-weight: 400;
      text-align: center;
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      margin: auto;
    }
    .case-group__tips {
      background: #4378ff;
      border-radius: 99rpx;
      text-align: center;
      color: #fff;
      font-size: 22rpx;
      padding: 12rpx 24rpx;
    }
    .case-group__no-data-tips {
      font-size: 26rpx;
      color: #666;
      text-align: center;
    }
    .case-group__recommend-tips {
      font-size: 24rpx;
      color: #333;
      padding-bottom: 12rpx;
    }
  }
}
</style>
