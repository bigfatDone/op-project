<template>
  <view class="card-panel">
    <view class="head-panel op-flex-between op-flex-y-center op-p-l-lg">
      <div class="title-panel op-flex-y-center">
        <view class="icon-panel"></view>
        <text class="title">任务信息</text>
      </div>
    </view>
    <div class="content-panel">
      <view class="op-flex-between op-flex-y-center cell">
        <view class="label op-nowrap">计划执行时长</view>
        <view class="content op-flex-1">{{ planTaskDuration }}</view>
      </view>
      <view class="op-flex-between op-flex-y-center cell">
        <view class="label op-nowrap">计划开始时间</view>
        <view class="content op-flex-1">
          <view
            @longpress="
              $copyText(taskDetail.planStartDt ? formatDate(taskDetail.planStartDt, 'yyyy-MM-dd HH:mm:ss') : '暂无', '计划开始时间')
            "
          >
            {{ taskDetail.planStartDt ? formatDate(taskDetail.planStartDt, 'yyyy-MM-dd HH:mm:ss') : '暂无' }}
          </view>
        </view>
      </view>
      <view class="op-flex-between op-flex-y-center cell">
        <view class="label op-nowrap">计划完成时间</view>
        <view class="content op-flex-1">
          <view
            @longpress="
              $copyText(taskDetail.planCompleteDt ? formatDate(taskDetail.planCompleteDt, 'yyyy-MM-dd HH:mm:ss') : '暂无', '计划开始时间')
            "
          >
            {{ taskDetail.planCompleteDt ? formatDate(taskDetail.planCompleteDt, 'yyyy-MM-dd HH:mm:ss') : '暂无' }}
          </view>
        </view>
      </view>
      <view class="op-flex-between op-flex-y-center cell" v-if="taskDetail.status === 'complete'">
        <view class="label op-nowrap">任务完成时间</view>
        <view class="content op-flex-1">
          <view
            @longpress="
              $copyText(taskDetail.actCompleteDt ? formatDate(taskDetail.actCompleteDt, 'yyyy-MM-dd HH:mm:ss') : '暂无', '任务完成时间')
            "
          >
            {{ taskDetail.actCompleteDt ? formatDate(taskDetail.actCompleteDt, 'yyyy-MM-dd HH:mm:ss') : '暂无' }}
          </view>
        </view>
      </view>
      <view class="op-flex-between op-flex-y-center cell" v-if="taskDetail.status === 'complete'">
        <view class="label op-nowrap">实际执行时长</view>
        <view class="content op-flex-1">{{ taskDuration }}</view>
      </view>
      <view class="op-flex-between op-flex-y-center cell">
        <view class="label op-nowrap">任务是否超时</view>
        <view class="content op-flex-1">
          <view class="timeout-tag" :class="{ not: !taskDetail.isTodoTaskTimeout }">
            {{ taskDetail.isTodoTaskTimeout ? '超时' : '未超时' }}
          </view>
        </view>
      </view>
      <view class="op-flex-between op-flex-y-center cell">
        <view class="label op-nowrap">责任人</view>
        <view class="content op-flex-1">
          <template v-if="taskDetail.principalIdList && taskDetail.principalIdList.length">
            <UserInfo v-for="(item, index) in taskDetail.principalIdList" :key="index" :uid="item"></UserInfo>
          </template>
          <div v-else>无</div>
        </view>
      </view>
      <view class="op-flex-between op-flex-y-center cell">
        <view class="label op-nowrap">参与人</view>
        <view class="content op-flex-1">
          <template v-if="taskDetail.participantIdList && taskDetail.participantIdList.length">
            <UserInfo v-for="(item, index) in taskDetail.participantIdList" :key="index" :uid="item"></UserInfo>
          </template>
          <div v-else>无</div>
        </view>
      </view>
      <template v-if="task.standardTaskCode === 't_kehuyaoyue'">
        <view class="op-flex-between op-flex-y-center cell">
          <view class="label op-nowrap">更新人</view>
          <view class="content op-flex-1">
            <template v-if="yaoYueInfo.haveUpdate && yaoYueInfo.lastUpdator">
              <view>{{ yaoYueInfo.lastUpdator }}</view>
            </template>
            <div v-else>无</div>
          </view>
        </view>
        <view class="op-flex-between op-flex-y-center cell">
          <view class="label op-nowrap">更新时间</view>
          <view class="content op-flex-1">
            <view>
              {{ yaoYueInfo.haveUpdate && yaoYueInfo.lastUpdateDt ? formatDate(yaoYueInfo.lastUpdateDt, 'yyyy-MM-dd HH:mm:ss') : '无' }}
            </view>
          </view>
        </view>
      </template>
    </div>
    <div class="card-footer op-p-lg">
      <!-- 先判断任务类型 -->

      <!-- 产品安装闭环：查看 -->
      <div v-if="task.standardTaskCode === 't_chanpinanzhuang'" class="btn" @click="viewTask()">查看</div>
      <!-- 传单生产：无法办理，只能查看 -->
      <div v-else-if="task.standardTaskCode === 't_dingdanxiadan'">
        <div v-if="taskDetail.status === 'todo' && hasHandlePremission" class="tips">请前往MTDS-PC端或CAXA软件操作传单</div>
        <div v-else-if="taskDetail.status === 'complete'" class="btn" @click="viewTask()">查看</div>
      </div>

      <!-- 合同签订：收款 办理 输入验证码 查看 -->
      <div v-else-if="task.standardTaskCode === 't_hetongqianding'">
        <view class="op-flex" v-if="hasHandlePremission" style="flex-wrap: nowrap; overflow-x: auto; white-space: nowrap">
          <div class="btn_contract" @click="handlerReturnTask()" v-if="taskDetail.canFallback">回退</div>
          <div
            class="btn_contract"
            @click="handleTask()"
            v-if="taskDetail.status === 'todo' && taskDetail.contractConfirmStatus !== 'confirming'"
          >
            办理
          </div>
          <div class="btn_contract" @click="viewTask()" v-else>查看</div>

          <div class="btn_contract" @click="handleTaskCode()" v-if="taskDetail.contractConfirmStatus === 'confirming'">输入验证码</div>
        </view>
        <div v-else-if="taskDetail.status === 'complete'" class="btn" @click="viewTask()">查看</div>
      </div>

      <!-- 客户邀约：变更，查看 -->
      <div v-else-if="task.standardTaskCode === 't_kehuyaoyue'">
        <div class="op-flex">
          <template v-if="hasHandlePremission">
            <div v-if="taskDetail.status === 'todo'" class="btn" @click="handleTask()">办理</div>
            <div v-else-if="taskDetail.status === 'complete'" class="btn" @click="taskChange()">变更</div>
          </template>
          <div v-if="taskDetail.status === 'complete'" class="btn" @click="viewTask()">查看</div>
        </div>
      </div>

      <!-- 方案讲解、方案确稿：收款，变更，查看， 办理 -->
      <div v-else-if="task.standardTaskCode === 't_fanganjiangjie' || task.standardTaskCode === 't_fanganquegao'">
        <div class="op-flex" v-if="hasHandlePremission">
          <div class="btn" @click="collectMoney()">收款</div>
          <div v-if="taskDetail.status === 'todo'" class="btn" @click="handleTask()">办理</div>
          <div v-else class="btn" @click="viewTask()">查看</div>
        </div>
        <div v-else-if="taskDetail.status === 'complete'" class="btn" @click="viewTask()">查看</div>
      </div>

      <!-- 初尺、复尺 -->
      <div v-else-if="task.standardTaskCode === 't_chuchi' || task.standardTaskCode === 't_shangmenfuchi'">
        <div v-if="taskDetail.status === 'todo' && hasHandlePremission" class="btn" @click="handleTask()">办理</div>
        <div v-else-if="taskDetail.status === 'complete'" class="op-flex">
          <div class="btn" @click="handleDownload()">下载</div>
          <div class="btn" @click="viewTask()">查看</div>
        </div>
      </div>

      <!-- 其他查看及办理的任务 -->
      <div v-else>
        <div v-if="taskDetail.status === 'todo' && hasHandlePremission" class="btn" @click="handleTask()">办理</div>
        <div v-else-if="taskDetail.status === 'complete'" class="btn" @click="viewTask()">查看</div>
        <!-- 合同下单：增加提示 -->
        <div v-if="task.standardTaskCode === 't_hetongxiadan'" class="op-m-y-20">
          <div v-if="taskDetail.status === 'todo'" class="tips">请前往MTDS-电脑端操作</div>
        </div>
      </div>
    </div>
    <VerificationCode ref="verificationCode" :orderId="serviceOrderInfo.id"></VerificationCode>

    <u-modal
      :show="downloadModalShow"
      :showCancelButton="true"
      confirmText="复制"
      @cancel="downloadModalShow = false"
      @confirm="copyDownloadUrl"
    >
      <view class="op-font-base">
        <view class="download-url op-m-b-base">
          {{ task.standardTaskCode === 't_chuchi' ? '初尺' : '复尺' }}图片下载地址：{{ downloadUrl }}
        </view>
        <view class="download-tips">注：请复制下载地址后前往浏览器下载</view>
      </view>
    </u-modal>
  </view>
</template>
<script>
import { formatDate, objectToQuery } from '@/utils/tools'
import env from '@/utils/env'
import UserInfo from './UserInfo.vue'
import VerificationCode from './VerificationCode.vue'
import { showLoading, hideLoading } from '@/utils/loading'

export default {
  components: { UserInfo, VerificationCode },
  props: {
    serviceNoInfo: {
      type: Object,
      default: () => ({})
    },
    serviceOrderInfo: {
      type: Object,
      default: () => ({})
    },
    task: {
      type: Object,
      default: () => ({})
    },
    serviceType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      taskDetail: {
        planStartDt: null, // 任务到达时间
        actCompleteDt: null, // 实际完成时间
        principalId: null, // 任务处理人id
        principalIdList: [], // 任务处理人id列表
        participantId: null, // 任务参与人id
        participantIdList: [], // 任务参与人id列表
        status: null
      },
      orgDetail: '',
      yaoYueInfo: {},
      downloadModalShow: false,
      downloadUrl: ''
    }
  },
  computed: {
    hasHandlePremission() {
      return [].concat(this.taskDetail?.principalIdList, this.taskDetail?.participantIdList).includes(this.$store.getters.userInfo.id)
    },
    taskDuration() {
      const { createDt, actCompleteDt } = this.taskDetail
      if (!createDt || !actCompleteDt) {
        return '-'
      }
      const start = new Date(createDt)
      const end = new Date(actCompleteDt)
      const ms = end.getTime() - start.getTime()
      const s = (ms / 3600000).toFixed(1)
      return `${s}小时`
    },
    planTaskDuration() {
      const { planStartDt, planCompleteDt } = this.taskDetail
      if (!planStartDt || !planCompleteDt) {
        return '-'
      }
      const start = new Date(planStartDt)
      const end = new Date(planCompleteDt)
      const ms = end.getTime() - start.getTime()
      const s = (ms / 3600000).toFixed(1)
      return `${s}小时`
    }
  },
  watch: {
    task: {
      handler() {
        this.getTaskInfo()
      },
      immediate: true,
      deep: true
    }
  },
  created() {
    this.selectOrgById()
  },
  methods: {
    formatDate,
    async getTaskInfo() {
      const orderId = this.serviceOrderInfo.id
      const { standardNodeCode: nodeCode, standardTaskCode: taskCode } = this.task
      const { status, data } = await this.$http('standardProcess/orderTaskDetail', { orderId, nodeCode, taskCode })
      if (!status || !data) {
        this.$Toast('获取任务详情失败')
        return
      }
      this.taskDetail = data
      data?.standardTaskCode === 't_kehuyaoyue' && (await this.getYaoYueDetail())
    },
    // 邀约详情
    async getYaoYueDetail() {
      const { status, data } = await this.$http('todoTask/orderConfirmDetail', {
        orderId: this.serviceOrderInfo.id,
        confirmType: this.taskDetail.standardTaskCode || 't_kehuyaoyue',
        standardNodeCode: this.taskDetail.standardNodeCode || 'n_fangansheji'
      })
      if (!status || !data) {
        return
      }
      this.yaoYueInfo = data
    },
    async selectOrgById() {
      const { status, data } = await this.$http('standardProcess/selectOrgById', { orgId: this.serviceNoInfo?.orgId })
      if (!status || !data) {
        this.$Toast('获取详情失败')
        return
      }
      this.orgDetail = data
    },
    handleTaskCode() {
      this.$refs.verificationCode.show()
    },
    // 查看任务
    viewTask() {
      this.handleTask(true)
    },
    // 变更任务
    taskChange() {
      this.handleTask(false, true)
    },
    handleTask(isView = false, isChange = false) {
      const { standardNodeCode, standardTaskCode: tc, workflowTaskName } = this.task
      const params = {
        taskId: this.taskDetail.id,
        orderId: this.serviceOrderInfo.id,
        orderNo: this.serviceOrderInfo.orderNo,
        title: workflowTaskName,
        standardNodeCode,
        standardTaskCode: tc,
        serviceId: this.serviceNoInfo.serviceId,
        serviceType: this.serviceType,
        customerId: this.serviceNoInfo.customerId,
        operateType: isChange ? 'change' : isView ? 'detail' : 'edit',
        brand: this.serviceOrderInfo?.brand,
        category: this.serviceOrderInfo?.category
      }

      if (tc === 't_chuchi') {
        // 初尺
        // 触发订阅
        uni.requestSubscribeMessage({
          tmplIds: ['cIT2OCvpj7Gsk-EQqO5zPBRlOfBnQxZ4zDkmJlqWTrU']
        })
        this.$jumpTo({
          name: 'standard-process-measure',
          params
        })
      } else if (tc === 't_fanganchugao') {
        // 方案初稿
        this.$jumpTo({
          name: 'plan-first-draft',
          params
        })
      } else if (tc === 't_fanganjiancha') {
        // 方案检查
        // 触发订阅
        uni.requestSubscribeMessage({
          tmplIds: ['cIT2OCvpj7Gsk-EQqO5zPBRlOfBnQxZ4zDkmJlqWTrU']
        })
        this.$jumpTo({
          name: 'plan-inspect',
          params
        })
      } else if (tc === 't_kehuyaoyue') {
        // 客户邀约
        this.$jumpTo({
          name: 'customer-invite',
          params
        })
      } else if (tc === 't_fanganjiangjie') {
        // 方案讲解
        this.$jumpTo({
          name: 'plan-explain',
          params: { ...params, serviceType: this.serviceType || '' }
        })
      } else if (tc === 't_fanganquegao') {
        // 方案确稿
        this.$jumpTo({
          name: 'plan-definitive-draft',
          params
        })
      } else if (tc === 't_shangmenfuchi') {
        // 上门复尺
        this.$jumpTo({
          name: 'standard-process-measure',
          params
        })
      } else if (tc === 't_fangandinggao') {
        // 方案定稿
        this.$jumpTo({
          name: 'plan-finalization',
          params
        })
      } else if (tc === 't_hetongqianding') {
        // 合同签订
        this.$jumpTo({
          name: 'standard-process-contract',
          params: {
            ...params,
            showForwardToCustomerBtn: isView ? 1 : ''
          }
        })
      } else if (tc === 't_hetongxiadan') {
        // 合同下单
        this.$jumpTo({
          name: 'standard-process-task-contractOrder',
          params
        })
      } else if (tc === 't_hetongshentu') {
        // 合同技审
        // 触发订阅
        uni.requestSubscribeMessage({
          tmplIds: ['cIT2OCvpj7Gsk-EQqO5zPBRlOfBnQxZ4zDkmJlqWTrU']
        })
        this.$jumpTo({
          name: 'standard-process-task-contractReviewDrawing',
          params
        })
      } else if (tc === 't_hetongshenjia') {
        // 合同审价
        // 触发订阅
        uni.requestSubscribeMessage({
          tmplIds: ['cIT2OCvpj7Gsk-EQqO5zPBRlOfBnQxZ4zDkmJlqWTrU']
        })
        this.$jumpTo({
          name: 'standard-process-task-contractReviewPrice',
          params
        })
      } else if (tc === 't_dingdanxiadan') {
        // 传单生产
        this.$jumpTo({
          name: 'leaflet-production',
          params
        })
      } else if (tc === 't_chanpinanzhuang') {
        // 产品安装闭环
        if (isView) {
          this.$jumpTo({
            name: 'install-index',
            params: {
              orgNo: this.orgDetail?.orgNo,
              customerMobile: this.serviceNoInfo.tel,
              categoryList: this.serviceOrderInfo.category,
              taskId: this.taskDetail.id
            }
          })
        }
      }
      if (!isView) {
        this.$emit('handleTask')
      }
    },
    // 任务回退
    handlerReturnTask() {
      this.$jumpTo({
        name: 'todo-task-return',
        params: { taskId: this.taskDetail.id, orderId: this.serviceOrderInfo.id, taskCode: this.task.standardTaskCode }
      })
    },
    collectMoney() {
      const params = {
        isNeedAuth: 'no',
        serviceId: this.serviceNoInfo.serviceId,
        customerId: this.serviceNoInfo.customerId,
        serviceType: this.serviceType,
        scope: this.serviceType,
        isIndex: 'yes',
        ifReturn: 'no'
      }
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.aiUrl}/finance/#/pages/finance/refund?${objectToQuery(params)}`),
          title: '款项管理',
          opCollectId: `sale-tool-page-h5-shoukuan`
        }
      })
    },
    // 下载初尺或复尺提交的素材
    async handleDownload() {
      showLoading()
      const { status, data, message } = await this.$http('standardProcess/compressSpacePic', {
        orderId: this.serviceOrderInfo.id,
        measureType: this.task.standardTaskCode
      })
      hideLoading()
      if (status) {
        const domain = `${process.env.VUE_APP_AIURL}/superSales/#`
        const fileName = data.name.split('.')[0]
        this.downloadUrl = domain + `/pages-common/download-file/index?fileName=${fileName}&filePath=${data.ossKey}`
        this.downloadModalShow = true
      } else {
        this.$Toast(message || '获取下载链接失败')
      }
    },
    copyDownloadUrl() {
      uni.setClipboardData({
        data: this.downloadUrl
      })
      this.downloadModalShow = false
    }
  }
}
</script>

<style lang="scss" scoped>
.card-panel {
  position: relative;
  background-color: #fff;
  border-radius: 16rpx;
  margin: 0 16rpx 16rpx;
  .title-panel {
    height: 90rpx;
    line-height: 90rpx;
    margin-bottom: 10rpx;
    font-family: PingFangSC-Semibold, PingFang SC;
    font-weight: 600;
    color: #333333;
    font-family: PingFangSC-SNaNrpxibold;
    font-size: 30rpx;
  }
  .cell {
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    min-height: 80rpx;
    padding: 0 24rpx;
    line-height: 1.5;
    position: relative;
    .content {
      word-break: break-all;
      text-align: right;
    }
    &::after {
      content: '';
      position: absolute;
      display: block;
      left: 24rpx;
      right: 0;
      bottom: 0;
      height: 1rpx;
      background: #f2f2f2;
    }
  }
}

.btn_contract {
  background: #4378ff;
  padding: 22rpx 36rpx;
  color: #fff;
  font-family: PingFangSC-SNaNrpxibold;
  font-weight: 600;
  font-size: 32rpx;
  border-radius: 44rpx;
  margin-left: 16rpx;
}

.card-footer {
  .btn {
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    background: #4378ff;
    color: #fff;
    text-align: center;
    flex: 1;

    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 32rpx;
  }
  .btn + .btn {
    margin-left: 16rpx;
  }
}
.tips {
  color: #4378ff;
}
.download-url {
  width: 100%;
  word-break: break-all;
}
.download-tips {
  color: $main-color;
}
.timeout-tag {
  font-size: 24rpx;
  display: inline-block;
  line-height: 1;
  padding: 8rpx 20rpx;
  background: #fa3534;
  color: #fff;
  border-radius: 8rpx;
  &.not {
    background: #909399;
    color: #fff;
  }
}
</style>
