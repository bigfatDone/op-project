<script>
import { deepClone, handlePathV2, isImage, isVideo, objectToStyle } from '@/utils/tools'
export default {
  inject: ['titleBg'],
  props: {
    item: {
      type: Object,
      default: () => ({})
    },
    dict: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      content: null
    }
  },
  computed: {
    titleStyle() {
      return objectToStyle({
        backgroundImage: `url(${this.titleBg})`,
        backgroundSize: '200rpx',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center'
      })
    },
    previewImages() {
      const imageList = []
      const { caseIntroductionList = [], houseImageList = [], spaceList = [] } = this.item
      caseIntroductionList.forEach((introduction) => {
        introduction.imageList &&
          introduction.imageList.length &&
          introduction.imageList.forEach((image) => {
            imageList.push(image.ossKey)
          })
      })
      houseImageList.forEach((image) => {
        imageList.push(image.ossKey)
      })
      spaceList.forEach((space) => {
        const { spaceImageList = [], spaceImageDescList = [] } = space
        spaceImageList.forEach((image) => {
          imageList.push(image.coverImage.ossKey)
        })
        spaceImageDescList.forEach((desc) => {
          const { imageList: descImageList = [] } = desc
          descImageList.forEach((image) => {
            imageList.push(image.ossKey)
          })
        })
      })
      return imageList
    }
  },
  mounted() {
    if (this.item?.isRelationShowCase) {
      this.getCaseList()
    } else {
      this.content = deepClone(this.item)
    }
  },
  methods: {
    handlePath: handlePathV2,
    isImage,
    isVideo,
    async getCaseList() {
      if (!this.item?.relationShowCaseIdList.length) {
        return
      }
      const params = { articleIdList: this.item?.relationShowCaseIdList, sortDesc: true, pageNo: 1, pageSize: 100 }
      const { data, message, status } = await this.$http('business/selectArticlePage', params, { loading: 'Loading...' })
      if (!status) {
        this.$Toast(message)
        return
      }
      const caseDetail = data.records.length ? data.records[0] : {}
      if (caseDetail.articleStatus !== 'published') {
        this.$emit('hide')
        return
      }
      const caseDetailContent = caseDetail.content ? JSON.parse(caseDetail.content) : null
      this.content = caseDetailContent?.moduleList.find((mod) => mod.caseModuleTypeCode === 'ProductAppreciation')
      this.downloadContent = caseDetail.content
      this.setDownloadIV()
    },
    setDownloadIV() {
      if (!this.downloadContent) {
        return
      }
      const imgReg = /ossKey":".*?"/gi
      const arr = this.downloadContent.match(imgReg) // arr 为包含所有img标签的数组
      const urlArr = arr.map((item) => {
        const imgUrl = item.replace(/ossKey":"/g, '').replace(/"/g, '')
        return this.handlePath({ path: imgUrl, process: 720 })
      })
      const images = [...new Set(urlArr)]
      const downloadIV = this.$storage.getItem('downloadIV')
      const newImages = [...new Set(images.concat(downloadIV))]
      this.$storage.setItem('downloadIV', newImages)
    }
  }
}
</script>
<template>
  <view class="new-case-info">
    <template v-if="content && content.caseIntroductionList && content.caseIntroductionList.length">
      <view class="new-case-info-title" :style="titleStyle">案例介绍</view>
      <view class="new-case-info-content">
        <view v-for="(introduct, iindex) in content.caseIntroductionList" :key="iindex">
          <view v-if="introduct.imageList && introduct.imageList.length">
            <view v-for="(image, imageIndex) in introduct.imageList" :key="imageIndex" style="margin-bottom: 16rpx">
              <sl-image-custom
                v-if="isImage(image.ossKey)"
                :src="handlePath({ path: image.ossKey, process: 720 })"
                isPreview
                :previewImages="previewImages"
                width="100%"
                mode="widthFix"
                :radius="6"
              ></sl-image-custom>
              <sl-video
                v-if="isVideo(image.ossKey)"
                :isShow="true"
                :src="handlePath({ path: image.ossKey })"
                videoWidth="100%"
                videoHeight="380rpx"
                radius="8rpx"
                iconColor="#fff"
                :autoplay="false"
                isPreview
              ></sl-video>
            </view>
          </view>
          <view :selectable="true">{{ introduct.desc }}</view>
        </view>
      </view>
    </template>
    <template v-if="content && content.houseImageList && content.houseImageList.length">
      <view class="new-case-info-title" :style="titleStyle">户型图</view>
      <view class="new-case-info-content">
        <view class="new-case-info-images" v-for="(image, iindex) in content.houseImageList" :key="iindex">
          <sl-image-custom
            v-if="isImage(image.ossKey)"
            :src="handlePath({ path: image.ossKey, process: 720 })"
            isPreview
            :previewImages="previewImages"
            width="100%"
            mode="widthFix"
            :radius="6"
          ></sl-image-custom>
        </view>
      </view>
    </template>
    <template v-if="content && content.spaceList && content.spaceList.length">
      <view v-for="(space, index) in content.spaceList" :key="index">
        <view class="new-case-info-title" :style="titleStyle">
          {{
            space.spaceCode && dict[`ROOT_MCS_case_space_${space.spaceCode}`]
              ? dict[`ROOT_MCS_case_space_${space.spaceCode}`]
              : space.spaceName
          }}
        </view>
        <view class="new-case-info-content">
          <view class="new-case-info-images" v-for="(image, imageIndex) in space.spaceImageList" :key="imageIndex">
            <sl-image-custom
              v-if="isImage(image.coverImage.ossKey)"
              :src="handlePath({ path: image.coverImage.ossKey, process: 720 })"
              isPreview
              :previewImages="previewImages"
              width="100%"
              mode="widthFix"
              :radius="6"
            ></sl-image-custom>
            <sl-video
              v-if="isVideo(image.coverImage.ossKey)"
              :isShow="true"
              :src="handlePath({ path: image.coverImage.ossKey })"
              videoWidth="100%"
              videoHeight="380rpx"
              radius="8rpx"
              iconColor="#fff"
              :autoplay="false"
              isPreview
            ></sl-video>
          </view>
          <view v-for="(desc, descIndex) in space.spaceImageDescList" :key="descIndex">
            <view class="new-case-info-images" v-for="(image, imageIndex) in desc.imageList" :key="imageIndex">
              <sl-image-custom
                :src="handlePath({ path: image.ossKey, process: 720 })"
                isPreview
                :previewImages="previewImages"
                width="100%"
                mode="widthFix"
                :radius="6"
              ></sl-image-custom>
            </view>
            <view :selectable="true" v-if="desc.desc">{{ desc.desc }}</view>
          </view>
        </view>
      </view>
    </template>
  </view>
</template>

<style lang="scss" scoped>
.new-case-info {
  color: #333;
  font-size: 28rpx;
  .new-case-info-title {
    text-align: center;
    font-size: 36rpx;
    font-weight: 600;
    color: #333;
  }
  .new-case-info-content {
    padding: 32rpx 0;
    line-height: 46rpx;
  }
  .new-case-info-images {
    margin-bottom: 16rpx;
  }
  .relation-case {
    .case-title {
      text-align: center;
      font-size: 36rpx;
      font-weight: 600;
      color: #333;
    }
    .case-list {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      margin-top: 24rpx;
      .case-li {
        width: calc(50% - 6rpx);
        box-sizing: border-box;
        margin-bottom: 36rpx;
        overflow: auto;
        .case-li-title {
          width: 100%;
          box-sizing: border-box;
          margin: 20rpx 0 12rpx 0;
          padding: 0 16rpx;
          font-size: 26rpx;
          font-weight: 500;
          color: #000;
          word-break: break-all;
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          line-clamp: 1;
          -webkit-line-clamp: 1;
        }
        .tags-box {
          margin-top: 10rpx;
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          .tag {
            padding: 4rpx 12rpx;
            border-radius: 6rpx;
            font-size: 20rpx;
            font-weight: 400;
            line-height: 28rpx;
            margin-right: 12rpx;
          }
          .huxing {
            background: #eaeffb;
            color: #5375cd;
          }
          .mianji {
            background: #f8f0f4;
            color: #b76c6d;
          }
        }
      }
    }
  }
}
</style>
