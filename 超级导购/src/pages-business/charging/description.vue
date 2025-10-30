<!-- 收费协议 -->
<template>
  <div class="safe-padding-bottom op-p-lg">
    <view class="title">{{ articleInfo.title }}</view>
    <view class="content" v-if="templateData && templateData.columns && templateData.columns.length">
      <view v-for="(item, index) in templateData['columns']" :key="index" class="op-flex op-flex-wrap">
        <view v-if="item.ctrlType === 'image_6' && item.value.length" style="width: 100%">
          <u-swiper :list="getSwiperList(item.value)" height="200"></u-swiper>
        </view>
        <template v-else>
          <view
            :style="{ width: `calc(100% / ${24 / item.span})` }"
            :span="item.span / 2"
            v-for="(items, indexs) in item.value"
            :key="indexs"
          >
            <view class="content-list">
              <view v-if="items.image && items.image.ossKey">
                <sl-image-custom
                  width="100%"
                  mode="widthFix"
                  v-if="isImage(items.image.ossKey)"
                  isPreview
                  :previewImages="previewList"
                  :src="handlePath(items.image.ossKey || DEFAULT_NO_DATA_IMAGE, 720)"
                ></sl-image-custom>
                <video v-if="isVideo(items.image.ossKey)" :src="handlePath(items.image.ossKey)" style="width: 100%"></video>
              </view>
              <text class="content-list-text" v-if="items.text && items.text.content">
                {{ items.text.content }}
              </text>
            </view>
          </view>
        </template>
      </view>
    </view>
    <div style="height: 130rpx"></div>
    <div class="safe-padding-bottom bottom-panel op-bg-fff">
      <div class="op-p-lg">
        <div class="btn" :class="[!read && 'disabled']" @click="iAgree">我已阅读并同意此协议</div>
      </div>
    </div>
  </div>
</template>
<script>
import { handlePath, deepClone, isImage, isVideo } from '@/utils/tools'
import env from '@/utils/env'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import { defaultTemplates } from '@/pages-business/static/templates'
export default {
  data() {
    return {
      read: false,
      DEFAULT_NO_DATA_IMAGE,
      articleId: '',
      articleInfo: null,
      content: null,
      templateData: null,
      previewList: []
    }
  },
  methods: {
    iAgree() {
      if (this.read) {
        uni.$emit('agreeDescription')
        this.$back()
      }
    },
    handlePath,
    isImage,
    isVideo,
    getSwiperList(list) {
      return list
        .filter((item) => {
          return item.image.ossKey
        })
        .map((item) => {
          return this.handlePath(item.image.ossKey)
        })
    },
    async getArticleInfo() {
      try {
        const { status, data, message } = await this.$http('business/selectArticleInfo', {
          id: this.articleId
        })
        if (!status) {
          this.$Toast(message || '列表获取失败')
          return
        }
        // uni.setNavigationBarTitle({
        //   title: data.title
        // })
        this.articleInfo = data
        this.content = data.content ? JSON.parse(data.content) : null
        console.log('content', this.content)
        this.getTemplateInfo()
      } catch (error) {
        throw new Error(error)
      }
    },
    getTemplateInfo() {
      // 取出数据并根据键排序
      const dataList = []
      this.content &&
        this.content.imageTextList &&
        Object.keys(this.content.imageTextList).map((key) => {
          const keyArr = key.split('_')
          const componentArr = keyArr.slice(0, -1)
          const sort = keyArr[keyArr.length - 1]
          const component = componentArr.join('_')
          dataList.push({
            sort,
            component,
            data: this.content.imageTextList[key]
          })
        })

      dataList.sort((a, b) => {
        return a.sort - b.sort
      })
      // 读取模板，并填入数据
      if (dataList && dataList.length) {
        const templateData = deepClone(defaultTemplates[this.content.contentTemplateType])
        templateData.columns.forEach((item, index) => {
          item.value = dataList[index]['data']
        })
        this.templateData = templateData
        dataList.forEach((item) => {
          item.data.forEach((items) => {
            if (items.image && items.image.ossKey) {
              this.previewList.push(items.image.ossKey)
            }
          })
        })
      }
    }
  },
  onLoad(query) {
    // SUPER_GUIDE:超级导购 MTDS-APP:MTDS-APP MTDS_BACK:MTDS后台 INVITE:邀请开通
    this.orderSource = query.orderSource || 'SUPER_GUIDE'
    const ids = {
      UAT: '912421262423932929',
      PRO: '912405532605988961'
    }
    this.articleId = ids[env.nodeEnvType]
    this.getArticleInfo()
  },
  onReachBottom() {
    this.read = true
  }
}
</script>

<style scope lang="scss">
.bottom-panel {
  z-index: 1;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
}
.btn {
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  border-radius: 40rpx;
  font-weight: 600;
  font-size: 28rpx;
  min-width: 250rpx;
  background: linear-gradient(100deg, #377ef6 0%, #5bc7f9 100%);
  color: #fff;
  &.disabled {
    opacity: 0.3;
  }
}
.title {
  font-size: 48rpx;
  font-size: 500;
  color: #333;
  // text-align: center;
}
.content {
  padding-top: 24rpx;
  .content-list {
    margin-bottom: 24rpx;
    padding: 0 6rpx;
    .content-list-text {
      font-size: 28rpx;
      line-height: 1.8;
      margin-top: 6rpx;
    }
  }
}
</style>
