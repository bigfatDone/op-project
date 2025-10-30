<template>
  <view class="moment-materials" id="content">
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
        <view class="poster">
          <view class="my-collection" @click="jumpToCollection">
            <text>我的收藏</text>
            <u-icon name="arrow-right" color="#4378ff" size="24rpx"></u-icon>
          </view>
          <sl-image-custom width="100%" height="422rpx" mode="aspectFill" :src="handlePathV2(catalog['picture'])"></sl-image-custom>
          <view class="card-info">
            <view class="card-info-name">{{ callingCardInfo.name }}</view>
            <sl-image-custom
              width="110rpx"
              height="110rpx"
              radius="20rpx"
              mode="aspectFill"
              :src="handlePathV2(callingCardInfo.avatar)"
            ></sl-image-custom>
          </view>
        </view>
        <GroupItem
          v-for="(item, index) in dataList"
          :key="item.id"
          :id="`article-${item.id}`"
          :item="item"
          :index="index"
          :onlyOboLi="onlyOboLi"
          :ucMpCodeUrl="ucMpCodeUrl"
          :iHomeMpCodeUrl="iHomeMpCodeUrl"
        ></GroupItem>
        <!-- <view class="content" v-for="(item, index) in dataList" :key="item" :id="`article-${item.id}`">
          <view class="top">
            <scroll-view scroll-x class="tags-box">
              <view class="tag" v-for="(tag, tagIndex) in getTagList(item)" :key="tagIndex">
                <u-tag :text="tag.tagValue" borderColor="#4378ff" plain size="mini"></u-tag>
              </view>
            </scroll-view>
            <view class="time-box">
              <view>{{ item.publishDt ? $u.timeFormat(item.publishDt, 'yyyy-mm-dd hh:MM:ss') : '' }}</view>
            </view>
          </view>
          <view class="content-title">
            <view
              class="title"
              :style="{ '-webkit-line-clamp': item.isMore ? 5 : 100 }"
              v-if="item.content.materialContent"
              v-html="replaceContent(item.content.materialContent)"
            ></view>
            <view v-else></view>
            <view class="copy-box op-flex">
              <text v-if="item.content.materialContent" class="copy-btn" @click="copyLink(item)">复制</text>
              <text
                v-if="item.content && item.content.imageVideoList && item.content.imageVideoList.length"
                class="copy-btn"
                @click="downloadImage(item)"
              >
                下载
              </text>
            </view>
          </view>
          <view class="image-list">
            <template v-if="item.content && item.content.imageVideoList && item.content.imageVideoList.length === 1">
              <view class="image-box-100" v-for="(items, indexs) in item.content.imageVideoList" :key="indexs">
                <sl-image-custom
                  v-if="isImage(items.ossKey)"
                  width="100%"
                  height="380rpx"
                  mode="aspectFill"
                  radius="10rpx"
                  isPreview
                  :previewImages="item.content.imageList"
                  :watermark="true"
                  :watermarkImage="onlyOboLi ? iHomeMpCodeUrl : ucMpCodeUrl"
                  :src="handlePathV2(items.ossKey)"
                ></sl-image-custom>
                <sl-video
                  v-if="isVideo(items.ossKey)"
                  :src="handlePathV2(items.ossKey)"
                  :poster="handlePathV2(item.coverImage)"
                  :previewVideos="item.content.videoList"
                  width="100%"
                  height="380rpx"
                  radius="10rpx"
                  iconColor="#fff"
                  isPreview
                ></sl-video>
              </view>
            </template>
            <template v-else>
              <view
                class="image-box"
                v-for="(items, indexs) in item.content.imageVideoList"
                :key="indexs"
                :style="{ marginRight: (indexs + 1) % 3 ? '2%' : '0' }"
              >
                <sl-image-custom
                  v-if="isImage(items.ossKey)"
                  width="100%"
                  height="200rpx"
                  mode="aspectFill"
                  radius="10rpx"
                  isPreview
                  :previewImages="item.content.imageList"
                  :watermark="true"
                  :watermarkImage="onlyOboLi ? iHomeMpCodeUrl : ucMpCodeUrl"
                  :src="handlePathV2(items.ossKey)"
                ></sl-image-custom>
                <sl-video
                  v-if="isVideo(items.ossKey)"
                  :src="handlePathV2(items.ossKey)"
                  :poster="handlePathV2(item.coverImage)"
                  :previewVideos="item.content.videoList"
                  width="100%"
                  height="200rpx"
                  radius="10rpx"
                  iconColor="#fff"
                  isPreview
                ></sl-video>
              </view>
            </template>
          </view>
          <view class="control-box">
            <view class="control-box-left"></view>
            <view @click="handleStarClick(index)" class="control-box-right">
              <u-icon
                v-if="!item.isStar"
                :label="`收藏`"
                labelPos="right"
                labelSize="30rpx"
                labelColor="#666"
                name="star"
                color="#666"
                size="20"
              ></u-icon>
              <u-icon
                v-else
                :label="`已收藏`"
                labelPos="right"
                labelSize="30rpx"
                labelColor="#4478FF"
                name="star-fill"
                color="#4478FF"
                size="20"
              ></u-icon>
            </view>
          </view>
        </view> -->
      </template>
    </sl-scroll-list>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePathV2 } from '@/utils/tools'
import env from '@/utils/env'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import { isImage, isVideo } from '@/utils/tools'
import GroupItem from './group-item.vue'
export default {
  components: { GroupItem },
  props: {
    catalog: {
      type: Object,
      default: () => {}
    },
    scrollTop: {
      type: String,
      default: ''
    },
    ucMpCodeUrl: {
      type: String,
      default: ''
    },
    iHomeMpCodeUrl: {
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
        catalogId: '',
        pageNo: 1,
        pageSize: 5
      },
      callingCardInfo: null,
      scrollToTop: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    scrollStyle() {
      return { height: `calc(100vh - ${this.scrollTop})` }
    },
    // 登录用户所属营销线
    belongMarketClassifyList() {
      const belongMarketClassifyList = this?.userInfo?.belongMarketClassifyList || []
      return belongMarketClassifyList.reduce((prev, next) => {
        if (next?.belongMarketClassify && !prev.includes(next.belongMarketClassify)) {
          prev.push(next.belongMarketClassify)
        }
        return prev
      }, [])
    },
    // 只存在欧铂丽事业线
    onlyOboLi() {
      return this.belongMarketClassifyList.length === 1 && this.belongMarketClassifyList.includes('OB-OBL1')
    }
  },
  methods: {
    isImage,
    isVideo,
    handlePathV2(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    jumpToCollection() {
      this.$jumpTo({
        name: 'group-info-collection',
        params: {
          catalogId: this.catalog.catalogId,
          articleId: this.articleId,
          ucMpCodeUrl: this.ucMpCodeUrl,
          iHomeMpCodeUrl: this.iHomeMpCodeUrl
        }
      })
    },
    handleStarClick(index) {
      this.$set(this.dataList[index], 'isStar', !this.dataList[index].isStar)
    },
    copyLink(item) {
      uni.setClipboardData({
        data: item.content.materialContent + item.content.materialUrl
      })
    },
    replaceContent(str) {
      return str.replace(/(\r\n)|(\n)/g, '<br>')
    },
    handleShowMore(item) {
      item.isMore = !item.isMore
    },
    downloadImage(item) {
      if (!item.content.imageVideoList) {
        return
      }
      const imageList =
        item.content &&
        item.content.imageVideoList.map((image) => {
          return image.ossKey
        })
      const _downloadIVMpCodeUrl = this.onlyOboLi ? this.iHomeMpCodeUrl : this.ucMpCodeUrl
      this.$storage.setItem('downloadIVMpCodeUrl', _downloadIVMpCodeUrl)
      this.$storage.setItem('downloadIV', [...new Set(imageList)])
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          biType: 'group-info'
        }
      })
    },
    // 获取名片信息
    async getBizcard() {
      const { status, data, message } = await this.$http('callingCard/getBizcard', {}, { loading: false })
      if (!status) {
        uni.showToast({ title: message || '名片信息获取失败', icon: 'none' })
        return
      }
      if (data) {
        this.callingCardInfo = data
      }
    },
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      if (!this.params.catalogId) {
        return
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
          const ids = []
          const records = data.records.map((item) => {
            item.content = item.content && JSON.parse(item.content)
            if (item.content?.imageVideoList) {
              item.content.imageList = item.content.imageVideoList
                .filter((items) => {
                  return isImage(items.ossKey)
                })
                .map((items) => {
                  return items.ossKey
                })
              item.content.videoList = item.content.imageVideoList
                .filter((items) => {
                  return isVideo(items.ossKey)
                })
                .map((items) => {
                  return items.ossKey
                })
            }
            ids.push(item.id)
            return item
          })
          this.dataList = pageNo === 1 ? records : this.dataList.concat(records)
          // 增加流量量
          ids.length && this.saveBehavior(ids)
          if (this.articleId) {
            setTimeout(() => {
              this.scrollToArticle()
            }, 500)
          }
        }
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    getTagList(item) {
      const tagList = item?.tagList?.length ? item?.tagList || [] : item?.labelList || []
      return tagList.reduce((prev, next) => {
        next.tagValue = next?.tagValue || next?.labelName || ''
        prev.push(next)
        return prev
      }, [])
    },
    // 上报浏览行为
    async saveBehavior(ids) {
      try {
        const { status, message } = await this.$http('business/saveBehavior', {
          businessType: 'cms_article',
          businessIdList: ids,
          actionType: 'view',
          appType: 'C',
          appCode: env.appCode,
          subAppCode: env.subAppCode
        })
        if (!status) {
          this.$Toast(message)
          return
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    reachBottom() {
      this.getDataList(this.params.pageNo + 1)
    },
    async initData(params = null) {
      this.params.catalogId = this.catalog.catalogId
      if (params) {
        Object.keys(params).forEach((key) => {
          this.params[key] = params[key]
        })
      }
      await this.getBizcard()
      await this.getDataList()
      uni.$on('update-group-info', (item, index) => {
        this.$set(this.dataList[index], 'isCollect', item.isCollect)
      })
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
  },
  onUnmounted() {
    uni.$off('update-group-info')
  }
}
</script>

<style lang="scss" scope>
.moment-materials {
  .poster {
    position: relative;
    margin-bottom: 60rpx;
    .my-collection {
      background-color: rgba($color: #ffffff, $alpha: 0.6);
      padding: 8rpx 12rpx;
      border-radius: 8rpx 0 0 8rpx;
      display: flex;
      align-items: center;
      position: absolute;
      right: 0;
      top: 100rpx;
      z-index: 999;

      font-size: 28rpx;
      color: #4378ff;
    }
    .card-info {
      position: absolute;
      bottom: -36rpx;
      right: 36rpx;
      display: flex;
      .card-info-name {
        padding: 20rpx 16rpx 0 0;
        color: #fff;
        font-size: 24rpx;
        font-weight: 400;
      }
    }
  }
  .content {
    padding: 48rpx 40rpx 40rpx;
    border-bottom: 16rpx solid #f5f5f5;
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      .tags-box {
        white-space: nowrap;
        width: 50%;
        .tag {
          display: inline-block;
          margin-right: 12rpx;
        }
      }
      .time-box {
        display: flex;
        align-items: center;
        font-size: 22rpx;
        color: #999;
        .eye {
          margin-right: 24rpx;
        }
      }
    }
    .content-title {
      display: flex;
      justify-content: space-between;
      margin-top: 22rpx;
      .title {
        flex: 1;
        font-size: 32rpx;
        font-weight: 400;
        word-break: break-all;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 5;
        -webkit-box-orient: vertical;
      }
      .copy-box {
        width: 120rpx;
        display: flex;
        align-items: flex-end;
        flex-direction: column;
        .copy-btn {
          margin-bottom: 16rpx;
          width: 96rpx;
          height: 50rpx;
          line-height: 50rpx;
          text-align: center;
          font-size: 24rpx;
          font-weight: 400;
          color: #fff;
          background: #4378ff;
          border-radius: 6rpx;
        }
        .more-btn {
          color: #4378ff;
          font-size: 22rpx;
          padding-left: 20rpx;
          align-self: flex-start;
        }
      }
    }
    .image-list {
      margin-top: 24rpx;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      .image-box-100 {
        width: 100%;
      }
      .image-box {
        width: 32%;
        margin-right: 2%;
        margin-bottom: 12rpx;
      }
    }
    .control-box {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 12rpx;
    }
  }
}
</style>
