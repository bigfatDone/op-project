<template>
  <view class="family-reward-points op-p-lg">
    <view class="op-flex op-flex-between customer-info">
      <view class="op-flex">
        <view class="name">{{ userInfo.name }}</view>
        <view class="points">{{ pointsCount }}积分</view>
      </view>
      <view class="use-btn" @click="toJingDongWeb">去使用</view>
    </view>

    <view class="cell-group op-m-t-lg">
      <view class="cell-group__title op-m-b-lg">积分记录</view>
      <sl-scroll-list
        ref="scrollList"
        :list="dataList"
        :total="total"
        :loading="loading"
        @reachBottom="reachBottom"
        :customStyle="scrollStyle"
      >
        <template slot="content" v-if="dataList.length">
          <view v-for="(item, index) in dataList" :key="index">
            <view class="op-flex op-flex-between op-flex-y-center">
              <view class="op-flex op-flex-y-center">
                <view>
                  <sl-image-custom
                    width="48rpx"
                    mode="widthFix"
                    bgColor="transparent"
                    :src="handlePath(getIconImage(item.businessType))"
                    :showError="false"
                    :showLoading="false"
                    :lazyLoad="false"
                  ></sl-image-custom>
                </view>
                <view class="item-info">
                  <view>{{ item.businessTypeName }}</view>
                  <view>{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm') }}</view>
                </view>
              </view>
              <view class="item-count">+ {{ item.point }} 积分</view>
            </view>
            <view class="op-p-t-base op-p-b-lg">
              <view class="cell-group__line"></view>
            </view>
          </view>
        </template>
      </sl-scroll-list>
    </view>

    <!-- <u-popup :show="showPopup" round="8" mode="center" :safeAreaInsetBottom="false">
      <view class="group-info">
        <view class="op-m-b-base">电话： {{ userInfo.mobile }}</view>
        <view class="op-m-b-base">accessToken: {{ accessToken }}</view>
        <view class="op-m-b-base">认证url：{{ accessUrl }}</view>
        <view style="width: 200rpx">
          <u-button size="mini" type="primary" @click="copyUrl">复制认证url</u-button>
        </view>
        <view class="btn-box op-m-t-base">
          <view class="btn confirm" @click="jumptJDUrl">我要跳转啦</view>
        </view>
      </view>
    </u-popup> -->
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { formatDate, handlePath } from '@/utils/tools'
import env from '@/utils/env'
export default {
  data() {
    return {
      dataList: [],
      total: 0,
      loading: '',
      params: {
        pageNo: 1,
        pageSize: 10
      },
      pointsCount: 0,
      // showPopup: false,
      // accessToken: '',
      accessUrl: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    scrollStyle() {
      return { height: `calc(80vh)` }
    }
  },
  methods: {
    formatDate,
    handlePath,
    getIconImage(businessType) {
      return `${env.ossUrl}/MTDS/sale-tool-frontend/images/app-icon-ui2024/${
        businessType === 'home_visits' ? 'jiafangjiangli' : 'jiapeijiangli'
      }.png`
    },
    async toJingDongWeb() {
      const res = await this.$http('business/getJDAccessToken')
      if (res.data) {
        const params = {
          phone: this.userInfo.mobile,
          accessToken: res.data.access_token
        }
        // this.accessToken = res.data.access_token
        const { data } = await this.$http('business/getJDComponentUrl', params)

        if (!data || !data?.result) {
          return this.$Toast('获取不到data！')
        }

        const result = JSON.parse(data.result)

        if (!result?.url) {
          return this.$Toast('获取不到京东url！')
        }

        this.accessUrl = result.url
        this.jumptJDUrl()
        // this.showPopup = true
      }
    },
    // copyUrl() {
    //   this.$copyText(this.accessUrl)
    // },
    jumptJDUrl() {
      console.log(this.accessUrl)
      wx.navigateToMiniProgram({
        // 京东appId
        appId: 'wx54c5683ae3f8a574',
        path: `/pages/transferPage/index`,
        extraData: {
          url: this.accessUrl
        },
        envVersion: 'release', // develop:开发版/trial:体验版/release:正式版
        success: () => {
          console.log('wx.openEmbeddedMiniProgram success')
        },
        fail: (err) => {
          console.log('wx.openEmbeddedMiniProgram fail', err)
        },
        complete: () => {
          console.log('wx.openEmbeddedMiniProgram complete')
        }
      })
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getList(this.params.pageNo + 1)
      }
    },
    async getList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.userId = this.userInfo.id
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      const { status, data, message } = await this.$http('business/pointMyPage', this.params)
      if (!status) {
        this.loading = 'error'
        message && this.$Toast(message)
        return
      }

      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loading = 'success'
    },
    async getMyCount() {
      const params = {
        userId: this.userInfo.id
      }
      const { status, data } = await this.$http('business/pointMyCount', params)
      if (status) {
        this.pointsCount = data
      }
    }
  },
  onLoad(query) {
    this.getList()
    this.getMyCount()
  }
}
</script>
<style lang="scss" scoped>
.family-reward-points {
  .customer-info {
    background-color: #fff;
    padding: 24rpx 30rpx;
    font-size: 28rpx;
    border-radius: 12rpx;
    .name {
      font-weight: 600;
    }
    .points {
      margin-left: 60rpx;
      color: #347dff;
    }
    .use-btn {
      background: #347dff;
      padding: 6rpx 12rpx;
      color: #fff;
      font-size: 24rpx;
      border-radius: 8rpx;
    }
  }
  .item-info {
    font-size: 26rpx;
    margin-left: 30rpx;
  }
  .item-count {
    color: #f19b53;
    font-size: 24rpx;
  }
}
.cell-group {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 24rpx 24rpx 0 24rpx;
  .cell-group__title {
    line-height: 45rpx;
    font-weight: 600;
    font-size: 32rpx;
    color: #333333;
  }
  .cell-group__sub-title {
    line-height: 40rpx;
    font-weight: 600;
    font-size: 28rpx;
    color: #333333;
  }
  .cell-group__tips {
    font-weight: 400;
    font-size: 24rpx;
    color: #333333;
  }
  .cell-group__line {
    height: 1rpx;
    background: #ececec;
  }
}
.btn-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .btn {
    width: 100%;
    height: 90rpx;
    text-align: center;
    line-height: 90rpx;
    border-radius: 50rpx;
  }

  .confirm {
    background: #4378ff;
    color: #fff;
  }
}
.group-info {
  background: #fff;
  width: 670rpx;
  box-sizing: border-box;
  border-radius: 16rpx;
  padding: 24rpx;
  word-break: break-all;
  font-size: 26rpx;
}
</style>
