<template>
  <view>
    <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom" emptyText="当前没有可参与活动">
      <view slot="head">
        <view class="op-flex op-flex-xy-center op-bg-fff">
          <sl-u-tabs
            :list="tabsList"
            :navStyle="{ padding: '0 6px', height: '44px' }"
            :itemStyle="{ padding: '0 40px', height: '44px' }"
            :inactiveStyle="{ fontSize: '30rpx', fontWeight: 500, color: '#333333' }"
            :activeStyle="{ fontSize: '30rpx', fontWeight: 600, color: '#4378FF', transform: 'scale(1.3)' }"
            lineColor="#4378FF"
            :lineWidth="30"
            :current="currentTabIndex"
            @click="tabClick"
          ></sl-u-tabs>
        </view>
      </view>
      <template slot="content" v-if="dataList.length">
        <view class="activity-list safe-padding-bottom op-p-x-lg op-p-b-lg">
          <view class="op-m-t-lg activity-item" v-for="item in dataList" :key="item.id" @click="handleToActivity(item)">
            <sl-image-custom
              width="100%"
              height="351rpx"
              radius="16rpx"
              :src="handlePath(item.activityImage || DEFAULT_NO_DATA_IMAGE, 800)"
            ></sl-image-custom>
            <view class="activity-item__tag op-flex-xy-center" v-if="item.activityMark">{{ item.activityMark }}</view>
          </view>
        </view>
      </template>
      <template slot="foot">
        <view class="footer" @click="handleToList()">
          <view class="footer-submit">查看登记记录</view>
        </view>
      </template>
    </sl-scroll-page>

    <!-- 客服悬浮入口 -->
    <view class="dezhuyun-module" @click="handleToDeZhuYun">
      <image
        style="width: 130rpx; height: 130rpx"
        :src="handlePath('https://mtdsosscdn.oppein.com/MCSY/files/catalog/2025-02-28/1092876734205214720.png', 720)"
        mode="widthFix"
      ></image>
    </view>

    <!-- 添加说明弹窗 -->
    <u-modal :show="showDescModal" title="温馨提示" @confirm="showDescModal = false">
      <view class="des-box">
        <view>参加企补活动需先在mtds-超级导购菜单完成资料进件后方可参与。</view>
        <view style="color: red; font-size: 22rpx" class="op-m-t-base">有疑问可咨询各事业部主动营销老师或总监</view>
      </view>
    </u-modal>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
export default {
  data() {
    return {
      loading: 'nomore',
      total: 0,
      dataList: [],
      params: {
        customerId: '',
        customerName: '',
        customerTel: '',
        orgId: '',
        pageNo: 1,
        pageSize: 20
      },
      activityYear: '2025',
      currentTabIndex: 0,
      tabsList: [
        {
          name: '2025'
        },
        {
          name: '2024'
        }
      ],
      homeActivityType: [],
      hasApplyInfo: false,
      showDescModal: false
    }
  },
  methods: {
    handlePath,
    // 获取国补活动列表(用户可参与的活动)
    async getSubsidyActivityList(pageNo = 1) {
      // TODO 当前接口暂时不分页
      // pageNo === 1 && (this.dataList = [])
      // this.params.pageNo = pageNo

      this.loading = 'loading'
      const params = {
        activityYear: this.activityYear
      }
      if (this.homeActivityType === 'qibu') {
        params.activityTypeList = 'activity_enterprise'
      } else {
        params.activityTypeList = 'activity_unionpay,activity_ecommerce,activity_pos'
      }

      const { status, data, message } = await this.$http('stateSubsidy/subsidyOrderActivityList', params)
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '补贴活动获取失败，请稍候重试')
        return
      }

      // this.total = data.total
      this.total = data.length
      this.loading = 'success'
      const list = data || []
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
    },
    reachBottom() {
      // TODO 当前接口暂时不分页
      // if (this.total > this.dataList.length) {
      //   this.getSubsidyActivityList(this.params.pageNo + 1)
      // }
    },
    // 跳转到活动
    handleToActivity(item) {
      // activityType 补贴类型
      // activity_unionpay 云闪付国补
      // activity_ecommerce 电商国补
      // activity_enterprise 企补
      // activity_pos 银联POS机活动
      if (item.activityType === 'activity_ecommerce') {
        this.$jumpTo({
          name: 'gb-ec',
          params: {
            activityId: item?.id
          }
        })
        return
      }
      // 企补判断商场是否存在进件完成的数据记录
      if (item.activityType === 'activity_enterprise' && !this.hasApplyInfo) {
        this.showDescModal = true
        return
      }
      this.$jumpTo({
        name: 'state-subsidy',
        params: {
          activityId: item?.id,
          title: item?.name || item?.activityName || '补贴活动', // 无活动名称时，默认显示“补贴活动”
          activityCategoryType: item?.activityCategoryType
        }
      })
    },
    // 查看登记记录
    handleToList() {
      this.$jumpTo({ name: 'gb-list', params: { homeActivityType: this.homeActivityType } })
    },
    tabClick(e) {
      this.activityYear = e.name
      this.getSubsidyActivityList()
    },
    // 跳转到客服平台
    handleToDeZhuYun() {
      const pageUrl = 'https://u-w15018769046.dezhuyun.com/dzfront/web/home?token=2aeeuivmaE3q&showChat=false&layout=true'
      this.$jumpTo({
        name: 'h5',
        params: { page: encodeURIComponent(pageUrl), notParams: true, title: '客服平台' }
      })
    },
    // 企补判断商场是否存在进件完成的数据记录
    async checkApplyInfo() {
      const { status, data, message } = await this.$http('stateSubsidy/getDefaultApplyInfo')
      if (!status) {
        this.$Toast(message || '获取进件申请信息失败，请稍候重试')
        return
      }
      this.hasApplyInfo = data
    }
  },
  onLoad(query) {
    this.homeActivityType = query?.homeActivityType
    if (this.homeActivityType === 'qibu') {
      this.tabsList = [
        {
          name: '2025'
        }
      ]
      uni.setNavigationBarTitle({
        title: '企业直补 专属活动'
      })
      this.checkApplyInfo()
    }
    this.getSubsidyActivityList()
  }
}
</script>
<style lang="scss" scoped>
.activity-list {
  .activity-item {
    position: relative;
    border-radius: 16rpx;
    overflow: hidden;
  }
  .activity-item__tag {
    position: absolute;
    top: 0;
    right: 0;
    padding: 0 24rpx;
    height: 54rpx;
    background: #00ccc4;
    border-radius: 0 16rpx 0 16rpx;
    font-weight: 400;
    font-size: 28rpx;
    color: #ffffff;
  }
  .tips {
    padding: 100rpx 0;
    margin: 24rpx 24rpx 0;
    background: #ffffff;
    border-radius: 24rpx;
    font-size: 28rpx;
    color: #333;
    text-align: center;
  }
}
.footer {
  padding: 24rpx;
  background-color: #fff;
  padding-bottom: calc(constant(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS < 11.2 */
  padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS >= 11.2 */
}
.footer-submit {
  height: 88rpx;
  line-height: 88rpx;
  color: #fff;
  background: #4378ff;
  border-radius: 45rpx;
  font-size: 32rpx;
  text-align: center;
}
.dezhuyun-module {
  position: fixed;
  right: $uni-spacing-row-lg;
  bottom: 150rpx;
}
</style>
