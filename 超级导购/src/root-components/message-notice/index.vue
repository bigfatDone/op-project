<template>
  <view class="message-notice__content op-flex op-flex-y-center op-bg-fff">
    <view class="message-icon">
      <sl-image width="38rpx" height="38rpx" :src="iconUrl"></sl-image>
    </view>
    <swiper
      :vertical="true"
      circular
      :interval="duration"
      :autoplay="true"
      class="message-notice__swiper op-flex-1"
      v-if="messageList.length"
    >
      <swiper-item v-for="(item, index) in messageList" :key="index" class="swiper__item" @click="toDetail(index)">
        <view class="item-text">{{ item }}</view>
      </swiper-item>
    </swiper>
    <view class="message-notice__swiper op-flex-1" v-else>
      <view class="item-text" @click="viewMore">查看更多历史消息</view>
    </view>

    <view class="message-more" @click="viewMore">更多 ></view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { switchTab } from '@/utils/uniapi.js'
import { isJSON, getOauth2AccessToken } from '@/utils/tools'
import env from '@/utils/env'
import { OP_DESIGNHOME_MP_APPID } from '@/utils/_var'
export default {
  data() {
    return {
      messageList: [],
      duration: 5000,
      iconUrl: `${env.ossUrl}/MTDS/sale-tool-frontend/images/home/message.png`
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    viewMore() {
      this.$jumpTo('announcement-list')
    },
    async initMesage() {
      const { status, data } = await this.$http('announcement/msgList', {
        sysPlatform: '',
        sysPlatformList: ['MTDS_SUPER_GUIDE', 'MTDS'],
        receiverId: this.userInfo?.id,
        msgStatus: 'NEW',
        pageNo: 1,
        pageSize: 3
      })
      if (status) {
        this.messageList = data.records.map((item) => item.content)
      }
    },
    // 服务单-合同签订数据
    async getOrderContractSignInfo(orderId = '') {
      if (!orderId) {
        return this.$Toast('获取任务异常')
      }
      const { status, data } = await this.$http('customer/contractSignInfo', {
        orderId: orderId,
        telEncrypt: true
      })
      if (status && data && !data.signContracted) {
        return 'edit'
      }

      return 'detail'
    },
    // 查询正在直播中的数据
    async checkLivingData() {
      const categoryIds = {
        UAT: '1646430751120687105',
        PRO: '1645232704818339841'
      }
      const { status, data } = await this.$http('business/findLiveListByCategoryIdNotAnonymous', {
        categoryId: categoryIds[env.nodeEnvType],
        getSubCategory: false,
        liveStatus: 'living',
        pageNo: 1,
        pageSize: 1
      })
      const records = data?.records || []
      if (!records.length) {
        console.error('当前不存在正在直播的活动')
      }
      const liveNotifyInfo = records[0] || {}
      return new Promise((resolve) => {
        if (!status) {
          return resolve({})
        }
        resolve(liveNotifyInfo)
      })
    },
    // 查询正在直播中的数据
    async checkLivingZhixuetangData() {
      const categoryIds = {
        UAT: '1706214928452046849',
        PRO: '1712472829791322114'
      }
      const { status, data } = await this.$http('business/findLiveListByCategoryIdNotAnonymous', {
        categoryId: categoryIds[env.nodeEnvType],
        getSubCategory: false,
        liveStatus: 'living',
        pageNo: 1,
        pageSize: 1
      })
      const records = data?.records || []
      if (!records.length) {
        console.error('当前不存在正在直播的活动')
      }
      const liveNotifyInfo = records[0] || {}
      return new Promise((resolve) => {
        if (!status) {
          return resolve({})
        }
        resolve(liveNotifyInfo)
      })
    },
    async toDetail(index) {
      const item = this.messageList[index]
      const { sysNode, sysModule } = item
      item.msgStatus === 'NEW' &&
        (await this.$http('announcement/msgRead', {
          messageIds: [item.id]
        }))
      this.msgList[index].msgStatus = 'READ'
      // 电商派单
      if (sysNode === 'ECOMMERCE_ORDER_CUSTOMER_INTERNAL') {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${env?.crmLink}?title=电商派单`),
            title: '电商派单',
            opCollectId: 'sale-tool-page-h5-dianshangpaidan'
          }
        })
        return
      }
      // 培训直播跳转
      if (sysNode === 'CMS_LIVE_NOTIFY') {
        const { liveStatus, id } = await this.checkLivingData()
        if (liveStatus === 'living') {
          this.$jumpTo({
            name: 'live-training-room',
            params: {
              detailId: id
            }
          })
          return
        }
        this.$jumpTo({ name: 'live-training-index' })
        return
      }
      // 制造知学堂直播跳转
      if (sysNode === 'CMS_LIVE_ZHIXUETANG_NOTIFY') {
        const { liveStatus, id, extendInfo } = await this.checkLivingZhixuetangData()
        const _extendInfo = isJSON(extendInfo) ? JSON.parse(extendInfo) : []
        if (liveStatus === 'living') {
          this.$jumpTo({
            name: 'zhixuetang-room',
            params: {
              detailId: id,
              channelId: _extendInfo[0]?.channelNum
            }
          })
          return
        }
        this.$jumpTo({ name: 'zhixuetang-index' })
        return
      }
      if (sysNode === 'CMS_LIVE_ZHIXUETANG_NOTIFY_V2') {
        console.log(item)
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${env.studyUrl}/MC/liveDetail?detailId=${item.id}&isPush=true`),
            title: '直播详情'
          }
        })
        return
      }
      if (sysNode === 'POINTS_CHANGE') {
        this.$jumpTo({
          name: 'integral-get-use',
          params: {
            tab: 1
          }
        })
        return
      }
      // 优惠宝活动海报更新
      if (sysNode === 'POSTER_NOTIFY') {
        this.$jumpTo({
          name: 'activity-admin-index',
          params: {
            id: item.businessId.split(',')[0],
            toPoster: true
          }
        })
      }
      // 看跳转IM聊天小程序
      if (sysModule === 'TCIM') {
        uni.navigateToMiniProgram({
          appId: OP_DESIGNHOME_MP_APPID,
          path: item.businessId + '&token=' + getOauth2AccessToken(),
          extraData: {},
          envVersion: env.envVersion,
          success(res) {
            console.log('success', res)
            if (res.errMsg === 'openMiniProgram:ok') {
              // 打开成功
            } else {
              // 打开失败
              this.$back()
            }
          },
          fail(res) {
            console.log('fail', res)
          }
        })
        return
      }
      if (!item.businessId) {
        return
      }
      const businessId = JSON.parse(item.businessId)
      const taskParams = {
        taskId: businessId.extInfo?.taskId,
        orderId: businessId.extInfo?.orderId,
        standardNodeCode: businessId.extInfo?.standardNodeCode,
        standardTaskCode: businessId.extInfo?.standardTaskCode,
        serviceId: businessId.extInfo?.serviceId,
        operateType: 'edit'
      }
      switch (businessId.onClick) {
        case 'jump_customer_list':
          uni.setStorageSync('zbdsQuery', {
            currentTabIndex: businessId.extInfo.currentTabIndex,
            customerId: businessId.extInfo.customerId,
            idList:
              parseInt(businessId.extInfo.currentTabIndex) === 1
                ? businessId.extInfo.potentialCustomerIdList
                : parseInt(businessId.extInfo.currentTabIndex) === 0
                ? businessId.extInfo.customerIdList
                : ''
          })
          switchTab('customer', { currentTabIndex: businessId.extInfo.currentTabIndex })
          break
        case 'jump_task_detail':
          this.$jumpTo({
            name: 'todo-task-contract',
            params: {
              taskId: businessId.extInfo.taskId,
              orderId: businessId.extInfo.orderId,
              operateType: (await this.getOrderContractSignInfo(businessId.extInfo.orderId)) || 'detail'
            }
          })
          break
        case 'jump_standard_process_handle':
          switch (businessId.extInfo?.standardTaskCode) {
            case 't_chuchi':
              // 初尺
              this.$jumpTo({
                name: 'standard-process-measure',
                params: taskParams
              })
              break
            case 't_fanganjiancha':
              // 方案检查
              this.$jumpTo({
                name: 'plan-inspect',
                params: taskParams
              })
              break
            case 't_hetongshentu':
              // 防错技审
              this.$jumpTo({
                name: 'standard-process-task-contractReviewDrawing',
                params: taskParams
              })
              break
            case 't_hetongshenjia':
              // 合同审价
              this.$jumpTo({
                name: 'standard-process-task-contractReviewPrice',
                params: taskParams
              })
              break
            default:
              break
          }
          break
        default:
          return
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.message-notice {
  &__content {
    border-radius: 32rpx;
    margin: 24rpx;
    padding: 0 10rpx;
    height: 64rpx;
    .message-more {
      font-size: 24rpx;
      color: #bebecc;
    }
  }
  &__swiper {
    height: 40rpx;
    line-height: 40rpx;
    display: flex;
    align-items: center;
    margin-left: 16rpx;
    font-size: 28rpx;
    color: #333333;
    .swiper__item {
      width: 100%;
    }
    .item-text {
      width: 100%;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}
</style>
