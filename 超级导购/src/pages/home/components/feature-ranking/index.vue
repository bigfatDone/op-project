<template>
  <div class="feature-ranking" v-if="parent && parent.isView && parent.children && parent.children.length">
    <div class="title-line op-flex-y-center">
      <sl-image-custom width="33rpx" mode="widthFix" bgColor="transparent" :src="parent.picture"></sl-image-custom>
      <text class="title">{{ parent.name }}</text>
    </div>
    <div class="data-list">
      <view
        class="data-item"
        v-for="(item, index) in dataShow"
        :key="index"
        @click="handleJumpTo(item.expandInfo, item.expandInfo.routeName, item.expandInfo.routeParams)"
      >
        <view class="data-item-img op-flex-xy-center">
          <sl-image-custom width="56rpx" :src="item.picture" mode="widthFix" bgColor="transparent"></sl-image-custom>
        </view>
        <text class="data-item-name">{{ item.name }}</text>
        <text class="data-item-num" v-if="item.expandInfo.viewNum">{{ item.expandInfo.viewNum }}</text>
        <text class="data-item-new" v-if="item.expandInfo.isNew">NEW</text>
      </view>
    </div>
    <view class="op-flex-xy-center" @click="showMore = !showMore">
      <text class="more">{{ showMore ? '收起' : '更多' }}</text>
      <u-icon :name="showMore ? 'arrow-up' : 'arrow-down'" size="18rpx" color="#B3B3B3"></u-icon>
    </view>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
import SwiperHandleMixin from '@/pages/static/SwiperHandleMixin'

export default {
  mixins: [SwiperHandleMixin],
  data() {
    return {
      loading: false,
      parent: null,
      dataList: [],
      showMore: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'chargingFnDisabled']),
    dataShow() {
      return this.dataList.slice(0, this.showMore ? 10 : 5)
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    async init() {
      if (this.loading || !this.userInfo?.id) {
        return
      }
      this.loading = true
      const catalogId = {
        UAT: '1165370042260557825',
        PRO: '1165370042260557825'
      }
      const { status, data, message } = await this.$http('business/selectCatalogTreePerm', {
        id: catalogId[env.nodeEnvType],
        hostUserId: this.userInfo?.id || ''
      })
      if (!status) {
        this.$Toast(message || '目录获取失败')
        return
      }
      this.parent = data || {}
      this.dataList = (this.parent.children || []).map((x) => {
        let expandInfo = {}
        try {
          expandInfo = JSON.parse(x.expandInfo)
        } catch (error) {
          console.log(x.name + ' expandInfo missing')
        }
        return {
          ...x,
          expandInfo
        }
      })
      this.loading = false
    }
  }
}
</script>
<style scoped lang="scss">
.feature-ranking {
  margin: 0 24rpx 16rpx;
  padding: 24rpx 24rpx 20rpx;
  background-color: #fff;
  border-radius: 8rpx;
  .title-line {
    margin-bottom: 16rpx;
    .title {
      line-height: 42rpx;
      font-family: PingFangSC-Medium;
      font-weight: 500;
      font-size: 30rpx;
      color: #333333;
      margin-left: 12rpx;
    }
  }
  .data-list {
    display: flex;
    flex-flow: row wrap;
  }
  .data-item {
    width: 20%;
    display: flex;
    flex-flow: column;
    align-items: center;
    margin-bottom: 16rpx;
    position: relative;
  }
  .data-item-img {
    width: 90rpx;
    height: 90rpx;
  }
  .data-item-name {
    margin-top: 6rpx;
    line-height: 33rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #333333;
    text-align: center;
  }
  .data-item-num {
    margin-top: 16rpx;
    padding: 0 8rpx;
    line-height: 32rpx;
    border: 1rpx solid #f84c4c;
    border-radius: 16rpx;

    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 18rpx;
    color: #ff4747;
    text-align: center;
  }
  .data-item-new {
    width: 59rpx;
    line-height: 32rpx;
    background: #ff3840;
    border-radius: 16rpx 16rpx 16rpx 0;
    text-align: center;

    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 18rpx;
    color: #ffffff;
    position: absolute;
    top: 0;
    right: 0;
  }
  .more {
    line-height: 28rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 20rpx;
    color: #b3b3b3;
    text-align: center;
    margin-right: 6rpx;
  }
}
</style>
