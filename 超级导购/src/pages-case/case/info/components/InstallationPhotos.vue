<script>
import { handlePathV2, isVideo, isImage, objectToStyle } from '@/utils/tools'
export default {
  inject: ['titleBg'],
  props: {
    item: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      technologyList: [],
      activeIndex: 0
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
      this.item?.spaceList.forEach((space) => {
        space.spaceImageDescList.forEach((imageDesc) => {
          imageDesc.imageList.forEach((image) => {
            isImage(image.ossKey) && imageList.push(image.ossKey)
          })
        })
      })
      return imageList
    }
  },
  methods: {
    handlePath: handlePathV2,
    isImage,
    isVideo
  }
}
</script>
<template>
  <view class="new-case-info">
    <view v-for="(space, index) in item.spaceList" :key="index">
      <view class="new-case-info-title" :style="titleStyle">
        {{
          space.spaceCode && dict[`ROOT_MCS_case_space_${space.spaceCode}`]
            ? dict[`ROOT_MCS_case_space_${space.spaceCode}`]
            : space.spaceName
        }}
      </view>
      <view class="new-case-info-content" v-for="(imageDesc, imageDescIndex) in space.spaceImageDescList" :key="imageDescIndex">
        <view class="new-case-info-images" v-for="(image, imageIndex) in imageDesc.imageList" :key="imageIndex">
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
        <text :selectable="true">{{ imageDesc.desc }}</text>
      </view>
    </view>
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
}
</style>
