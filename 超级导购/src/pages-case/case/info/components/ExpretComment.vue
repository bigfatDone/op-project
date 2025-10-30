<template>
  <view>
    <view class="comment-btn" @click="showComment = true" v-if="isSpecial && caseExist && ['PASS', 'NO_PASS'].includes(auditStatus)">
      总部专家点评
    </view>
    <view class="comment-popup" v-else>
      <view class="common-popup-cell">
        <view class="common-popup-cell-title comment-label">审核状态</view>
        <view class="common-popup-cell-content comment-value">{{ auditStatusText[auditStatus] }}</view>
      </view>
      <view class="common-popup-cell" v-if="auditStatus !== 'AUDITING'">
        <view class="common-popup-cell-title comment-label">{{ isSpecial ? '专家点评：' : '原因：' }}</view>
        <view class="common-popup-cell-content comment-value">{{ detail.auditRemark || '暂无' }}</view>
      </view>
      <view
        class="common-popup-cell"
        v-if="auditStatus !== 'AUDITING' && detail && detail.auditAttachmentList && detail.auditAttachmentList.length"
      >
        <view class="common-popup-cell-title comment-label" style="width: 200rpx">点评附件：</view>
        <view class="common-popup-cell-content">
          <view class="content-list" v-for="(item, index) in detail.auditAttachmentList" :key="index">
            <sl-image-custom
              :setBgColor="false"
              :width="isImage(item.ossKey || item.path) ? '400rpx' : '100rpx'"
              :height="isImage(item.ossKey || item.path) ? '300rpx' : '100rpx'"
              mode="aspectFill"
              isPreview
              :src="getSuffixImage(item.ossKey || item.path)"
            ></sl-image-custom>
            <view class="btn" v-if="!isImage(item.ossKey || item.path)" @click="copyLink(item)">复制链接</view>
          </view>
        </view>
      </view>
    </view>
    <u-popup mode="center" :show="showComment" round="10" :safeAreaInsetBottom="false">
      <view class="comment-popup">
        <view class="common-popup-cell">
          <view class="common-popup-cell-title">专家点评：</view>
          <view class="common-popup-cell-content">{{ detail.auditRemark }}</view>
        </view>
        <view class="common-popup-cell">
          <view class="common-popup-cell-title" style="width: 200rpx">点评附件：</view>
          <view class="common-popup-cell-content common-popup-cell-scroll">
            <view class="content-list" v-for="(item, index) in detail.auditAttachmentList" :key="index">
              <sl-image-custom
                :setBgColor="false"
                :width="isImage(item.ossKey || item.path) ? '400rpx' : '100rpx'"
                :height="isImage(item.ossKey || item.path) ? '300rpx' : '100rpx'"
                mode="aspectFill"
                isPreview
                :src="getSuffixImage(item.ossKey || item.path)"
              ></sl-image-custom>
              <view class="btn" v-if="!isImage(item.ossKey || item.path)" @click="copyLink(item)">复制链接</view>
            </view>
          </view>
        </view>
      </view>
      <view
        @click="showComment = false"
        style="height: 80rpx; line-height: 80rpx; text-align: center; color: #4367ff; border-top: 1rpx solid #e5e5e5"
      >
        关闭
      </view>
    </u-popup>
  </view>
</template>

<script>
// caseDetail.activityId && ['2', '8'].includes(caseDetail.activityId)
import { isImage, isVideo, handlePathV2 } from '@/utils/tools'
import { copyText } from '@/utils/uniapi'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
import { mapGetters } from 'vuex'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/attachment-format/`
export default {
  props: {
    caseDetail: {
      type: Object,
      default: () => ({})
    },
    caseExist: {
      type: Boolean,
      default: false
    },
    auditStatus: {
      type: String,
      default: ''
    },
    detail: {
      type: [Object, null],
      default() {
        return null
      }
    }
  },
  data() {
    return {
      showComment: false,
      auditStatusText: {
        NO_PASS: '审核不通过',
        PASS: '已通过',
        AUDITING: '审核中',
        AUDIT_FAIL: '审核失败'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    userId() {
      return this?.userInfo?.id
    },
    isSpecial() {
      const activityId = this?.caseDetail?.activityId || ''
      return activityId && ['2', '8'].includes(activityId)
    }
  },
  methods: {
    isImage,
    handlePath(path) {
      return handlePathV2({ path, process: 720 })
    },
    getSuffixImage(ossKey) {
      if (!ossKey) {
        return ''
      }
      const ossKeyArr = ossKey.split('.')
      const suffix = ossKeyArr[ossKeyArr.length - 1]
      const SUFFIX = suffix.toUpperCase()
      let path = ''
      if (isImage(ossKey)) {
        return this.handlePath(ossKey || DEFAULT_NO_DATA_IMAGE)
      }
      if (isVideo(ossKey)) {
        path = imageOssPath + 'MP4.png'
        return this.handlePath(path || DEFAULT_NO_DATA_IMAGE)
      }
      path = imageOssPath + SUFFIX + '.png'
      return this.handlePath(path || DEFAULT_NO_DATA_IMAGE)
    },
    async copyLink(item) {
      copyText(this.handlePath(item.path), '', false, '复制成功，请到浏览器打开')
    }
  }
}
</script>

<style lang="scss" scoped>
.comment-btn {
  color: #666;
  font-size: 24rpx;
  background: #4378ff;
  color: #fff;
  padding: 10rpx 20rpx;
  border-radius: 10rpx;
}
.comment-label {
  font-weight: 400;
  font-size: 28rpx;
  color: #000;
}
.comment-value {
  font-weight: 400;
  font-size: 26rpx;
  color: #333;
}
.btn {
  width: 150rpx;
  text-align: center;
  height: 60rpx;
  line-height: 60rpx;
  font-size: 26rpx;
  border-radius: 36rpx;
  font-weight: 400;
  color: #fff;
  background: #4367ff;
  margin-left: 36rpx;
}
.comment-popup {
  width: 700rpx;
  padding: 32rpx 24rpx;
  box-sizing: border-box;
  .common-popup-cell {
    display: flex;
    margin-bottom: 24rpx;
    .common-popup-cell-title {
      width: 200rpx;
    }
    .common-popup-cell-content {
      flex: 1;
      .content-list {
        display: flex;
        align-items: center;
        margin-bottom: 10rpx;
      }
    }
    .common-popup-cell-scroll {
      max-height: 600rpx;
      overflow-y: scroll;
    }
  }
}
</style>
