<template>
  <view class="msg-reminder op-m-t-20">
    <sl-scroll-page :list="msgList" :total="total" :loading="loading" @reachBottom="reachBottom" ref="opScrollList">
      <template #content>
        <view
          class="msg-reminder-item op-m-b-20 op-m-l-20 op-m-r-20 op-p-20 op-bg-fff"
          v-for="(item, index) in msgList"
          :key="index"
          @tap="toDetail(item, index)"
        >
          <view class="op-flex op-flex-y-center">
            <view v-if="item.msgStatus === 'NEW'">
              <i class="msg-reminder-item-dot"></i>
            </view>
            <view>
              <view class="msg-reminder-item-date">{{ item.createDt ? $u.timeFormat(item.createDt, 'yyyy-mm-dd hh:MM:ss') : '' }}</view>
              <view class="op-m-t-20" v-html="item.content"></view>
            </view>
          </view>
        </view>
      </template>
    </sl-scroll-page>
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
      loading: 'loading',
      total: 0,
      params: {
        sysPlatform: '',
        sysPlatformList: ['MTDS_SUPER_GUIDE', 'MTDS'],
        receiverId: '',
        pageNo: 1,
        pageSize: 20
      },
      msgList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    initStart() {
      this.loading = 'success'
      this.getPageList(1)
    },
    async getPageList(pageNo = 1) {
      this.loading = 'loading'
      this.params.pageNo = pageNo
      this.params.receiverId = this.userInfo?.id
      const { status, data, message } = await this.$http('announcement/msgList', this.params)
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }
      if (this.params.pageNo === 1) {
        this.msgList = []
      }
      this.msgList = this.msgList.concat(data.records)
      this.total = data.total
      this.loading = 'success'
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
    async toDetail(item, index) {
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
      if (sysNode === 'NEW_TODO') {
        const type = item?.businessId.split('#')[0]
        const businessId = item?.businessId.split('#')[1]
        let pageName = 'broker-detail'
        let params = {
          brokerId: businessId,
          todoId: item.id,
          sourceFrom: 'todo'
        }
        if (type === 'CUSTOMER_SETTLE_APPLY_WAIT_CONFIRM') {
          // 结算申请待确认 - 点击查看到客户详情页-结算信息-待确认
          pageName = 'broker-customer-Info'
          params = {
            bringOrderId: businessId,
            currentStatusIndex: '1',
            todoId: item.id
          }
        } else if (type === 'CUSTOMER_WAIT_CONFIRM') {
          // 报备客户待确认 - 点击查看跳转到带单客户列表定位到该客户
          pageName = 'broker-list'
          params = { bringOrderId: businessId, tabType: 'bringOrder', todoId: item.id }
        } else if (type === 'COOPERATIVE_CANCELLATION_TO_BE_CONFIRMED') {
          // 合作取消待确认 - 点击查看跳转到中介详情页
          pageName = 'broker-detail'
          params = {
            brokerId: businessId,
            todoId: item.id,
            sourceFrom: 'todo'
          }
        }
        if (pageName) {
          this.$jumpTo({
            name: pageName,
            params: params
          })
        }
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
    },
    reachBottom() {
      if (this.msgList.length < this.total) {
        this.getPageList(this.params.pageNo + 1)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.msg-reminder {
  font-size: 24rpx;
  &-item {
    border-radius: 15rpx;
    &-dot {
      display: inline-block;
      width: 20rpx;
      height: 20rpx;
      margin-right: 15rpx;
      border-radius: 50%;
      background-color: red;
    }
    &-date {
      color: rgb(153, 153, 153);
    }
  }
}
</style>
