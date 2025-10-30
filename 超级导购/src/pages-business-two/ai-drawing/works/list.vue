<template>
  <view class="ai-drawing-works-container">
    <sl-scroll-page :loading="loading" :list="worksList" :total="total" @reachBottom="reachBottom" emptyText="暂无作品">
      <view slot="head">
        <sl-navbar type="dark" :showSearchBtn="false" :customStyle="{ bgColor: '#010D25' }"></sl-navbar>
        <!-- 顶部标题 -->
        <view class="works-header">
          <view class="op-flex op-flex-y-center">
            <text class="works-title" :class="{ active: currentTab === 'record' }" @click="toggleTab('record')">历史记录</text>
            <text class="works-title" :class="{ active: currentTab === 'collect' }" @click="toggleTab('collect')">我的收藏</text>
          </view>
          <!-- 标签筛选 -->
          <view class="filter-tabs op-m-t-lg op-flex" v-if="currentTab === 'record'">
            <view
              v-for="(tab, index) in tabs"
              :key="index"
              class="filter-tab"
              :class="{ active: activeTabIndex === index }"
              @click="switchTab(index)"
            >
              {{ tab.name }}
            </view>
          </view>
        </view>
      </view>
      <view slot="content">
        <view class="works-content" v-if="currentTab === 'record'">
          <view class="work-item" v-for="(item, index) in worksList" :key="index">
            <!-- 作品状态和日期 -->
            <view class="op-flex op-flex-around op-flex-y-center">
              <view class="op-flex op-flex-y-center op-flex-1">
                <view class="work-date" v-if="item.updateTime">{{ formatDate(item.updateTime, 'yyyy-MM-dd HH:mm:ss') }}</view>
                <view class="work-status" :style="{ color: item.status === 1 ? '#FF435F' : item.status === 2 ? '#43FFF6' : '#4BADFF' }">
                  {{ item.statusName }}
                </view>
              </view>
              <view v-if="item.status === 1">
                <view class="afresh-generate-btn" @click="retryAiDrawing(item)">重试</view>
              </view>
            </view>

            <!-- 作品图片展示 -->
            <view class="work-images" @click="toAiDrawingDetail(item)">
              <scroll-view scroll-x class="image-scroll">
                <view class="image-scroll-content" v-if="item.status === 1">
                  <view class="image-item op-relative" v-for="(image, imgIndex) in 2" :key="imgIndex">
                    <GenerateFail />
                  </view>
                </view>
                <view class="op-flex" v-else-if="item.status === 2">
                  <view class="image-scroll-content">
                    <view
                      class="style-effect op-flex"
                      v-for="(styleEffect, styleEffectIndex) in item.styleEffectAttachmentsList"
                      :key="styleEffectIndex"
                    >
                      <view class="image-item" v-for="(image, imgIndex) in styleEffect.effectAttachments" :key="imgIndex">
                        <sl-image-custom
                          width="186rpx"
                          height="139rpx"
                          :src="image.ossKey"
                          radius="16rpx"
                          ossProcess="400"
                        ></sl-image-custom>
                      </view>
                    </view>
                  </view>
                </view>
                <view class="image-scroll-content" v-else-if="item.status === 3">
                  <view class="image-item op-relative" v-for="(image, imgIndex) in 2" :key="imgIndex">
                    <GenerateLoading />
                  </view>
                </view>
              </scroll-view>
            </view>
          </view>
        </view>
        <view class="works-content op-flex op-flex-wrap op-flex-y-center op-flex-between" v-else>
          <view v-for="(item, index) in worksList" :key="index" class="works-content-item">
            <CollectItem :item="item" @refreshData="getCollectList" @aiShareConfrim="aiShareConfrim"></CollectItem>
          </view>
        </view>
      </view>
    </sl-scroll-page>
    <PosterPopup ref="PosterPopupRef" :shareData="shareData"></PosterPopup>
    <SharePopup
      biType="ai-drawing"
      ref="SharePopup"
      limitBack="AI_DRAW"
      :shareData="shareData"
      :timelineIsShow="false"
      :showDownload="false"
      :posterIsCustom="true"
      @openPoster="openPoster"
    ></SharePopup>
  </view>
</template>

<script>
import { formatDate } from '@/utils/tools'

import GenerateFail from '@/pages-business-two/ai-drawing/components/generate-fail'
import GenerateLoading from '@/pages-business-two/ai-drawing/components/generate-loading'
import CollectItem from './components/collectItem.vue'
import SharePopup from '@/root-components/share-popup/index.vue'
import PosterPopup from './components/posterPopup.vue'
import { btnCollector } from '@/utils/tools.js'

export default {
  name: 'AiDrawingWorksList',
  components: {
    GenerateFail,
    GenerateLoading,
    CollectItem,
    SharePopup,
    PosterPopup
  },
  data() {
    return {
      currentTab: 'record',
      // 标签页
      tabs: [
        { name: '毛坯出图', type: 'draw_blank' },
        { name: '旧房改造', type: 'draw_past_house' },
        { name: '精装布置', type: 'draw_hardcover' },
        { name: '墙体出图', type: 'draw_wall' },
        { name: '案例出图', type: 'draw_case' }
      ],
      activeTabIndex: 0,
      params: {
        drawType: 'draw_blank',
        pageNo: 1,
        pageSize: 10
      },
      loading: 'nomore',
      // 作品列表
      worksList: [],
      total: 0,
      selectCollectItem: null
    }
  },
  computed: {
    filteredWorks() {
      const activeType = this.tabs[this.activeTabIndex].type
      return this.worksList.filter((work) => work.type === activeType)
    },
    shareData() {
      return {
        drawType: 'draw_blank',
        saveShareType: 'collect_share',
        drawId: '',
        shareType: 'ai-drawing',
        businessType: 'AI_DRAW',
        sourceChannel: '140309656',
        sharePage: 'pages/saleTool/pages-business/ai-drawing/detail',
        fromApplication: 'sale-tool'
      }
    }
  },
  methods: {
    formatDate,
    aiShareConfrim(item) {
      this.selectCollectItem = item
      this.shareData.drawId = item.id
      btnCollector(`sale-tool-ai-drawing-detail-share`)
      setTimeout(() => {
        this.$refs.SharePopup.show()
      }, 100)
    },
    async openPoster() {
      // 生成海报分享图
      this.$refs.PosterPopupRef?.show(this.selectCollectItem?.prototypeAttachments[0].ossKey, this.selectCollectItem?.attachments[0].ossKey)
    },
    toggleTab(tab) {
      this.currentTab = tab
      if (this.currentTab === 'record') {
        this.switchTab(0)
      } else {
        this.getCollectList()
      }
    },
    // 获取收藏
    async getCollectList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageNo = pageNo
      pageNo === 1 && (this.worksList = [])
      const reqParams = {
        ...this.params,
        businessType: 'ai_draw_collect',
        selectAttachment: true
      }
      delete reqParams.drawType
      const { status, message, data } = await this.$http('business/getCollectList', reqParams)
      this.loading = 'success'
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '获取收藏列表失败')
        return
      }
      const records = data.records || []
      this.worksList = pageNo === 1 ? records : this.worksList.concat(records)
      console.log('this.worksList===')
      console.log(this.worksList)
      this.total = data?.total || 0
    },
    // 切换标签
    switchTab(index) {
      this.activeTabIndex = index
      this.params.drawType = this.tabs[index].type
      this.params.pageNo = 1
      this.fetchWorksList()
    },
    // 获取作品列表
    async fetchWorksList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageNo = pageNo
      pageNo === 1 && (this.worksList = [])
      const { status, message, data } = await this.$http('business/getAiDrawSchemeList', this.params)
      this.loading = 'success'
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '获取作品列表失败')
        return
      }
      const records = data.records || []
      this.worksList = pageNo === 1 ? records : this.worksList.concat(records)
      this.total = data?.total || 0
    },
    // 上拉加载
    async reachBottom() {
      if (this.total > this.worksList.length) {
        if (this.currentTab === 'record') {
          await this.fetchWorksList(this.params.pageNo + 1)
        } else {
          await this.getCollectList(this.params.pageNo + 1)
        }
      }
    },
    // 重试AI绘图
    async retryAiDrawing(item) {
      const { status, message } = await this.$http('business/retryAiDrawScheme', { id: item.id })
      if (!status) {
        this.$Toast(message || '重新发起AI绘图失败')
        return
      }
      this.$Toast('已重新发起')
      this.fetchWorksList()
    },
    // 跳转AI绘图详情
    toAiDrawingDetail(item) {
      this.$jumpTo({
        name: 'ai-drawing-works-detail',
        params: { drawId: item.id }
      })
    }
  },
  onLoad(options) {
    this.params.drawType = options?.drawType || 'draw_blank'
    this.currentTab = options?.currentTab || 'record'
    this.activeTabIndex = this.tabs.findIndex((tab) => tab.type === this.params.drawType) || 0
    if (this.currentTab === 'record') {
      this.fetchWorksList()
    } else if (this.currentTab === 'collect') {
      this.getCollectList()
    }
  }
}
</script>

<style lang="scss" scoped>
.ai-drawing-works-container {
  background: #030812;
}
.works-header {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 0 0 24rpx 24rpx;
  padding: 18rpx 36rpx 24rpx;
}

.works-title {
  font-weight: 600;
  font-size: 32rpx;
  color: rgba(255, 255, 255, 0.8);
  margin-right: 46rpx;
  &.active {
    font-size: 40rpx;
    color: #ffffff;
  }
}
.filter-tabs {
  overflow-x: auto;
  white-space: nowrap;
}
.filter-tab {
  height: 76rpx;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16rpx;
  line-height: 76rpx;
  font-weight: 400;
  font-size: 28rpx;
  color: #fff;
  text-align: center;
  margin-left: 12rpx;
  box-sizing: border-box;
  padding: 0 14rpx;
  max-width: 150rpx;
  &:first-child {
    margin-left: 0;
  }

  &.active {
    background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
    color: #fff;
    border: none;
  }
}

.works-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
  .works-content-item {
    width: 339rpx;
    margin-bottom: 24rpx;
  }
}

.work-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12rpx;
  margin-bottom: 24rpx;
  padding: 43rpx 24rpx 36rpx;
}

.afresh-generate-btn {
  height: 64rpx;
  background-image: linear-gradient(90deg, #3bdeff 0%, #7235ff 100%);
  border-radius: 12rpx;
  line-height: 64rpx;
  font-weight: 400;
  font-size: 24rpx;
  color: #ffffff;
  text-align: center;
  padding: 0 24rpx;
}

.work-date {
  font-weight: 600;
  font-size: 24rpx;
  color: #fff;
  margin-right: 24rpx;
}

.work-status {
  font-weight: 400;
  font-size: 28rpx;
  color: #43fff6;
}

.work-images {
  margin-top: 24rpx;
}

.image-scroll {
  width: 100%;
}

.image-scroll-content {
  display: flex;
}
.style-effect {
  margin-left: 24rpx;
  &:first-child {
    margin-left: 0;
  }
}
.image-item {
  margin-left: 24rpx;
  border-radius: 16rpx;
  overflow: hidden;
  min-width: 186rpx;
  height: 139rpx;
  &:first-child {
    margin-left: 0;
  }
}
</style>
