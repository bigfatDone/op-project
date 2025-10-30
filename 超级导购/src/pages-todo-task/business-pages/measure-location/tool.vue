<template>
  <view>
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="pages__measure-location--tool">
      <view class="measure-location--item" v-for="(item, index) in toolList" :key="index" @click="gotoPage(item)">
        <img class="item-img-bg" :src="handlePath(item.imgBg, 720)" />
        <view class="item-content op-m-l-lg op-flex-y-center">
          <img class="item-img-left" :src="handlePath(item.imgLeft, 720)" />
          <view class="op-m-l-lg item-title">{{ item.title }}</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { btnCollector, handlePath } from '@/utils/tools'
const imageDir = '/MTDS/sale-tool-frontend/pages-measuring/menu'
export default {
  data() {
    return {
      toolList: [
        {
          title: '线上量尺本',
          type: 'measuring',
          routeName: 'pages-measuring-index',
          imgBg: `${imageDir}/bg01.png`,
          imgLeft: `${imageDir}/bg01_left.png`
        },
        {
          title: '拍照记录',
          type: 'takePhoto',
          routeName: 'pages-measuring-takephoto',
          imgBg: `${imageDir}/bg02.png`,
          imgLeft: `${imageDir}/bg02_left.png`
        },
        {
          title: '量尺打卡',
          type: 'clockIn',
          routeName: 'measure-location-list',
          imgBg: `${imageDir}/bg03.png`,
          imgLeft: `${imageDir}/bg03_left.png`
        }
      ]
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    handlePath,
    async checkMeasuring() {
      const responseData = await this.$http(
        'measuring/measureList',
        {
          searchKey: '',
          createDtStart: '',
          createDtEnd: '',
          pageNo: 1,
          pageSize: 1
        },
        {
          loading: false,
          hasToast: false
        }
      )
      const list = responseData?.data?.records?.length ? responseData.data.records : []
      return !!list?.length
    },
    async gotoPage(item) {
      await btnCollector('sale-tool-menu', item)
      if (item?.type === 'measuring') {
        const checkMeasuring = await this.checkMeasuring()
        item.routeName = checkMeasuring ? 'pages-measuring-index' : 'pages-measuring-book'
      }
      this.$jumpTo({
        name: item.routeName,
        params: {
          fromMenu: 'tool'
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.pages__measure-location--tool {
  padding: 24rpx;
  .measure-location--item {
    margin-bottom: 24rpx;
    height: 260rpx;
    position: relative;
    .item-img-bg {
      position: absolute;
      width: 100%;
      height: 100%;
      z-index: -1;
    }
    .item-content {
      height: 100%;
    }
    .item-title {
      font-size: 36rpx;
      font-weight: 400;
      color: #ffffff;
    }
    .item-img-left {
      width: 150rpx;
      height: 150rpx;
      background-size: 100% 100%;
    }
  }
}
</style>
