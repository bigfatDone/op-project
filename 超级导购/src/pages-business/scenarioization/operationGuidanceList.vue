<template>
  <view class="op-height-100">
    <view class="">
      <view class="scroll-content">
        <sl-scroll-list
          listId="loopImageList"
          :list="dataList"
          :total="total"
          @reachBottom="reachBottom"
          :loading="loadStatus"
          :customStyle="scrollStyle"
          ref="opScrollList"
        >
          <view class="wording-list op-flex-column op-p-t-20" v-if="dataList.length" slot="content">
            <view class="op-p-20 op-m-b-20 op-bg-fff" v-for="(item, index) in dataList" :key="index" @click="goToPage(item)">
              <view>
                <sl-image-custom
                  :lazyLoad="true"
                  mode="widthFix"
                  width="100%"
                  radius="16rpx"
                  :src="handlePath(item.coverImage || DEFAULT_NO_DATA_IMAGE, 720)"
                ></sl-image-custom>
              </view>
              <view class="op-p-30 cms_list_title">{{ item.title }}</view>
            </view>
          </view>
          <template v-if="!dataList.length">
            <u-empty mode="list" text="抱歉，暂无相关数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
          </template>
        </sl-scroll-list>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
export default {
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      catalogId: '',
      dataList: [],
      videoHeight: '',
      loadStatus: '',
      isLoadEnd: 0,
      scrollTop: '10rpx',
      sortList: [
        {
          col: 'is_top',
          desc: 'true'
        },
        {
          col: 'sort',
          desc: 'true'
        },
        {
          col: 'create_dt',
          desc: 'true'
        }
      ]
    }
  },
  computed: {
    videoStyle() {
      return this.videoHeight ? `height:${this.videoHeight}px` : ''
    },
    scrollStyle() {
      return { height: `calc(100vh - ${this.scrollTop})` }
    }
  },
  methods: {
    handlePath,
    handleFile(file) {
      if (!file.ossKey) {
        return ''
      }
      return handlePath(file.ossKey, 1024)
    },
    isVideo(file) {
      const suffix = file.ossKey.split('.')[1]
      return ['mp4', 'avi'].includes(suffix)
    },
    goToPage(item) {
      this.$jumpTo({ name: 'scene-operation-guidance', params: { articleId: item.id, title: item.title } })
    },
    async getMcsDetail() {
      if (this.loadStatus === 'loading') {
        return false
      }
      if (!this.catalogId) {
        return
      }
      this.loadStatus = 'loading'

      const { status, data } = await this.$http('business/selectArticlePage', {
        searchType: 'mtds_superguide',
        catalogId: this.catalogId,
        sortList: this.sortList
      })
      if (!status) {
        this.loadStatus = 'error'
        return
      }
      this.dataList = data.records
      this.loadStatus = 'success'
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loadStatus = ''
    this.dataList = []
    this.getMcsDetail().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  onLoad(query) {
    this.catalogId = query?.catalogId
    this.getMcsDetail()
  }
}
</script>
<style lang="scss" scoped>
.video {
  width: 100%;
}
.wording-list .item {
  border-radius: $uni-border-radius-lg;
  border: 1rpx solid #eee;
  box-shadow: 0 0 5rpx $u-light-color;
  .iconfont {
    margin-right: $uni-spacing-row-sm;
  }
  .theme {
    font-size: 28rpx;
    color: $uni-text-color;
    font-weight: 700;
  }
  .title {
    font-size: 32rpx;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    line-clamp: 3;
    padding: 40rpx;
  }
}
.scroll-content {
  padding: 16rpx 12rpx;
  box-sizing: border-box;
  color: #666;
  // height: calc(100% - 200rpx);
  // overflow: auto;
  // overflow: hidden;
}
.cms_list_title {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}
</style>
