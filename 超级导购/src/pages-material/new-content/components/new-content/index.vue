<template>
  <view class="new-content">
    <view class="item" v-for="(item, index) in contentList" :key="index" @click="handleJump(item)">
      <sl-image-custom width="343rpx" height="261rpx" mode="aspectFill" :src="item.image"></sl-image-custom>
      <view class="title op-flex-y-center">
        <text>{{ item.title }}</text>
        <text class="badge" v-if="item.badge">+{{ item.badge }}</text>
      </view>
      <view class="date">{{ item.date }}</view>
    </view>
  </view>
</template>

<script>
import { formatDate, handlePathV2 } from '@/utils/tools'
const now = '暂无相关更新'

const imageOssPath = '/MTDS/sale-tool-frontend/images/scenarioization/home2-new-content-'
const getImgPath = (imgName) => handlePathV2({ path: imageOssPath + imgName, ossIsPro: true, process: 343 })

export default {
  data() {
    return {
      contentList: [
        {
          key: 'case',
          title: '案例内容已上新',
          badge: 0,
          date: now,
          jumpModulePage: false,
          moduleRoute: 'tuijiananli',
          image: getImgPath('1.jpg')
        },
        {
          key: 'product',
          title: '配套产品已上新',
          badge: 0,
          date: now,
          jumpModulePage: false,
          moduleRoute: 'scenarioization-product',
          image: getImgPath('2.jpg')
        },
        {
          key: 'certificate_related',
          title: '证书手册已上新',
          badge: 0,
          date: now,
          jumpModulePage: false,
          moduleRoute: 'brand-strength',
          image: getImgPath('3.jpg')
        },
        {
          key: 'service_tool',
          title: '套餐案例已上新',
          badge: 0,
          date: now,
          jumpModulePage: false,
          moduleRoute: 'hot-package',
          image: getImgPath('4.jpg')
        }
      ] // 内容上新数据
    }
  },
  mounted() {
    // todo: 接口报错等会
    this.init()
  },
  methods: {
    async init() {
      const { status, data } = await this.$http('home/selectArticleActivityByModuleCode', {
        moduleCodeList: this.contentList.map((x) => x.key)
      })
      if (status && data) {
        this.contentList.forEach((x) => {
          const find = data.find((f) => f?.moduleCode === x.key)
          if (find) {
            x.badge = find.articleCount
            if (find.articleCount) {
              x.date = formatDate(find.syncDt, 'yyyy/MM/dd HH:mm')
            }
            x.jumpModulePage = find.jumpModulePage
            x.id = find.id
          }
        })
      }
    },
    handleJump(item) {
      if (item.jumpModulePage && item.moduleRoute) {
        this.$jumpTo({ name: item.moduleRoute })
      } else {
        this.$jumpTo({ name: 'new-content', params: { id: item.id || '', moduleCode: item.key } })
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.new-content {
  display: flex;
  flex-wrap: wrap;
  padding-left: 24rpx;
  .item {
    width: 343rpx;
    height: 403rpx;
    background: #ffffff;
    border-radius: 8rpx;
    overflow: hidden;
    margin-right: 16rpx;
    margin-bottom: 16rpx;
  }
  .title {
    margin: 26rpx 19rpx 15rpx;
    line-height: 40rpx;
    height: 40rpx;
    font-family: PingFangSC-Medium;
    font-weight: 500;
    font-size: 28rpx;
    color: #333333;
  }
  .date {
    margin: 0 19rpx 26rpx;
    height: 33rpx;
    line-height: 33rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
  }
  .badge {
    margin-left: 14rpx;
    padding: 0 8rpx;
    height: 28rpx;
    line-height: 28rpx;
    background: #ff3141;
    border-radius: 14rpx;

    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 18rpx;
    color: #ffffff;
  }
}
</style>
