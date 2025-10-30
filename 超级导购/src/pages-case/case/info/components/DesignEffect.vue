<script>
import { handlePathV2, isVideo, isImage, objectToStyle } from '@/utils/tools'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import env from '@/utils/env'
const aiIcon = `${env.ossUrl}/MTDS/sale-tool-frontend/images/case/icon/ai.png`
export default {
  components: { CaseItem },
  inject: ['titleBg'],
  props: {
    item: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      goodCaseList: [],
      localCaseList: [],
      caseTitle: '',
      moduleOne: {},
      aiIcon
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
      const {
        caseIntroductionList = [],
        huxingtuAttachmentList = [],
        caipingtuAttachmentList = [],
        shijingtuAttachmentList = [],
        pinxuantuAttachmentList = [],
        spaceList = []
      } = this.item
      caseIntroductionList.forEach((introduction) => {
        introduction.imageList &&
          introduction.imageList.length &&
          introduction.imageList.forEach((image) => {
            imageList.push(image.ossKey)
          })
      })
      huxingtuAttachmentList.forEach((image) => {
        imageList.push(image.ossKey)
      })
      caipingtuAttachmentList.forEach((image) => {
        imageList.push(image.ossKey)
      })
      shijingtuAttachmentList.forEach((image) => {
        imageList.push(image.ossKey)
      })
      pinxuantuAttachmentList.forEach((image) => {
        imageList.push(image.ossKey)
      })

      spaceList.forEach((space) => {
        space.spaceImageList.forEach((image) => {
          imageList.push(image.coverImage.ossKey)
        })
      })
      return imageList
    }
  },
  mounted() {
    this.getGoodCaseList()
    this.getLocalCaseList()
  },
  methods: {
    handlePath: handlePathV2,
    isVideo,
    isImage,
    async getGoodCaseList() {
      if (!this.item?.relationGoodCaseIdList.length) {
        return
      }
      const params = { articleIdList: this.item?.relationGoodCaseIdList, sortDesc: true, pageNo: 1, pageSize: 100 }
      const { data, message, status } = await this.$http('business/selectArticlePage', params, { loading: 'Loading...' })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.goodCaseList = (data.records || []).map((item) => {
        item.image = item.coverImage
        item.businessType = 'DESIGN_CASE'
        return item
      })
      if (this.goodCaseList.length === 1) {
        const caseDetail = this.goodCaseList[0]
        const content = caseDetail.content ? JSON.parse(caseDetail.content) : null
        this.caseTitle = caseDetail.title
        if (content?.moduleList) {
          content.moduleList.forEach((module) => {
            if (module.caseModuleTypeCode === 'DesignEffect') {
              this.moduleOne = module
            }
          })
        }
      }
    },
    async getLocalCaseList() {
      if (!this.item?.relationGoodCaseIdList.length) {
        return
      }
      const params = { articleIdList: this.item?.relationLocalCaseIdList, sortDesc: true, pageNo: 1, pageSize: 100 }
      const { data, message, status } = await this.$http('business/selectArticlePage', params, { loading: 'Loading...' })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.localCaseList = (data.records || [])
        .filter((item) => {
          return item.articleStatus === 'published'
        })
        .map((item) => {
          item.image = item.coverImage
          item.businessType = 'LOCAL_CASE'
          return item
        })
    }
  }
}
</script>
<template>
  <view class="new-case-info">
    <template v-if="item.caseIntroductionList && item.caseIntroductionList.length">
      <view class="new-case-info-title" :style="titleStyle">设计简介</view>
      <view class="new-case-info-content">
        <view v-for="(introduct, iindex) in item.caseIntroductionList" :key="iindex">
          <view v-if="introduct.imageList && introduct.imageList.length">
            <view class="new-case-info-images" v-for="(image, imageIndex) in introduct.imageList" :key="imageIndex">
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
          <text :selectable="true">{{ introduct.desc }}</text>
        </view>
      </view>
    </template>
    <template v-if="item.huxingtuAttachmentList && item.huxingtuAttachmentList.length">
      <view class="new-case-info-title" :style="titleStyle">户型图</view>
      <view class="new-case-info-content">
        <view v-for="(image, iindex) in item.huxingtuAttachmentList" :key="iindex">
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
    </template>
    <template v-if="item.caipingtuAttachmentList && item.caipingtuAttachmentList.length">
      <view class="new-case-info-title" :style="titleStyle">彩平图</view>
      <view class="new-case-info-content">
        <view v-for="(image, iindex) in item.caipingtuAttachmentList" :key="iindex">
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
    </template>
    <template v-if="item.shijingtuAttachmentList && item.shijingtuAttachmentList.length">
      <view class="new-case-info-title" :style="titleStyle">实景图</view>
      <view class="new-case-info-content">
        <view v-for="(image, iindex) in item.shijingtuAttachmentList" :key="iindex">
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
    </template>
    <template v-if="item.pinxuantuAttachmentList && item.pinxuantuAttachmentList.length">
      <view class="new-case-info-title" :style="titleStyle">品宣图</view>
      <view class="new-case-info-content">
        <view v-for="(image, iindex) in item.pinxuantuAttachmentList" :key="iindex">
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
    </template>
    <template v-if="item.spaceList && item.spaceList.length">
      <view v-for="(space, index) in item.spaceList" :key="index">
        <view class="new-case-info-title" :style="titleStyle">
          {{
            space.spaceCode && dict[`ROOT_MCS_case_space_${space.spaceCode}`]
              ? dict[`ROOT_MCS_case_space_${space.spaceCode}`]
              : space.spaceName
          }}
        </view>
        <view class="new-case-info-content">
          <view class="new-case-info-images" v-for="(image, imageIndex) in space.spaceImageList" :key="imageIndex">
            <!-- 是否AI出图片 -->
            <view class="ai-icon" @click.stop="$emit('onAiDrawing', image.coverImage.ossKey)">
              <sl-icon :name="aiIcon" color="#fff" size="18"></sl-icon>
            </view>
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
            <view class="new-case-info-images" v-for="(descImage, iindex) in desc.imageList" :key="iindex">
              <sl-image-custom
                v-if="isImage(descImage.ossKey)"
                :src="handlePath({ path: descImage.ossKey, process: 720 })"
                isPreview
                :previewImages="previewImages"
                width="100%"
                mode="widthFix"
                :radius="6"
              ></sl-image-custom>
              <sl-video
                v-if="isVideo(descImage.ossKey)"
                :isShow="true"
                :src="handlePath({ path: descImage.ossKey })"
                videoWidth="100%"
                videoHeight="380rpx"
                radius="8rpx"
                iconColor="#fff"
                :autoplay="false"
                isPreview
              ></sl-video>
            </view>
            <view v-if="desc.desc" :selectable="true">{{ desc.desc }}</view>
          </view>
        </view>
      </view>
    </template>
    <view class="relation-case" v-if="goodCaseList.length">
      <view class="case-title">精品案例</view>
      <view class="case-list" v-if="goodCaseList.length > 1">
        <view class="case-li" v-for="(li, index) in goodCaseList" :key="index" :style="{ marginRight: index % 2 === 0 ? '10rpx' : '0' }">
          <CaseItem :item="li"></CaseItem>
        </view>
      </view>
      <template v-else>
        <view class="new-case-info-title" :style="titleStyle">{{ caseTitle }}</view>
        <view class="new-case-info-content">
          <view v-for="(introduct, iindex) in moduleOne.caseIntroductionList" :key="iindex">
            <view v-if="introduct.imageList && introduct.imageList.length">
              <view class="new-case-info-images" v-for="(image, imageIndex) in introduct.imageList" :key="imageIndex">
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
            <text :selectable="true">{{ introduct.desc }}</text>
          </view>
        </view>
        <template v-if="moduleOne.huxingtuAttachmentList && moduleOne.huxingtuAttachmentList.length">
          <view class="new-case-info-title" :style="titleStyle">户型图</view>
          <view class="new-case-info-content">
            <view v-for="(image, iindex) in moduleOne.huxingtuAttachmentList" :key="iindex">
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
        </template>
        <template v-if="moduleOne.caipingtuAttachmentList && moduleOne.caipingtuAttachmentList.length">
          <view class="new-case-info-title" :style="titleStyle">彩平图</view>
          <view class="new-case-info-content">
            <view v-for="(image, iindex) in moduleOne.caipingtuAttachmentList" :key="iindex">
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
        </template>
        <template v-if="moduleOne.shijingtuAttachmentList && moduleOne.shijingtuAttachmentList.length">
          <view class="new-case-info-title" :style="titleStyle">实景图</view>
          <view class="new-case-info-content">
            <view v-for="(image, iindex) in moduleOne.shijingtuAttachmentList" :key="iindex">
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
        </template>
        <template v-if="moduleOne.pinxuantuAttachmentList && moduleOne.pinxuantuAttachmentList.length">
          <view class="new-case-info-title" :style="titleStyle">品宣图</view>
          <view class="new-case-info-content">
            <view v-for="(image, iindex) in moduleOne.pinxuantuAttachmentList" :key="iindex">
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
        </template>
        <view v-for="(space, index) in moduleOne.spaceList" :key="index">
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
              <view class="new-case-info-images" v-for="(descImage, iindex) in desc.imageList" :key="iindex">
                <sl-image-custom
                  v-if="isImage(descImage.ossKey)"
                  :src="handlePath({ path: descImage.ossKey, process: 720 })"
                  isPreview
                  :previewImages="previewImages"
                  width="100%"
                  mode="widthFix"
                  :radius="6"
                ></sl-image-custom>
                <sl-video
                  v-if="isVideo(descImage.ossKey)"
                  :isShow="true"
                  :src="handlePath({ path: descImage.ossKey })"
                  videoWidth="100%"
                  videoHeight="380rpx"
                  radius="8rpx"
                  iconColor="#fff"
                  :autoplay="false"
                  isPreview
                ></sl-video>
              </view>
              <view v-if="desc.desc" :selectable="true">{{ desc.desc }}</view>
            </view>
          </view>
        </view>
      </template>
    </view>
    <view class="relation-case" v-if="localCaseList.length">
      <view class="case-title">本地案例</view>
      <view class="case-list">
        <view class="case-li" v-for="(li, index) in localCaseList" :key="index" :style="{ marginRight: index % 2 === 0 ? '10rpx' : '0' }">
          <CaseItem :item="li"></CaseItem>
        </view>
      </view>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.new-case-info {
  font-size: 28rpx;
  color: #333;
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
    position: relative;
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
// AI icon entry
.ai-icon {
  position: absolute;
  right: 18rpx;
  top: 18rpx;
  z-index: 99;
  padding: 12rpx 18rpx 10rpx;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
