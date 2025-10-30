<template>
  <!-- 跟进记录 -->
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <view class="interactTrail-tabs op-flex op-p-y-base op-p-x-lg">
      <view
        v-for="(item, index) in actionTypeList"
        :key="item.actionType"
        @click="tabsChange(index)"
        :op-collect-id="`app_serviceNo_${item.actionType.toLocaleLowerCase()}`"
        :class="['item', item.actionType === params.actionType && 'active']"
      >
        {{ item.title }}
      </view>
    </view>

    <view class="item-panel op-p-x-lg op-p-y-sm" v-for="(item, index) in dataList" :key="index">
      <view class="head-panel op-flex-between op-flex-y-center">
        <div class="title-panel op-flex-y-center">
          <view class="icon-panel"></view>
          <text class="title">{{ item.createDt ? formatDate(item.createDt, 'yyyy-MM-dd HH:mm:ss') : '无' }}</text>
        </div>
        <div class="collapse-panel op-flex-y-center" @click="itemToggle(index)">
          <text>{{ item.toggle ? '收起' : '展开' }}</text>
          <u-icon :name="item.toggle ? 'arrow-up' : 'arrow-down'" color="#93A4D0" size="18rpx"></u-icon>
        </div>
      </view>
      <div class="content-panel">
        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">跟进方式</view>
            <view class="content">
              {{ getDictCodeName('ROOT_MTDS_followup_mode', `ROOT_MTDS_followup_mode_${item.followupMode}`) || '无' }}
            </view>
          </view>
        </view>
        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">下次跟进时间</view>
            <view class="content">{{ item.nextFollowupDt ? formatDate(item.nextFollowupDt, 'yyyy-MM-dd') : '无' }}</view>
          </view>
        </view>
        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">跟进内容</view>
            <view class="content op-flex-1">{{ item.record || '无' }}</view>
          </view>
        </view>
        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">语音备注</view>
            <view class="content">
              <text v-if="!item.audioAttachments || !item.audioAttachments.length">无</text>
              <sl-recorder v-else :multiple="true" :disabled="true" :value="item.audioAttachments"></sl-recorder>
            </view>
          </view>
        </view>
        <view class="cell" v-if="item.toggle">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">跟进人</view>
            <view class="content">{{ item.creator || '无' }}</view>
          </view>
        </view>
        <view class="cell" v-if="item.toggle && item.followupMode === 'followup_mode_jd'">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">进店时间</view>
            <view class="content">{{ item.arriveDt ? formatDate(item.arriveDt, 'yyyy-MM-dd HH:mm:ss') : '无' }}</view>
          </view>
        </view>
        <view class="cell" v-if="item.toggle">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">附件</view>
            <view v-if="item.attachments && item.attachments.length" class="content" style="margin-right: -16rpx">
              <sl-upload :disabled="true" :deletable="false" :value="item.attachments" />
            </view>
            <div class="content" v-else>无</div>
          </view>
        </view>
      </div>
    </view>
    <u-empty
      v-if="dataList.length === 0 && loading === 'success'"
      mode="list"
      text="暂无数据"
      icon="https://mtdsosscdn.oppein.com/empty/list.png"
    ></u-empty>
  </scroll-view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { handleCopy } from '@/utils/uniapi'
import { formatDate } from '@/utils/tools'
import { AUDIO_SUFFIX } from '@/utils/_var'
export default {
  data() {
    return {
      isLoadEnd: false,
      actionTypeId: 0,
      params: {
        actionType: ''
      },
      actionTypeList: [
        { title: '导购跟进', actionType: 'service', api: 'getServiceFollowup', list: [] },
        { title: '业务员跟进', actionType: 'sales', api: 'getServiceFollowup', list: [] },
        { title: '商场客服跟进', actionType: 'business', api: 'getBusinessFollowup', list: [] }
      ],
      loading: ''
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName', 'customerInfo']),
    serviceNoInfo() {
      return this.customerInfo ? this.customerInfo.serviceNoInfo : null
    },
    dataList() {
      return this.actionTypeList[this.actionTypeId].list
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    handleCopy,
    itemToggle(index) {
      this.actionTypeList[this.actionTypeId].list[index].toggle = !this.actionTypeList[this.actionTypeId].list[index].toggle
    },
    async tabsChange(index) {
      this.actionTypeId = index
      this.params.actionType = this.actionTypeList[index].actionType
      const api = this.actionTypeList[index].api
      this.isLoadEnd = false
      await this[api]()
      this.isLoadEnd = true
    },
    async getServiceFollowup() {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { serviceId } = this.serviceNoInfo
      try {
        const { status, data, message } = await this.$http('customer/getServiceFollowup', {
          serviceId,
          businessId: serviceId,
          includePotentialCustomer: true
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '跟进列表获取失败')
          return
        }
        this.actionTypeList[0].list = data.serviceFollowupList.map((x) => ({
          ...x,
          audioAttachments: x.attachments.filter((a) => AUDIO_SUFFIX.includes(a.suffix.toUpperCase())),
          toggle: false
        }))
        this.actionTypeList[1].list = data.reportFollowupList.map((x) => ({
          ...x,
          audioAttachments: x.attachments.filter((a) => AUDIO_SUFFIX.includes(a.suffix.toUpperCase())),
          toggle: false
        }))
      } catch (error) {
        throw new Error(error)
      }
    },
    async getBusinessFollowup() {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { serviceId } = this.serviceNoInfo
      try {
        const { status, data, message } = await this.$http('customer/getBusinessFollowup', {
          serviceId
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '跟进列表获取失败')
          return
        }
        this.actionTypeList[2].list = data.map((x) => ({
          ...x,
          audioAttachments: x.attachments.filter((a) => AUDIO_SUFFIX.includes(a.suffix.toUpperCase())),
          toggle: false
        }))
      } catch (error) {
        throw new Error(error)
      }
    },

    async init() {
      await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_followup_mode'],
        restart: true
      })
      this.tabsChange(0)
    }
  }
}
</script>
<style lang="scss" scoped>
.interactTrail-tabs {
  .item {
    flex: 1;
    color: #333;
    height: 64rpx;
    line-height: 64rpx;
    font-size: 28rpx;
    text-align: center;
    border-radius: 40rpx;
    background: #eaecf1;
    &.active {
      color: #fff;
      background: #4378ff;
    }
    & + .item {
      margin-left: $uni-spacing-row-lg;
    }
  }
}
.item-panel {
  position: relative;

  & + .item-panel::before {
    content: '';
    display: block;
    position: absolute;
    left: 24rpx;
    right: 0;
    top: 0;
    height: 1rpx;
    background-color: #edeff5;
  }

  .title-panel {
    height: 74rpx;
    font-size: 28rpx;
    font-family: PingFangSC-Semibold, PingFang SC;
    font-weight: 600;
    color: #333333;
    line-height: 74rpx;
  }
  .collapse-panel {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #93a4d0;
    line-height: 48rpx;
  }
  .cell {
    padding: 7rpx 0;
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 44rpx;
    .content {
      word-break: break-all;
      text-align: right;
    }
  }
}
</style>
