<template>
  <u-loadmore v-if="isLoading" status="loading" loading-text="加载中" bgColor="transparent" />
  <u-empty
    v-else-if="!isLoading && !content.length"
    mode="list"
    :text="message"
    icon="https://mtdsosscdn.oppein.com/empty/list.png"
  ></u-empty>
  <view v-else class="safe-padding-bottom">
    <view v-for="(item, index) in content" :key="index" :class="{ 'component-section-img': isImg(item) }">
      <article-actions v-if="onlyView" :wx-collections="articleData.wxCollections" :business-id="articleData.id" showCollect />

      <!-- type: images-->
      <view>
        <image v-if="isImg(item)" class="img" mode="widthFix" :src="item.images[0].url" @click="navigateTo(item)" lazy-load="true" />
      </view>

      <!-- type: signUpForm-->
      <template v-if="item.type === 'signUpForm' && origin !== 'favorite'">
        <div class="signUpForm">报名表格</div>
      </template>

      <!-- type: video -->
      <view v-if="item.type === 'video' && item.video && item.video.length">
        <sl-video videoWidth="750rpx" v-for="(vitem, vindex) in item.video" :isShow="true" :src="vitem.url" :key="vindex"></sl-video>
      </view>
      <!-- type: onlytext-->
      <view v-if="item.type === 'onlytext'" class="text">{{ item.content }}</view>
    </view>
  </view>
</template>
<script>
const articleDetailImageUrl = {}
export default {
  data() {
    return {
      isLoading: false,
      articleData: null,
      content: []
    }
  },
  methods: {
    isImg(item) {
      return item.type === 'images' || item.type === 'imageWithUrl'
    },
    /**
     * 链接图片点击页面跳转
     * @param gotoType listPage：跳转列表页；otherMiniProgram：跳转外部小程序
     */
    navigateTo({ gotoType, gotoPage, gotoMiniProgram }) {
      const handleMap = {
        listPage: () => {
          // 跳转列表页
          if (!gotoPage) {
            return
          }
          const url = articleDetailImageUrl[gotoPage]
          if (url) {
            this.$jumpTo({ url })
          }
        },
        otherMiniProgram: async () => {
          // await this.buttonClickCollect('openMiniprogramButton')
          // 跳转外部小程序
          uni.navigateToMiniProgram({ appId: gotoMiniProgram })
        }
      }
      const handle = handleMap[gotoType]
      handle && handle()
    },

    async initDetail() {
      this.isLoading = true
      const { status, data, message } = await this.$http('material/getCmsInfo', {
        api: 'article-detail',
        id: this.id
      })
      this.isLoading = false
      if (!status || !data) {
        this.message = message
        return
      }
      this.$set(this, 'articleData', data)
      this.articleData = data
      // 埋点
      // this.$bi_collector.submit({ actionCode: this.$bi_collector.actionCode.BI_PAGE_VIEW })
      const { content, name } = this.articleData || {}
      uni.setNavigationBarTitle({ title: name })
      this.content = content && JSON.parse(content)
    }
  },

  async onLoad(query) {
    this.query = query
    this.emitName = query?.emitName || ''
    // 只查看
    if (query.onlyView && query.onlyView === 1) {
      this.onlyView = true
    }
    // 卡片扫码场景
    if (query.scene) {
      const scene = decodeURIComponent(query.scene)
      this.id = scene.split('=')[1]
    }
    // 其他页面跳转
    if (query.id) {
      this.id = query.id
    }
    if (query.categoryId) {
      this.categoryId = query.categoryId
    }
    if (query.origin) {
      this.origin = query.origin
    }

    // uni.setStorageSync('pageActionInfo', {
    //   description: '文章或cms或案例',
    //   mtdsUserId: this.businessShareId,
    //   articleId: this.id,
    //   categoryId: this.categoryId,
    //   origin: this.origin
    // })

    if (!this.id) {
      return
    }

    await this.initDetail()
  }
}
</script>
<style>
.signUpForm {
  margin: 24rpx;
  padding: 24rpx;
  border: 1rpx dashed #999;
  color: #999;
  text-align: center;
  font-size: 28rpx;
}
.component-section-img {
  font-size: 0;
}
.img {
  width: 750rpx;
}
.text {
  padding: 16rpx;
  font-size: 24rpx;
  line-height: 40rpx;
  background-color: #ffffff;
}
</style>
