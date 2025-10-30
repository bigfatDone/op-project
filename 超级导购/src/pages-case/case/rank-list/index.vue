<template>
  <view class="price-card">
    <sl-scroll-page
      ref="opScrollList"
      emptyText="暂无相关数据"
      :list="rankMapList[params.rankingType]"
      :total="total"
      :loading="loading"
      :customStyle="scrollStyle"
      @reachBottom="reachBottom"
    >
      <view slot="head">
        <view
          class="head"
          :style="{
            background: `url(${imageBg}) no-repeat`,
            'background-size': '100%'
          }"
        >
          <view class="title op-p-t-60 op-p-b-70 op-p-x-80">
            <view class="op-flex">
              <view class="title-img">
                <image :src="imageConfig.tiletLeft" mode="widthFix" style="width: 100%; display: block; height: auto"></image>
              </view>
              <view class="title op-flex-1">{{ `${tabsList[tabsKey].name}排行榜` }}</view>
              <view class="title-img">
                <image :src="imageConfig.tiletRight" mode="widthFix" style="width: 100%; display: block; height: auto"></image>
              </view>
            </view>
          </view>
          <view class="tab-list op-color-fff">
            <view class="op-flex op-flex-xy-center">
              <view class="op-flex-1 tab-item" v-for="(item, index) in tabsList" :key="index" @click="tabsEmit(item, index)">
                <view class="tab-item-name" :class="{ active: tabsKey === index }">{{ item.name }}</view>
                <view :class="{ 'active-tab': tabsKey === index }"></view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view class="safe-padding-bottom" slot="content">
        <view v-show="params.rankingType === 'customerLike'">
          <RankDataList
            v-if="rankMapList[params.rankingType].length"
            :dataList="rankMapList[params.rankingType]"
            :imageConfig="imageConfig"
            :handlePath="handlePath"
            @onChangeSwiper="changeSwiper"
          ></RankDataList>
        </view>
        <view v-show="params.rankingType === 'guideHot'">
          <RankDataList
            v-if="rankMapList[params.rankingType].length"
            :dataList="rankMapList[params.rankingType]"
            :imageConfig="imageConfig"
            :handlePath="handlePath"
            @onChangeSwiper="changeSwiper"
          ></RankDataList>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>
<script>
import env from '@/utils/env'
import { handlePath, asyncdDelay } from '@/utils/tools'

import RankDataList from './components/rank-data-list.vue'

const imageOssPath = `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/rank-list`
const imageConfig = {
  1: `${imageOssPath}/one.png`,
  2: `${imageOssPath}/two.png`,
  3: `${imageOssPath}/three.png`,
  4: `${imageOssPath}/four.png`,
  tiletLeft: `${imageOssPath}/left.png`,
  tiletRight: `${imageOssPath}/right.png`
}
export default {
  components: { RankDataList },
  data() {
    return {
      imageConfig,
      tabsKey: 0,
      tabsList: [
        {
          name: '客户喜欢',
          value: 'customerLike'
        },
        {
          name: '导购热销',
          value: 'guideHot'
        }
        // {
        //   name: '朋友圈分享',
        //   value: 'friendCircle'
        // }
      ],
      params: {
        rankingType: 'customerLike',
        pageSize: 10
      },
      loading: '',
      total: 0,
      scrollStyle: {
        backgroundColor: '#f1f3f5',
        borderRadius: '12rpx'
      },
      imageBg: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/rank-list/bg.png`,
      rankMapList: {
        customerLike: [],
        guideHot: [],
        friendCircle: []
      },
      rankMapAllList: {
        customerLike: [],
        guideHot: [],
        friendCircle: []
      },
      // 排行榜分页（前端分页）
      rankPagination: {
        pageNo: 1,
        pageSize: 2,
        total: 10
      }
    }
  },
  onLoad() {
    this.getRankListFun('customerLike')
  },
  // 下拉刷新
  onPullDownRefresh() {
    this.pullDownRefresh()
  },
  methods: {
    handlePath(path, width = 512) {
      return handlePath(path, width, true)
    },
    // tab切换
    tabsEmit(item, index) {
      const rankingType = this.tabsList[index].value
      if (this.params.rankingType === rankingType) {
        return
      }
      this.params.rankingType = rankingType
      this.tabsKey = index
      this.getRankListFun(rankingType)
    },
    // 下拉刷新触发对应组件的刷新事件
    async pullDownRefresh() {
      this.rankMapAllList = {
        customerLike: [],
        guideHot: [],
        friendCircle: []
      }
      await this.getRankListFun(this.params.rankingType)
      uni.stopPullDownRefresh()
    },
    // 请求列表接口
    async getRankListFun(type) {
      const rankMapAllList = this.$storage.getItem('rankMapAllList')
      console.log(rankMapAllList)
      // 判断是否有缓存数据，有就拿缓存数据处理
      if (rankMapAllList && rankMapAllList[type]?.length) {
        const _list = rankMapAllList[type]
        this.total = _list.length
        this.rankMapAllList[type] = _list
      } else {
        // 无缓存请求数据
        this.$refs?.opScrollList && this.$refs.opScrollList.scrollToTop()
        if (this.rankMapAllList[type].length) {
          return
        }
        this.loading = 'loading'
        const { status, data, message } = await this.$http('user/getRankList', this.params)
        if (!status) {
          this.loading = 'error'
          uni.showToast({ title: message || '数据获取失败', icon: 'none' })
          return
        }
        this.loading = 'success'
        const _list = data.rankingList || []
        this.total = _list.length
        this.rankMapAllList[type] = _list
        this.rankMapAllList.date = new Date().toLocaleDateString()
        this.$storage.setItem('rankMapAllList', { ...this.rankMapAllList })
      }
      this.getRankListPage(1)
    },
    // 前端分页处理
    async getRankListPage(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.rankPagination.pageNo = pageNo
      const _rankDataAllList = this.$deepClone(this.rankMapAllList)
      this.rankPagination.total = this.rankMapAllList[this.params.rankingType].length
      this.loading = 'loading'
      if (pageNo === 1) {
        this.rankMapList[this.params.rankingType] = []
      }
      let list = _rankDataAllList[this.params.rankingType].splice((pageNo - 1) * this.rankPagination.pageSize, this.rankPagination.pageSize)
      list = list.reduce((prev, next) => {
        const caseSpacesList = next.caseSpaces ? this.handleCaseSpaces(next.caseSpaces).slice(0, 5) : []
        const swiper = caseSpacesList.map((item) => this.handlePath(item, 1024))
        const listArr = caseSpacesList.map((item) => this.handlePath(item, 250))
        delete next.caseSpaces
        prev.push({
          ...next,
          currentIndex: 0,
          scrollLeft: 0,
          list: listArr,
          swiper: swiper
        })
        return prev
      }, [])
      this.rankMapList[this.params.rankingType] = this.rankMapList[this.params.rankingType].concat(list)
      await asyncdDelay(1000)
      this.loading = this.rankMapList[this.params.rankingType].length < this.rankPagination.total ? 'loadmore' : 'nomore'
    },
    // 上拉加载
    reachBottom() {
      if (this.rankPagination.total > this.rankMapList[this.params.rankingType].length) {
        this.getRankListPage(this.rankPagination.pageNo + 1)
      }
    },
    handleCaseSpaces(caseSpaces = []) {
      return caseSpaces.reduce((prev, next) => {
        if (prev.length < 5) {
          const caseFiles = next?.caseFiles || []
          caseFiles.forEach((item) => {
            if (!['WHOLE_THUMBNAIL', 'SPLIT_FILE', 'PANORAMA'].includes(item.businessType) && prev.length < 5) {
              prev.push(item.url)
            }
          })
        }
        return prev
      }, [])
    },
    // 轮播图
    changeSwiper({ index, item, itemIndex }) {
      item.currentIndex = index
      item.scrollLeft = index * 30
      this.$set(this.rankMapList[this.params.rankingType], itemIndex, item)
    }
  }
}
</script>
<style lang="scss" scoped>
.price-card {
  overflow: hidden;
  .head {
    background: #333;
    padding-bottom: 50rpx;
    .title {
      font-size: 60rpx;
      font-family: YouSheBiaoTiHei;
      font-weight: 600;
      color: #ece7dd;
      line-height: 82rpx;
      background: linear-gradient(180deg, #ffffff 0%, #ffe0b6 100%);
      background-clip: text;
      -webkit-text-fill-color: transparent;
      text-align: center;
      .title-img {
        width: 40rpx;
      }
    }
    .tab-list {
      width: 90%;
      margin: 0 auto;
      border-radius: 80rpx;
      line-height: 76rpx;
      font-size: 28rpx;
      text-align: center;
      overflow: hidden;
      font-weight: 600;
      background: #acacac45;
      .tab-item {
        position: relative;
        background: transparent;
        // z-index: 1;
        &-name {
          position: relative;
          z-index: 1;
          &.active {
            color: #333;
          }
        }
      }

      .active-tab {
        height: 76rpx;
        position: absolute;
        top: 0;
        border-radius: 80rpx;
        background: linear-gradient(180deg, #ece7de 0%, #eac99b 100%);
        color: #333;
        animation: slip_in 0.6s;
        width: 100%;
      }
      /*右侧滑入*/
      @keyframes slip_in {
        from {
          width: 0;
        }
        to {
          width: 100%;
        }
      }
    }
  }
}
</style>
