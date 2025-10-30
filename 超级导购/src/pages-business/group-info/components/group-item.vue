<template>
  <view class="content">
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
      <!--eslint-disable vue/no-v-text-v-html-on-component-->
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
      <view @click="handleStarClick(item)" class="control-box-right">
        <u-icon
          v-if="!item.isCollect"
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
  </view>
</template>

<script>
import env from '@/utils/env'
import { handlePathV2 } from '@/utils/tools'
import { isImage, isVideo } from '@/utils/tools'
export default {
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    onlyOboLi: {
      type: Boolean,
      default: false
    },
    index: {
      type: Number,
      default: 0
    },
    ucMpCodeUrl: {
      type: String,
      default: ''
    },
    iHomeMpCodeUrl: {
      type: String,
      default: ''
    }
  },
  methods: {
    isImage,
    isVideo,
    handlePathV2(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    async handleStarClick(item) {
      const { status, message } = await this.$http(
        item.isCollect ? 'business/cancelBehavior' : 'business/saveBehavior',
        {
          businessType: 'cms_article',
          businessIdList: item.id,
          actionType: 'collect',
          appType: 'C',
          appCode: env.appCode,
          subAppCode: env.subAppCode
        },
        { loading: false }
      )
      if (!status) {
        uni.showToast({ title: message || '操作失败', icon: 'none' })
        return
      }
      this.item.isCollect = !this.item.isCollect
      // this.$set(item, 'isCollect', !item.isCollect)
      uni.$emit('update-group-info', this.item, this.index)
      uni.$emit('update-collection', this.item, this.index)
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

    getTagList(item) {
      const tagList = item?.tagList?.length ? item?.tagList || [] : item?.labelList || []
      return tagList.reduce((prev, next) => {
        next.tagValue = next?.tagValue || next?.labelName || ''
        prev.push(next)
        return prev
      }, [])
    }
  }
}
</script>

<style lang="scss" scope>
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
</style>
