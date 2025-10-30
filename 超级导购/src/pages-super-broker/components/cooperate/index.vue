<template>
  <view class="op-height-100vh op-flex-column">
    <div id="page-tab" class="page-tab op-flex-y-center op-flex-around op-bg-fff">
      <div
        class="page-tab-item"
        :class="{ active: item.val === currentPage }"
        @click="tabListClick(item)"
        v-for="item in tabList"
        :key="item.val"
      >
        {{ item.name }}
        <div class="badge-box">
          <u-badge numberType="overflow" type="error" max="999" :value="subStatistics[statisticsMap[item.val]]"></u-badge>
        </div>
      </div>
    </div>
    <!-- 合作个人 -->
    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentPage === 0">
      <CooperateIndividuals ref="CooperateIndividualsRef" @handleCategoryChange="handleCategoryChange"></CooperateIndividuals>
    </view>
    <!-- 合作企业/工作室 -->
    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentPage === 1">
      <CooperateEnterprise ref="CooperateEnterpriseRef"></CooperateEnterprise>
    </view>

    <view class="invite-btn" @click="handleInvite">
      <view class="op-flex-x-center">
        <u-image width="140rpx" height="140rpx" mode="heightFix" :lazyLoad="true" :src="inviteBtn"></u-image>
      </view>
    </view>

    <!-- 分享 -->
    <SharePopup ref="SharePopupRef"></SharePopup>

    <u-safe-bottom></u-safe-bottom>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import env from '@/utils/env'
import { Modal } from '@/utils/dialog'

import CooperateIndividuals from './components/CooperateIndividuals.vue'
import CooperateEnterprise from './components/CooperateEnterprise.vue'
import SharePopup from './components/share-popup/index.vue'

export default {
  components: { CooperateIndividuals, CooperateEnterprise, SharePopup },
  inject: ['statistics'],
  data() {
    return {
      inviteBtn: `${env.ossCdnUrl}/MTDS/broker/images/yaoqinghezuo.png`,
      query: {},
      dataList: [],
      currentPage: 0,
      tabList: [
        { name: '合作个人', val: 0 },
        { name: '合作企业/工作室', val: 1 }
      ],
      tabChecked: 0,
      chargingMaskTop: 0,
      channelMode: 1,
      statisticsMap: {
        0: 'cooperationBrokerTotal',
        1: 'cooperationCompanyTotal'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    subStatistics() {
      return this.statistics
    }
  },
  mounted() {},
  methods: {
    ...mapActions(['checkUserMenuToPost']),
    handleCategoryChange(item) {
      this.channelMode = item.value
    },
    initStart() {
      this.currentPage = 0
      this.initChargingMask()
      uni.setNavigationBarTitle({
        title: '合作列表'
      })

      this.$nextTick(() => {
        if (this.currentPage === 0) {
          this.$refs.CooperateIndividualsRef && this.$refs.CooperateIndividualsRef.initStart()
        }
      })
    },
    tabListClick(e) {
      this.currentPage = e.val
      if (this.currentPage === 0) {
        this.$refs.CooperateIndividualsRef && this.$refs.CooperateIndividualsRef.initStart()
      } else {
        this.$refs.CooperateEnterpriseRef && this.$refs.CooperateEnterpriseRef.initStart()
      }
    },

    // 初始化滚动组件高度
    initChargingMask(retryTimes = 0) {
      //想要获取高度的元素名（class/id）
      const titleH = uni.createSelectorQuery().in(this).select('#page-tab')
      if (!titleH) {
        // 如没有找到元素，0.2秒后重试，最多重试3次
        if (retryTimes >= 3) {
          return
        }
        setTimeout(() => {
          this.initChargingMask(retryTimes + 1)
        }, 200)
        return
      }
      titleH
        .boundingClientRect((data) => {
          this.chargingMaskTop = data?.bottom || 0
          // this.scrollListHeight = this.systemInfo.windowHeight - top - this.bottom - this.headerHeight + 'px'
          //计算高度：元素高度=窗口高度-元素距离顶部的距离（data.top）
        })
        .exec()
    },
    // 检测是否存在模板数据
    async checkTemplateData() {
      const params = {
        name: '',
        pageNo: 1,
        pageSize: 0,
        orderDescs: [{ col: 'update_time', desc: true }],
        share: false
      }
      const { status, data } = await this.$http('broker/getCommissionTempPage', params, {
        loading: true
      })
      if (!status) {
        this.$Toast(data?.message || '佣金模板数据获取失败')
        return false
      }
      const _total = data?.total || 0
      if (!_total) {
        Modal({
          title: '温馨提示',
          content: '1、还未创建佣金模板，请先创建佣金模板\n2、配置完后再邀请中介合作带单',
          confirmText: '创建模板',
          cancelText: '取消',
          confirm: async () => {
            this.$showLoading()
            await this.checkUserMenuToPost({ permission: 'permission-broker-rule-template' })
            this.$hideLoading()
            if (!this.userMenuPermission?.['permission-broker-rule-template']) {
              this.$Toast('暂无权限，详情可咨询系统管理员配置!')
              return
            }
            this.$jumpTo({
              name: 'broker-rule-template-info',
              params: {
                id: '',
                type: 'create',
                title: '创建佣金模板'
              }
            })
          }
        })
        return false
      }
      return true
    },
    // 邀请合作
    async handleInvite() {
      const hasTemplate = await this.checkTemplateData()
      if (!hasTemplate) {
        return
      }
      this.$refs.SharePopupRef.show(this.currentPage, this.channelMode)
    }
  },
  async onLoad(query) {}
}
</script>

<style lang="scss" scoped>
.page-content {
  height: 0;
}
.page-tab {
  background: #ffffff;
  border-radius: 0 0 24rpx 24rpx;
  .page-tab-item {
    position: relative;
    line-height: 100rpx;
    font-family: PingFangSC-Medium;
    font-weight: 600;
    font-size: 32rpx;
    color: #333333;
    &.active {
      color: #4378ff;
      &::after {
        content: '';
        position: absolute;
        left: 50%;
        bottom: 8rpx;
        transform: translateX(-50%);
        width: 40rpx;
        height: 6rpx;
        background: #4378ff;
        border-radius: 4rpx;
      }
    }
    .badge-box {
      position: absolute;
      top: 16rpx;
      right: -64rpx;
      width: fit-content;
    }
  }
}

.invite-btn {
  position: fixed;
  width: 120rpx;
  bottom: 200rpx;
  right: 15rpx;
  z-index: 3;
  .invite-btn-content {
    width: 120rpx;
    height: 34rox;
    line-height: 34rpx;
    border-radius: 999rpx;
    font-size: 24rpx;
    font-weight: 600;
    color: #fff;
    position: absolute;
    bottom: -10rpx;
    left: 0;
    background-color: #70beff;
    text-align: center;
  }
}
</style>
