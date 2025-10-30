<template>
  <view class="safe-padding-bottom">
    <!-- 处理素材模块组件 兼容各种平台过来的数据结构🤮 -->
    <MaterialContent
      ref="materialContentRef"
      v-if="detail.id"
      :materialDetail="detail"
      :shareData="shareData"
      biType="activity"
      @showDownload="showDownload = true"
    ></MaterialContent>

    <!-- 素材文章猜你喜欢 -->
    <MaterialMore
      v-if="params.categoryId"
      :categoryId="params.categoryId"
      :articleId="params.articleId"
      :title="materialExist ? '猜你喜欢' : '内容已下架，猜你喜欢'"
    ></MaterialMore>

    <!-- 底部分享区占位 -->
    <view v-if="detail.id && materialExist" class="safe-padding-bottom" style="height: 100rpx"></view>
    <ShareFooter
      v-if="detail.id && materialExist"
      biType="activity"
      :businessId="detail.id"
      :categoryId="detail.categoryId"
      :businessName="detail.name"
      :businessType="detail.source"
      v-model="behaviorStatus"
      :shareData="shareData"
      :showDownload="!h5Content"
      @download="toDownload"
      @share="onShare"
      @change="onChange"
      :timelineIsShow="true"
    ></ShareFooter>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools.js'

import ShareFooter from '@/root-components/share-footer'
import MaterialContent from '@/root-components/material-content'
import MaterialMore from '@/root-components/material-more'
import { isJSON, isArray } from '@/utils/tools'

export default {
  components: { ShareFooter, MaterialContent, MaterialMore },
  data() {
    return {
      params: {
        articleId: '',
        categoryId: ''
      },
      // 素材详情
      detail: null,
      // 取第一张图作为海报的分享图。
      firstPicture: null,
      // 用户行为状态
      behaviorStatus: {
        // 点赞
        PRAISE: false,
        // 收藏
        COLLECT: false
      },
      showDownload: false,
      biType: '',
      // 素材文章是否存在
      materialExist: true
    }
  },
  computed: {
    shareData() {
      return {
        ...this.params,
        title: this.detail?.name || '活动详情',
        image: this.handlePath(this.firstPicture || this.detail?.url),
        shareType: 'sale-tool-activity'
      }
    }
  },
  methods: {
    handlePath(path) {
      return handlePath(path, 720, true)
    },
    async getInfo() {
      const { status, data } = await this.$http('material/getArticleInfoByArticleId', {
        articleId: this.params.articleId
      })

      if (!status) {
        return false
      }
      this.detail = data || {}
      this.detail.viewNum += 1
      this.materialExist = !!data?.exist
      // 底部操作栏是否已点赞、已收藏
      this.behaviorStatus.COLLECT = !!this.detail.hasCollected
      this.behaviorStatus.PRAISE = !!this.detail.hasPraised
      if (isJSON(data.content)) {
        const content = JSON.parse(data.content)
        if (isArray(content)) {
          const list = Array.prototype.concat.apply(
            [],
            content.filter((x) => x.type === 'images').map((x) => x.images)
          )
          if (list && list.length) {
            this.firstPicture = list[0].url
          }
        }
      } else {
        const imgReg = /<img.*?(?:>|\/>)/gi //匹配图片中的img标签
        const srcReg = /src=[\'\"]?([^\'\"]*)[\'\"]?/i // 匹配图片中的src
        const arr = data.content.match(imgReg) //筛选出所有的img
        // 存放所有图片的src
        const srcArr = []
        for (let i = 0; i < arr.length; i++) {
          const src = arr[i].match(srcReg)
          // 获取图片地址
          srcArr.push(src[1])
        }
        // console.log('srcArr', srcArr)
        this.firstPicture = srcArr.length ? srcArr[0] : ''
        if (this.firstPicture.indexOf('//') === 0) {
          this.firstPicture = 'https:' + this.firstPicture
        }
      }
    },
    // 去下载页
    toDownload() {
      this.$refs.materialContentRef.toDownload()
    },
    // 底部菜单分享回调
    onShare() {
      this.$refs.materialContentRef.handleAllImageVideo()
    },
    onChange({ type, value }) {
      if (type === 'COLLECT') {
        if (value) {
          this.detail.collectNum += 1
        } else {
          this.detail.collectNum -= 1
        }
      }
    }
  },
  onLoad(query) {
    this.params = {
      articleId: query.articleId,
      categoryId: query.categoryId
    }

    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }

    this.getInfo()
  }
}
</script>

<style lang="scss" scoped></style>
