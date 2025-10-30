<template>
  <view>
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="group-info-detail">
      <view class="title">{{ articleInfo.title }}</view>
      <view class="info">
        <view>{{ articleInfo.publishDepartment }}</view>
        <view>{{ articleInfo && articleInfo.createDt ? $u.timeFormat(articleInfo.createDt, 'mm-dd hh:MM') : '' }}</view>
        <view
          class="download"
          @click="jumpToDownload"
          v-if="articleInfo && articleInfo.attachmentList && articleInfo.attachmentList.length"
        >
          <u-icon name="attach" color="#4378ff"></u-icon>
          附件下载
        </view>
      </view>
      <view class="content" v-if="templateData && templateData.columns && templateData.columns.length">
        <view v-for="(item, index) in templateData['columns']" :key="index" class="op-flex op-flex-wrap">
          <view v-if="item.ctrlType === 'image_6' && item.value.length" style="width: 100%">
            <u-swiper :list="getSwiperList(item.value)" height="200"></u-swiper>
          </view>
          <view
            v-else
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
                  isOriginImage
                  :previewImages="previewList"
                  :src="handlePath(items.image.ossKey || DEFAULT_NO_DATA_IMAGE, 720)"
                ></sl-image-custom>
                <video v-if="isVideo(items.image.ossKey)" :src="handlePath(items.image.ossKey)" style="width: 100%"></video>
              </view>
              <view class="content-list-text" v-if="items.text && items.text.content">
                <HtmlJsonParse :content="textFormat(items.text.content)"></HtmlJsonParse>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { isImage, isVideo, getOssWatermark } from '@/utils/tools'
import { deepClone } from '@/utils/tools'
import { defaultTemplates } from '@/pages-business/static/templates'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

import HtmlJsonParse from '@/root-components/html-json-parse'
export default {
  components: { HtmlJsonParse },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      articleId: '',
      articleInfo: null,
      content: null,
      templateData: null,
      previewList: [],
      isWatermark: false,
      ossWatermark: ''
    }
  },
  methods: {
    handlePath,
    isImage,
    isVideo,
    jumpToDownload() {
      this.$jumpTo({
        name: 'group-info-download',
        params: { id: this.articleId }
      })
    },
    getSwiperList(list) {
      return list
        .filter((item) => {
          return item.image.ossKey
        })
        .map((item) => {
          return this.handlePath(item.image.ossKey)
        })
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
          // 判断是否需要打上水印
          if (this.isWatermark) {
            dataList[index]['data'].forEach((value) => {
              const imageItem = value.image
              if (imageItem && imageItem.ossKey && this.isImage(imageItem.ossKey)) {
                imageItem.ossKey = imageItem.ossKey + this.ossWatermark
              }
            })
          }
          item.value = dataList[index]['data']
        })
        this.templateData = templateData
        dataList.forEach((item) => {
          item.data.forEach((items) => {
            if (items.image && items.image.ossKey) {
              this.previewList.push(this.handlePath(items.image.ossKey))
            }
          })
        })
      }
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
        uni.setNavigationBarTitle({
          title: data.title
        })

        this.articleInfo = data
        this.content = data.content ? JSON.parse(data.content) : null
        this.isWatermark = this.content && this.content.isWatermark
        this.getTemplateInfo()
      } catch (error) {
        throw new Error(error)
      }
    },
    textFormat(text) {
      text = text.replace(/\n/g, '<br>')
      text = text.replace(/\s/g, '&nbsp;')
      return text
    }
  },
  onLoad(query) {
    if (query.id) {
      this.articleId = query.id
      this.getArticleInfo()
      this.ossWatermark = getOssWatermark()
    }
  }
}
</script>

<style>
page {
  background: #fff;
}
</style>
<style scope lang="scss">
.group-info-detail {
  padding: 24rpx;
  .title {
    font-size: 48rpx;
    font-size: 500;
    color: #333;
  }
  .info {
    margin-top: 36rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 26rpx;
    font-weight: 400;
    color: #999;
    .download {
      display: flex;
      color: #4378ff;
    }
  }
  .content {
    padding-top: 24rpx;
    .content-list {
      margin-bottom: 24rpx;
      padding: 0 6rpx;
      .content-list-text {
        margin-top: 6rpx;
      }
    }
  }
}
</style>
