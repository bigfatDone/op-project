<template>
  <!-- 滚动列表 -->
  <scroll-view :style="scrollStyle" :scroll-y="scrollY" @scrolltolower="scrolltolower" @scroll="onScroll">
    <slot></slot>
    <view v-if="recommend && dataList.length">
      <u-empty mode="list" text="抱歉，暂无相关本地案例搜索结果" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      <view class="empty-data">其他城市热门小区案例</view>
    </view>
    <!-- 滚动列表内容 -->
    <view class="op-case-content" :style="contentStyle" v-if="dataList.length">
      <view class="ai-warning" v-if="!hiddenAiWarning && businessType !== 'NATIONAL_CASE' && showAiDrawingIcon()">
        <view class="ai-warning__container" @click.stop="showAiDrawing">
          <image :src="aiWarning" />
          <view class="close-btn" @click.stop="closeAiWarning = true">
            <sl-icon name="guanbi2" color="#fff" size="18rpx" />
          </view>
        </view>
      </view>
      <view class="op-case-content-box">
        <template v-if="showWaterFall">
          <view class="waterfall flex" :style="{ padding: '0' }">
            <view class="waterfall-left" id="left" :style="{ 'margin-right': offsetW + 'rpx', width: waterfallWidth }">
              <view style="width: 100%" v-for="(leftItem, leftIndex) in leftList" :key="leftIndex">
                <Item
                  :ref="`leftItem_${leftIndex}`"
                  :item="leftItem"
                  :itemStyle="itemStyle"
                  :tokenizerWords="tokenizerWords"
                  :pageType="pageType"
                  type="left"
                  :marketClassify="marketClassify"
                  :process="marketClassify === 'ouboli' ? 512 : null"
                  :activityCase="activityCase"
                  :showProductPrice="showProductPrice"
                  :selected="getSelected(leftItem)"
                  :catalogPath="catalogPath"
                  :customClick="customClick"
                  :index="leftIndex"
                  @select="onSelect"
                  @click="onClick"
                  @onAiDrawingClose="scrollY = true"
                  @onAiDrawingOpen="scrollY = false"
                ></Item>
              </view>
            </view>
            <view class="waterfall-right" id="right" :style="{ width: waterfallWidth }">
              <view style="width: 100%" v-for="(rightItem, rightIndex) in rightList" :key="rightIndex">
                <Item
                  :item="rightItem"
                  :itemStyle="itemStyle"
                  :tokenizerWords="tokenizerWords"
                  :pageType="pageType"
                  type="right"
                  :marketClassify="marketClassify"
                  :process="marketClassify === 'ouboli' ? 512 : 720"
                  :activityCase="activityCase"
                  :showProductPrice="showProductPrice"
                  :selected="getSelected(rightItem)"
                  :catalogPath="catalogPath"
                  :customClick="customClick"
                  @select="onSelect"
                  @click="onClick"
                  @onAiDrawingClose="scrollY = true"
                  @onAiDrawingOpen="scrollY = false"
                ></Item>
              </view>
            </view>
          </view>
        </template>
        <template v-else>
          <DisusedProduct v-if="businessType === 'COMMODITY_OBSOLETE_PRODUCT'" :dataList="dataList"></DisusedProduct>
          <!-- 云逛总部 -->
          <template v-if="businessType === 'CLOUD_STROLL'">
            <Item
              v-for="(item, index) in dataList"
              :key="index"
              :item="item"
              :itemStyle="itemStyle"
              :tokenizerWords="tokenizerWords"
              :pageType="pageType"
              type="left"
              :marketClassify="marketClassify"
              :activityCase="activityCase"
              :showProductPrice="showProductPrice"
              :selected="getSelected(item)"
              :catalogPath="catalogPath"
              :customClick="customClick"
              @select="onSelect"
              @click="onClick"
              @onAiDrawingClose="scrollY = true"
              @onAiDrawingOpen="scrollY = false"
            ></Item>
          </template>
        </template>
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
          :text="emptyText"
          icon="https://mtdsosscdn.oppein.com/empty/list.png"
        ></u-empty>
      </view>
    </view>
    <slot name="bottom"></slot>
  </scroll-view>
</template>

<script>
import Item from './item'
import DisusedProduct from './disusedProduct'
import { handlePath, objectToStyle } from '@/utils/tools.js'
import env from '@/utils/env'

const aiWarning = `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/icon/ai-warning.gif`

export default {
  components: {
    Item,
    DisusedProduct
  },
  props: {
    recommend: {
      type: Boolean,
      default: false
    },
    height: {
      type: String,
      default: 'calc(100vh)'
    },
    bgColor: {
      type: String,
      default: '#F1F3F5'
    },
    dataList: {
      type: Array,
      default: () => []
    },
    // 搜索关键字、后端分词
    tokenizerWords: {
      type: Array,
      default: () => []
    },
    loading: {
      type: String,
      default: 'loadmore'
    },
    emptyText: {
      type: String,
      default: '暂时没有数据'
    },
    marketClassify: {
      type: String,
      default: ''
    },
    contentMargin: {
      type: String,
      default: '24rpx'
    },
    offsetW: {
      type: Number,
      default: 22
    },
    itemStyle: {
      type: String,
      default: ''
    },
    // 页面类型 针对每个页面的样式有不同处理
    pageType: {
      type: String,
      default: ''
    },
    activityCase: {
      type: Boolean,
      default: false
    },
    showWaterFall: {
      type: Boolean,
      default: true
    },
    showProductPrice: {
      type: Boolean,
      default: false
    },
    changeSort: {
      type: Object,
      default: () => {}
    },
    selectedList: {
      type: Array,
      default: () => []
    },
    catalogPath: {
      type: String,
      default: ''
    },
    businessType: {
      type: String,
      default: ''
    },
    customClick: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      leftList: [],
      rightList: [],
      current: 0,
      timer: null,
      aiWarning,
      closeAiWarning: false,
      scrollY: true
    }
  },
  computed: {
    scrollStyle() {
      return objectToStyle({
        height: this.height,
        boxSizing: 'border-box',
        backgroundColor: this.bgColor
      })
    },
    contentStyle() {
      return objectToStyle({
        margin: this.contentMargin,
        position: 'relative'
      })
    },
    waterfallWidth() {
      return `calc(50% - ${this.offsetW / 2}rpx)`
    },
    hiddenAiWarning() {
      if (this.closeAiWarning) {
        return true
      }
      const curPage = getCurrentPages().pop()
      const route = curPage.route.replaceAll('/', '_').toUpperCase()
      return uni.getStorageSync(`HAS_TRY_AI_DRAWING_${route}`) === '1'
    }
  },
  watch: {
    dataList(val) {
      // 数据追加，如果只是改变数据重新渲染，length长度一样，那么在这之前应该先调clear方法
      if (val.length > this.leftList.length + this.rightList.length) {
        if (this.showWaterFall) {
          this.pushQueue()
        }
      } else if (!val.length) {
        this.clear()
      }
    },
    changeSort: {
      immediate: true,
      deep: true,
      handler(val) {
        if (val && val.index !== undefined) {
          const findLfet = this.leftList.findIndex((e) => e.id === val.id)
          if (findLfet !== undefined && findLfet !== -1) {
            this.$set(this.leftList[findLfet], 'praiseNum', val.praiseNum)
            this.$set(this.leftList[findLfet], 'collectNum', val.collectNum)
            this.$set(this.leftList[findLfet], 'viewNum', val.viewNum)
            console.log(findLfet)
          }

          const findRight = this.rightList.findIndex((e) => e.id === val.id)
          if (findRight !== undefined && findRight !== -1) {
            this.$set(this.rightList[findRight], 'praiseNum', val.praiseNum)
            this.$set(this.rightList[findRight], 'collectNum', val.collectNum)
            this.$set(this.rightList[findRight], 'viewNum', val.viewNum)
          }
        }
      }
    }
  },
  methods: {
    scrolltolower() {
      this.$emit('scrolltolower')
    },
    onScroll(e) {
      this.$emit('onScroll', e)
    },
    update() {
      // this.$refs.opWaterfallRef.update()
    },
    // 渲染队列
    pushQueue() {
      if (!this.dataList.length) {
        return
      }
      if (this.leftList.length + this.rightList.length >= this.dataList.length) {
        this.$emit('load', {
          total: this.current,
          leftList: this.leftList,
          rightList: this.rightList
        })
        return
      }
      this.timer && clearTimeout(this.timer)
      // 高度计算越精确 延时需要设置的值越高
      this.timer = setTimeout(() => {
        const query = uni.createSelectorQuery().in(this)
        query.select('#left').boundingClientRect()
        query.select('#right').boundingClientRect()
        query.exec((res) => {
          const leftHeight = res[0].height // 获取左边列表的高度
          const rightHeight = res[1].height // 获取右边列表的高度
          if (this.dataList.length) {
            leftHeight <= rightHeight ? this.leftList.push(this.dataList[this.current]) : this.rightList.push(this.dataList[this.current])
            this.current++
            this.pushQueue() // 执行下一个队列
          }
        })
      }, 100)
    },
    // 清除数据，用于重新渲染
    clear() {
      this.leftList = []
      this.rightList = []
      this.current = 0
      clearTimeout(this.timer)
    },
    getSelected(item) {
      return this.selectedList.find(({ id }) => id === item.id)
    },
    onSelect(item) {
      this.$emit('select', item)
    },
    onClick(item) {
      this.$emit('click', item)
      this.closeAiWarning = true
    },
    showAiDrawing() {
      const { url, coverImg, image } = this.leftList[0] || {}
      if (!url && !coverImg && !image) {
        return ''
      }
      const imgUrl = handlePath(url || coverImg || image, this.process)
      try {
        this.$refs.leftItem_0 && this.$refs.leftItem_0[0] && this.$refs.leftItem_0[0].onAiDrawing(imgUrl)
      } catch (error) {
        // console.log(error)
      }
      this.closeAiWarning = true
      this.scrollY = false
    },
    showAiDrawingIcon() {
      const page = getCurrentPages().pop()
      return [
        'pages-case/tuijiananli/index',
        'pages-case/guileituijian-case/list',
        'pages-case/quanguoanli/index',
        'pages-case/case/info/index',
        'pages-case/national-case/search',
        // 'pages-case/overall-case/searchResult',
        'pages-case/overall-case/search'
      ].includes(page.route) // isCaseType || isAuthPage
    }
  }
}
</script>

<style lang="scss" scoped>
.op-case-content-box {
  overflow: hidden;
}
.empty-data {
  font-size: 28rpx;
  color: #333;
  padding: 20rpx;
}

.waterfall {
  &.flex {
    display: flex;
    width: 100%;
    height: auto;
    box-sizing: border-box;
  }
  &-left,
  &-right {
    flex: 1;
    height: max-content;
  }
}
.ai-warning {
  position: absolute;
  top: -130rpx;
  right: 18%;
  z-index: 99;
  image {
    width: calc(157.91rpx * 2.2);
    height: calc(83.13rpx * 2.2);
  }
  &__container {
    position: relative;
    .close-btn {
      position: absolute;
      top: 0;
      right: 30rpx;
      background-color: rgba(0, 0, 0, 0.15);
      border-radius: 50%;
      width: 40rpx;
      height: 40rpx;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
}
</style>
