<template>
  <view class="group-event">
    <sl-scroll-list
      ref="scrollList"
      :list="dataList"
      :total="total"
      :loading="loading"
      @reachBottom="reachBottom"
      :customStyle="scrollStyle"
      :scrollTop="scrollToTop"
    >
      <template slot="content" v-if="dataList.length">
        <view class="content" v-for="item in dataList" :key="item" :id="`article-${item.id}`">
          <view class="top" @click="jumpToDetail(item)">
            <view class="top-left">
              <view class="title op-flex" :class="{ read: item.isView }">
                <view class="new" v-if="item.newMark">new</view>
                {{ item.title }}
              </view>
              <scroll-view scroll-x class="tags-box">
                <view class="tag" v-for="(tag, tagIndex) in item.tagList" :key="tagIndex">{{ tag.tagValue }}</view>
              </scroll-view>
            </view>
            <sl-image-custom
              width="200rpx"
              mode="widthFix"
              :src="handlePath(item.coverImage || DEFAULT_NO_DATA_IMAGE, 720)"
            ></sl-image-custom>
          </view>
          <view class="bottom">
            <view class="bottom-left">
              <view class="top" v-if="item.isTop">置顶</view>
              <view>{{ item.publishDepartment }}</view>
            </view>
            <view class="time-box">
              <view>{{ item.publishDt ? $u.timeFormat(item.publishDt, 'yyyy-mm-dd hh:MM') : '' }}</view>
              <view class="op-m-l-lg">
                <u-icon name="eye" labelSize="22rpx" labelColor="#999" :label="item.viewCount" size="15"></u-icon>
              </view>
            </view>
          </view>
        </view>
      </template>
    </sl-scroll-list>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
export default {
  props: {
    catalog: {
      type: Object,
      default: () => {}
    },
    scrollTop: {
      type: String,
      default: ''
    },
    articleId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      dataList: [],
      total: 0,
      loading: 'success',
      params: {
        articleStatus: 'published',
        searchType: 'mtds_superguide',
        sortList: [
          {
            col: 'is_top',
            desc: true
          },
          {
            col: 'publish_dt',
            desc: true
          }
        ],
        searchKeyword: '',
        // catalogId: '',
        pageNo: 1,
        pageSize: 10
      },
      scrollToTop: ''
    }
  },
  computed: {
    scrollStyle() {
      return { height: `calc(100vh - ${this.scrollTop})` }
    }
  },
  methods: {
    handlePath,
    jumpToDetail(item) {
      this.$emit('handleClick', item)
      item.viewCount++
      item.isView = true
      if (item?.linkType === 'H5' && item?.h5url) {
        this.$jumpTo({
          name: 'group-info-webviwe',
          params: {
            page: encodeURIComponent(item.h5url),
            opCollectId: 'sale-tool-page-h5-group-info'
          }
        })
        return
      }
      this.$jumpTo({
        name: 'group-info-detail',
        params: { id: item.id }
      })
    },
    async getDataList(pageNo = 1) {
      // if (!this.params.catalogId) {
      //   return
      // }
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('business/selectArticlePage', {
          ...this.params
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        if (!data.records.length) {
          this.dataList = []
        } else {
          const records = data.records.map((item) => {
            item.content = item.content && JSON.parse(item.content)
            return item
          })
          this.dataList = pageNo === 1 ? records : this.dataList.concat(records)
          if (this.articleId) {
            setTimeout(() => {
              this.scrollToArticle()
            }, 2000)
          }
        }
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    reachBottom() {
      this.getDataList(this.params.pageNo + 1)
    },
    async initData(params = null) {
      // this.params.catalogId = this.catalog.catalogId
      if (params) {
        Object.keys(params).forEach((key) => {
          this.params[key] = params[key]
        })
      } else {
        this.params.catalogId = this.catalog.catalogId
      }
      if (params && params.catalogId) {
        this.params.catalogId = params.catalogId
        delete this.params.catalogIdList
      }
      if (params && params.catalogIdList) {
        this.params.catalogIdList = params.catalogIdList
        delete this.params.catalogId
      }
      await this.getDataList()
    },
    async scrollToArticle() {
      const query = uni.createSelectorQuery().in(this)
      query.select(`#article-${this.articleId}`).boundingClientRect()
      query.selectViewport().scrollOffset()
      query.exec((res) => {
        if (res[0]) {
          this.scrollToTop = res[0].top - parseInt(this.scrollTop.slice(0, -2))
        }
      })
    }
  }
}
</script>

<style lang="scss" scope>
.group-event {
  .content {
    padding: 24rpx;
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .top-left {
        width: calc(100vw - 260rpx);
        .title {
          font-size: 30rpx;
          font-weight: 500;
          color: #333;
          &.read {
            color: #999;
          }
          .new {
            background: #f0554c;
            color: #fff;
            font-size: 22rpx;
            font-weight: 400;
            padding: 0 6rpx;
            border-radius: 6rpx;
            margin-right: 10rpx;
            height: 30rpx;
            line-height: 26rpx;
            margin-top: 7rpx;
          }
        }
        .tags-box {
          margin-top: 16rpx;
          white-space: nowrap;
          .tag {
            margin-right: 12rpx;
            font-size: 22rpx;
            color: #4378ff;
            font-weight: 400;
            border-radius: 4rpx;
            border: 1rpx solid #4378ff;
            padding: 6rpx 12rpx;
            display: inline-block;
          }
        }
      }
    }
    .bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 20rpx;
      .bottom-left {
        font-size: 24rpx;
        font-weight: 400;
        display: flex;
        color: #999;
        .top {
          color: #ff3b30;
          margin-right: 24rpx;
        }
      }
      .time-box {
        display: flex;
        align-items: center;
        font-size: 22rpx;
        color: #999;
      }
    }
  }
}
</style>
