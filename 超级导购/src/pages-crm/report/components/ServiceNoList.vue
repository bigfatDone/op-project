<template>
  <!-- 跟进记录 -->
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <view class="item-panel op-p-x-lg op-p-y-sm" v-for="(item, index) in dataList" :key="index" @click="jumpServiceNoInfo(item)">
      <view class="head-panel op-flex-between op-flex-y-center">
        <div class="title-panel op-flex-y-center">
          <view class="icon-panel"></view>
          <text class="title">{{ item.customerName }}</text>
        </div>
        <div v-if="sourceChannel.length" class="sourceChannel-tag op-nowrap" @click="showSourceChannel">
          {{ sourceChannel[0] || '未知' }}
          <i class="iconfont icon-xiangyou" v-if="sourceChannel.length > 1"></i>
        </div>
      </view>
      <div class="content-panel">
        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">{{ item.customerTel }}</view>
          </view>
        </view>
        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">{{ (item.customerRegionText && detail.customerRegionText.split('.').join('')) || '' }}</view>
          </view>
        </view>
        <view class="cell" style="font-size: 24rpx">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">建档时间：{{ item.createDt }}</view>
            <view class="content op-flex-1 op-flex op-flex-end">
              <view>导购：{{ item.salesman || '无' }}</view>
            </view>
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
import { ShowInfo, Confirm } from '@/utils/dialog'
import env from '@/utils/env'
export default {
  props: {
    showFoot: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      isLoadEnd: false,
      actionTypeId: 0,
      params: {
        actionType: ''
      },
      dataList: [],
      loading: ''
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName', 'reportInfo', 'userInfo']),
    // 服务单关联的报备
    detail() {
      return (this.reportInfo && this.reportInfo.reportInfo) || {}
    },
    sourceChannel() {
      const sourceChannel = this.detail ? this.detail.sourceChannel : ''
      const list = sourceChannel.split('') || []
      const txt = []
      if (list.length) {
        for (let i = 0; i < list.length; i += 3) {
          const t = this.getDictCodeName('ROOT_MTDS_source_channel', `ROOT_MTDS_source_channel_${list[i]}${list[i + 1]}${list[i + 2]}`)
          // console.log('sourceChannel', t)
          txt.push(t)
        }
      }
      return txt
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    handleCopy,
    showSourceChannel() {
      ShowInfo('渠道来源', this.sourceChannel.join('.') || '未知')
    },
    itemToggle(index) {
      this.dataList[index].toggle = !this.dataList[index].toggle
    },
    async getServiceNoList() {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { id } = this.detail
      try {
        let params = {
          searchType: 'customerReport',
          reportId: id
        }

        const { status, data, message } = await this.$http('customer/serviceNoPage', params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '客户列表获取失败')
          return
        }
        const list = (data?.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            customerRegionText: next.customerRegionText ? next.customerRegionText.replace(/\./g, '') : ''
          })
          return prev
        }, [])
        this.dataList = this.dataList.concat(list)
      } catch (error) {
        throw new Error(error)
      }
    },
    async jumpServiceNoInfo(item) {
      const handleJump = () => {
        this.$jumpTo({
          name: 'customer-info',
          params: {
            customerId: item.customerId,
            serviceId: item.serviceId
          }
        })
      }
      if (item.newCustomer) {
        const params = {
          businessType: 'customer',
          businessId: item.customerId
        }
        await this.$http('customer/serviceNoReadSave', params)
      }
      if (item.sourceChannel === '108') {
        uni.requestSubscribeMessage({
          tmplIds: [weixin.wxTmplIds.serviceNo],
          complete: (res) => {
            if (res) {
              handleJump()
            }
          }
        })
      } else {
        handleJump()
      }
    },

    async init() {
      /* await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_followup_mode'],
        restart: true
      }) */
      this.getServiceNoList()
    },
    //客户详情
    gotoPage(item, str) {
      console.log(item)
      if (str === '客户详情') {
        this.$jumpTo({
          name: 'customer-info',
          params: {
            customerId: item.extension.relatedCustomerId,
            serviceId: item.extension.relatedServiceId,
            serviceType: 'self'
          }
        })
      } else {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(
              // eslint-disable-next-line max-len
              `${env.aiUrl}/serviceNo/#/pages/serviceNo/reportInfo?reportId=${item.extension.relatedReportId}&applicationType=business&h5appType=serviceNo&&mtdsId=${this.userInfo.id}`
            ),
            title: '报备详情'
          }
        })
      }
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
.width-90 {
  width: 180rpx;
}
.sourceChannel-tag {
  height: 40rpx;
  background: #ffeee3;
  border-radius: 4px;
  font-size: 24rpx;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  color: #ff7f26;
  line-height: 40rpx;
  padding: 0 8rpx;
  margin-left: 10rpx;
}
</style>
