<template>
  <view class="moment-materials" v-if="!!item">
    <view class="top op-flex-y-center">
      <scroll-view scroll-x class="tags-box">
        <view class="tag" v-for="(tag, ti) in tagList" :key="ti">{{ tag }}</view>
      </scroll-view>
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
    <view
      class="title"
      :style="{ '-webkit-line-clamp': item.isMore ? 5 : 100 }"
      v-if="item.content.materialContent"
      v-html="replaceContent(item.content.materialContent)"
    ></view>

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

    <view class="time-box">{{ item.publishDt ? $u.timeFormat(item.publishDt, 'yyyy-mm-dd hh:MM:ss') : '' }}</view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePathV2 } from '@/utils/tools'
import env from '@/utils/env'
import { isImage, isVideo } from '@/utils/tools'
export default {
  props: {
    ucMpCodeUrl: {
      type: String,
      default: ''
    },
    iHomeMpCodeUrl: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      item: null,
      params: {
        articleStatus: 'published',
        searchType: 'mtds_superguide',
        sortList: [
          // {
          //   col: 'is_top',
          //   desc: true
          // },
          {
            col: 'publish_dt',
            desc: true
          }
        ],
        searchKeyword: '',
        catalogId: '',
        pageNo: 1,
        pageSize: 1
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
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
    },
    tagList() {
      const tagList = this.item?.tagList?.length ? this.item?.tagList || [] : this.item?.labelList || []
      return tagList.map((x) => x?.tagValue || x?.labelName || '')
    }
  },
  methods: {
    isImage,
    isVideo,
    handlePathV2(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    copyLink(item) {
      uni.setClipboardData({
        data: item.content.materialContent + item.content.materialUrl
      })
    },
    replaceContent(str) {
      return str.replace(/(\r\n)|(\n)/g, '<br>')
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
    async getData() {
      const { status, data, message } = await this.$http('business/selectArticlePage', this.params)
      if (!status || !data.records.length) {
        this.$Toast(message || '朋友圈素材获取失败')
        return
      }
      const item = data.records[0]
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
      this.item = item
      // 增加流量量
      this.saveBehavior([this.item.id])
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
    async init() {
      const catalogIdObj = { PRO: '883317183912124418', UAT: '883314641580232704' }
      this.params.catalogId = catalogIdObj[env.nodeEnvType]
      await this.getData()
    }
  }
}
</script>

<style lang="scss" scope>
.moment-materials {
  margin: 0 24rpx;
  padding: 30rpx 24rpx 18rpx;
  background: #fff;
  border-radius: 16rpx;

  .tags-box {
    white-space: nowrap;
    width: calc(100% - 216rpx);
    .tag {
      display: inline-block;
      margin-right: 12rpx;
      line-height: 48rpx;
      background: #f1f5ff;
      border-radius: 6rpx;
      padding: 0 12rpx;
      font-family: PingFangSC-Regular;
      font-weight: 400;
      font-size: 24rpx;
      color: #4378ff;
    }
  }
  .copy-btn {
    padding: 0 24rpx;
    line-height: 50rpx;
    background: #4378ff;
    border-radius: 25rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #fff;
    margin-left: 12rpx;
  }

  .title {
    margin: 23rpx 0 18rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    line-height: 48rpx;
    word-break: break-all;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 5;
    -webkit-box-orient: vertical;
  }

  .image-list {
    margin-top: 24rpx;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    .image-box-100 {
      width: 100%;
      margin-bottom: 12rpx;
    }
    .image-box {
      width: 32%;
      margin-right: 2%;
      margin-bottom: 12rpx;
    }
  }
  .time-box {
    color: #999;
    line-height: 33rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    text-align: right;
  }
}
</style>
