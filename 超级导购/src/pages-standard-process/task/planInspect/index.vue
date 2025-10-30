<template>
  <view class="plan-inspect">
    <template v-if="!disabled">
      <OrderTaskSelector
        ref="OrderTaskSelector"
        v-model="checkedServiceOrder"
        :serviceId="serviceId"
        :orderId="orderId"
        :standardTaskCode="standardTaskCode"
        @change="changeOrder"
      />
      <sl-card title="审核内容" toggler required>
        <view slot="right">
          <view class="card-btn" @click="handleShowPicker">查看</view>
        </view>
        <!-- <view class="op-flex" style="padding: 24rpx" slot="content">
          <view class="jump-btn">
            <u-button size="mini" type="primary" @click="onJump('standard-process-customer-baseinfo', '', '')">客户信息</u-button>
          </view>
          <view class="jump-btn" v-if="workflowTaskList.includes('t_chuchi')">
            <u-button size="mini" type="primary" @click="onJump('standard-process-measure', 'n_liangchi', 't_chuchi')">初尺</u-button>
          </view>
          <view class="jump-btn" v-if="workflowTaskList.includes('t_fanganchugao')">
            <u-button size="mini" type="primary" @click="onJump('plan-first-draft', 'n_fangansheji', 't_fanganchugao')">方案初稿</u-button>
          </view>
        </view> -->
      </sl-card>
      <sl-card title="审核意见">
        <view class="op-flex" slot="right">
          <view :class="['radio-btn', { checked: inspectSuggest === true }]" @click="inspectSuggest = true">合理</view>
          <view :class="['radio-btn', { checked: inspectSuggest === false }]" @click="inspectSuggest = false">不合理</view>
        </view>
        <view slot="content">
          <view class="tip">请先查看前面任务的完成情况，再进行审批</view>
          <view v-if="inspectSuggest === false">
            <sl-collapse v-for="item in inspectSection" :key="item.module" :title="item.module" toggler :customStyle="{}">
              <view slot="content">
                <view class="" v-if="spaceList.length">
                  <view class="space-order-content" v-for="(space, index) in spaceList" :key="index">
                    <view class="op-card-title" style="width: 100%">{{ space.brandName + space.categoryName }}</view>
                    <view class="space-tabs">
                      <view class="space-tab" v-for="(spaceItem, spaceIndex) in space.spaceList" :key="spaceIndex">
                        <view
                          class="tab"
                          :class="{ active: getSpaceSelected(item.spaceList, spaceItem) !== -1 }"
                          @click="spaceListAdd(item, spaceItem)"
                        >
                          {{ spaceItem.spaceName }}
                        </view>
                      </view>
                    </view>
                  </view>
                </view>
                <view class="space-cell">
                  <u-textarea v-model="item.remark" placeholder="输入空间备注/客户要求"></u-textarea>
                </view>
                <sl-cell title="语音备注" titleColor="#787d85" titleSize="28rpx" titleWidth="140rpx" padding="24rpx" :border="false">
                  <sl-recorder v-model="item.voiceAttachments" :multiple="true" text-color="#4378ff"></sl-recorder>
                </sl-cell>
              </view>
            </sl-collapse>
          </view>
        </view>
      </sl-card>
    </template>
    <sl-collapse v-if="inspectSuggest === false && returnRecord.length" title="历史记录" toggler>
      <view slot="content">
        <view v-for="item in returnRecord" :key="item.id" class="return-record">
          <!-- <view v-for="module in item.moduleList" :key="module.module" class="module-list">
            <view class="module">
              <view class="module-title">{{ module.module }}：</view>
              <view class="module-space">{{ module.spaceNameArray.join('、') }}</view>
            </view>
            <view class="module-remark">{{ module.remark }}</view>
          </view> -->
          <view class="space-string" v-html="item.dealRemark"></view>
          <sl-cell title="操作人" :content="item.assigneeName" :border="false" />
          <sl-cell title="操作时间" :content="formatDate(item.createDt, 'yyyy-MM-dd HH:mm:ss')" :border="false" />
        </view>
      </view>
    </sl-collapse>

    <sl-collapse v-if="disabled" title="历史记录" toggler>
      <view slot="content">
        <view class="return-record">
          <sl-cell title="状态" content="任务完成" :border="false" />
          <sl-cell title="操作人" :content="viewData.lastUpdator" :border="false" />
          <sl-cell title="操作时间" :content="formatDate(viewData.lastUpdateDt, 'yyyy-MM-dd HH:mm:ss')" :border="false" />
        </view>
      </view>
    </sl-collapse>

    <view class="pages-toto-task__foot op-flex-xy-center op-flex-between op-p-lg" v-if="!loading && !disabled">
      <view class="op-flex-1 op-m-r-20">
        <u-button type="primary" text="保存任务" size="small" @click="instanceTaskSave"></u-button>
      </view>
      <view v-if="inspectSuggest === false" class="op-flex-1">
        <u-button type="primary" text="回退任务" size="small" @click="onReturnTask"></u-button>
      </view>
      <view v-else class="op-flex-1">
        <u-button type="primary" text="任务完成" size="small" @click="submitTask"></u-button>
      </view>
    </view>

    <!-- <u-action-sheet
      :actions="actionSheetList"
      :show="actionSheetShow"
      @select="actionSheetHandle"
      cancelText="取消"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="true"
      :closeOnClickAction="true"
      @close="actionSheetShow = false"
    ></u-action-sheet> -->
    <u-picker
      ref="inspectPickerRef"
      :show="actionSheetShow"
      :columns="[checkOrderList, actionSheetList]"
      keyName="name"
      :immediateChange="true"
      @change="changeActionSheetHandler"
      @confirm="actionSheetHandle"
      @close="actionSheetShow = false"
      @cancel="actionSheetShow = false"
    ></u-picker>

    <AlterationBtn
      :serviceId="serviceId"
      :orderId="orderId"
      :taskName="title"
      :source="standardTaskCode"
      :brand="brand"
      :category="category"
    ></AlterationBtn>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { getQrCodeContent, isObject, formatDate, waitForUserInfo, deepClone } from '@/utils/tools.js'
// import space from '@/pages-standard-process/task/planFirstDraft/static/space'
import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector'
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn.vue'
// const taskAssignedFn = 'TO_DO_TASK_ASSIGNED_DESIGN_DRAWING'

const getInspectSection = () => {
  return ['空间布局', '整体风格/元素', '空间配置', '空间效果', '客户需求', '价格预算'].map((item, index) => {
    return {
      module: item,
      moduleCode: index + 1,
      spaceList: [],
      remark: '',
      voiceAttachments: []
    }
  })
}

export default {
  components: { OrderTaskSelector, AlterationBtn },
  data() {
    this.autoSaveTimeId = null
    return {
      loading: true,
      serviceId: null,
      // 任务ID
      taskId: null,
      // 服务单ID
      orderId: null,
      // 任务节点
      standardNodeCode: null,
      // 任务类型
      standardTaskCode: null,
      // 可查看的任务列表
      workflowTaskList: ['t_chuchi', 't_fanganchugao'],
      inspectSuggest: null,
      spaceDefault: [],
      inspectSection: getInspectSection(),
      disabled: false,
      operateType: '',
      returnRecord: [],
      checkedServiceOrder: [],
      actionSheetList: [{ name: '客户信息' }, { name: '初尺' }, { name: '方案初稿' }],
      actionSheetShow: false,
      showInspectPicker: false,
      title: '',
      brand: '',
      category: '',
      spaceList: [],
      checkedOrderList: [], // 服务单列表
      checkedOrder: {
        taskId: '',
        orderId: '',
        brand: '',
        brandName: '',
        category: '',
        categoryName: '',
        standardTaskCode: '',
        standardNodeCode: ''
      },
      checkedOrderId: '',
      viewData: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    checkOrderList() {
      const list = this.checkedServiceOrder.map((item) => {
        return {
          orderId: item.orderId,
          serviceId: item.serviceId,
          name: item.brandName + item.categoryName
        }
      })
      return list
    }
  },
  methods: {
    formatDate,
    biClick() {
      this.$emit('biClick', 'measure_registration')
    },
    async init() {
      this.loading = true
      // await this.getOrderMeasureInfo()
      await this.getOrderSimpleInfo()
      await this.getOrderDetail(this.orderId)
      await this.getHistoryRecord()
      await this.getTaskDetail()
      await this.getWorkflowTaskList(this.taskDetail.workflowId)
      await this.getInspectInfo(this.orderId)
      if (this.disabled) {
        this.getViewData()
      }
      // await this.prevTasks()
      this.loading = false
    },
    handleShowPicker() {
      this.actionSheetShow = true
    },
    changeActionSheetHandler(e) {
      const { columnIndex, indexs } = e
      const currentIndexs = this.$deepClone(indexs)
      this.$refs.inspectPickerRef.setIndexs(currentIndexs)
    },
    async getJumpTaskInfo(nodeCode, taskCode) {
      const orderId = this.orderId
      const { status, data } = await this.$http('standardProcess/orderTaskDetail', { orderId, nodeCode, taskCode })
      if (!status || !data) {
        return
      }
      return data
    },
    // 获取服务单详情
    async getOrderSimpleInfo() {
      const { status, data } = await this.$http('customer/orderSimpleInfo', {
        orderId: this.orderId,
        telEncrypt: true
      })
      if (!status) {
        return
      }
      this.orderSimpleInfo = data
      if (!this.spaceList.length || !this.spaceList.find((item) => item.orderId === this.orderId)) {
        this.checkedOrder = deepClone(this.orderSimpleInfo)
        this.spaceList.push({ ...this.checkedOrder, orderId: this.orderId, taskId: this.taskId, spaceList: [] })
      }
    },
    // 查询流程节点任务列表
    async getWorkflowTaskList(workflowId) {
      if (!workflowId) {
        return
      }
      const { status, data } = await this.$http('todoTask/selectWorkflowTaskListById', { id: workflowId })
      if (!status) {
        return
      }
      if (data) {
        this.workflowTaskList = this.workflowTaskList.filter((x) => data.some((e) => e.standardTaskCode === x))
      }
    },
    async onJump(name, standardNodeCode, standardTaskCode, orderId, serviceId) {
      const params = {
        // taskId: this.taskId,
        orderId: orderId,
        standardNodeCode,
        standardTaskCode,
        serviceId: serviceId,
        operateType: 'detail',
        hideReturnHistory: 1
      }

      if (standardNodeCode && standardTaskCode) {
        params.taskId = (await this.getJumpTaskInfo(standardNodeCode, standardTaskCode)).id
      } else {
        params.customerId = this.orderSimpleInfo.customerId
      }

      this.$jumpTo({ name, params })
    },
    spaceListAdd(inspectItem, spaceItem) {
      const inspectSpaceList = inspectItem.spaceList
      if (this.getSpaceSelected(inspectSpaceList, spaceItem) !== -1) {
        inspectSpaceList.splice(this.getSpaceSelected(inspectSpaceList, spaceItem), 1)
        return
      }
      inspectSpaceList.push({
        parentSpaceType: spaceItem.parentSpaceType || '',
        parentSpaceName: spaceItem.parentSpaceName || '',
        spaceName: spaceItem.spaceName || '',
        spaceType: spaceItem.spaceType || '',
        orderId: spaceItem.orderId
      })
    },
    getSpaceSelected(inspectSpaceList, spaceItem) {
      return inspectSpaceList.findIndex(({ spaceType, orderId }) => spaceType === spaceItem.spaceType && orderId === spaceItem.orderId)
    },
    handelParams(orderId, taskId) {
      const taskParams = {
        id: taskId,
        businessId: orderId,
        businessData: {
          businessId: orderId,
          propose: this.inspectSuggest === true ? '合理' : '不合理',
          checkSpaceResultList:
            this.inspectSuggest === true
              ? []
              : this.inspectSection.map((item) => {
                  let inspectSpaceList = item.spaceList.filter((e) => e.orderId === orderId)
                  return {
                    module: item.module,
                    moduleCode: item.moduleCode,
                    spaceTypeArray: inspectSpaceList.map(({ spaceType }) => spaceType),
                    spaceNameArray: inspectSpaceList.map(({ spaceName }) => spaceName),
                    remark: item.remark,
                    voiceAttachments: item.voiceAttachments
                  }
                })
        }
      }
      return taskParams
    },
    checkValid() {
      if (this.inspectSuggest === null) {
        this.$Toast('请选择审核意见')
        return false
      }

      return true
    },
    // 保存任务
    async instanceTaskSave(showSuccessTips = true) {
      if (!this.checkValid()) {
        return
      }
      if (!this.spaceList) {
        return
      }
      let businessDataList = []
      this.spaceList.forEach((item) => {
        const { businessData } = this.handelParams(item.orderId, item.taskId)
        businessDataList.push({ ...businessData })
      })

      this.$refs.OrderTaskSelector.handleMultiTask({
        dealStatus: 'save',
        businessDataList,
        // attachmentsPathList: ['checkSpaceResultList[].voiceAttachments'],
        successTips: '任务保存成功',
        errorTips: '保存失败',
        showSuccessTips
      })
    },

    // 提交任务
    async submitTask() {
      if (!this.checkValid()) {
        return
      }
      if (!this.spaceList) {
        return
      }
      let businessDataList = []
      this.spaceList.forEach((item) => {
        const { businessData } = this.handelParams(item.orderId, item.taskId)
        businessDataList.push({ ...businessData })
      })

      this.$refs.OrderTaskSelector.handleMultiTask({
        dealStatus: 'submit',
        businessDataList,
        // attachmentsPathList: ['checkSpaceResultList[].voiceAttachments'],
        successTips: '任务提交成功',
        errorTips: '任务提交失败',
        callback: (status) => {
          if (!status) {
            return
          }
          uni.$emit('CONTRACT_LIST_REFRESH')
          setTimeout(() => {
            this.$back()
          }, 1500)
        }
      })
    },
    spaceListToString(spaceList) {
      const spaceString = spaceList
        .filter(({ spaceNameArray, remark }) => (spaceNameArray && spaceNameArray.length) || remark)
        .reduce((prev, { module, spaceNameArray, remark }) => {
          const spaceNameString = spaceNameArray.join('、')
          return `${prev}${module}：${spaceNameString}<br/>${remark}<br/>`
        }, '')
      console.log(spaceString, spaceList)
      return spaceString
    },
    async onReturnTask() {
      if (this.checkedServiceOrder.length > 1) {
        this.$Toast('任务不支持批量回退')
        return
      }
      if (!this.checkValid()) {
        return
      }
      if (!this.spaceList) {
        return
      }
      await this.instanceTaskSave(false)
      let result = true
      this.spaceList.forEach(async (item) => {
        const params = this.handelParams(item.orderId, item.taskId)
        const prevTask = await this.prevTasks(item.taskId)
        params.assigneeId = prevTask.workflowTask[0].principal
        params.workflowTaskId = prevTask.workflowTask[0].id
        params.workflowNodeId = prevTask.id
        params.orderId = item.orderId
        const checkSpaceResultList = params.businessData.checkSpaceResultList.map(({ voiceAttachments, ...item }) => item)
        // params.dealRemark = JSON.stringify(checkSpaceResultList)
        params.dealRemark = this.spaceListToString(checkSpaceResultList)
        // 提交任务回退
        const { status, message } = await this.$http('todoTask/dealReturnTaskUrl', params, { loading: '正在回退任务...' })
        if (!status) {
          this.$Toast(message || '任务回退失败')
          result = false
          return
        }
      })
      if (!result) {
        return
      }
      this.$Toast('任务回退成功')
      uni.$emit('CONTRACT_LIST_REFRESH')
      this.$back()
    },
    async getTaskList() {
      const { status, data } = await this.$http('todoTask/getTaskList', {
        // standardTaskCode: this.standardTaskCode,
        orderId: this.orderId,
        type: 'orderTask',
        status: 'return',
        standardTaskCode: 't_fanganjiancha',
        pageSize: 50
      })

      if (status) {
        console.log(data)
      }
    },
    // 获取历史记录
    async getHistoryRecord() {
      const { status, data } = await this.$http('todoTask/getTaskList', {
        // standardTaskCode: this.standardTaskCode,
        orderId: this.orderId,
        type: 'orderTask',
        status: 'return',
        lastOne: false,
        standardTaskCode: 't_fanganjiancha',
        pageSize: 50
      })

      if (status) {
        console.log(data)
        this.returnRecord = data.records
          .sort((a, b) => b.actCompleteDt - a.actCompleteDt)
          .map((item) => {
            // const moduleList = item.dealRemark ? JSON.parse(item.dealRemark) : []
            return {
              ...item,
              // moduleList: moduleList.filter(({ spaceNameArray }) => spaceNameArray && spaceNameArray.length),
              operateTime: formatDate(item.actCompleteDt, 'yyyy-MM-dd HH:mm:ss')
            }
          })
      }
    },
    async getViewData() {
      const data = await this.getJumpTaskInfo(this.standardNodeCode, this.standardTaskCode)
      this.viewData = data
    },
    // 获取量尺信息
    // async getOrderMeasureInfo() {
    //   const { status, data, message } = await this.$http('todoTask/getOrderMeasureInfo', {
    //     orderId: this.orderId,
    //     measureType: 't_chuchi'
    //   })
    //   if (!status) {
    //     this.$Toast(message || '量尺信息加载失败')
    //     return
    //   }
    //   this.spaceDefault = data?.spaces || []
    //   console.log('getOrderMeasureInfo', data)
    // },
    async getOrderDetail(orderId) {
      const { status, data, message } = await this.$http('standardProcess/getDesignSchemes', {
        orderId: orderId
      })
      if (!status) {
        this.$Toast(message || '方案加载失败')
        return
      }
      if (data) {
        const spaces = (data?.[0]?.spaceAttachments || []).filter(({ standardTaskCode }) => standardTaskCode === 't_fanganchugao')
        //this.spaceList = spaces
        this.setSpaceData(spaces, orderId)
      }
    },
    async setSpaceData(data = [], orderId) {
      const spaceList = data.reduce((cur, next) => {
        cur.push({
          ...next,
          orderId: orderId
        })
        return cur
      }, [])

      this.spaceList.forEach((item) => {
        if (item.orderId === orderId) {
          item.spaceList = spaceList
          return
        }
      })
    },
    // 获取任务详情
    async getTaskDetail() {
      const { status, data, message } = await this.$http('todoTask/instanceTaskDetail', {
        taskId: this.taskId
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.taskDetail = data

      // 消息跳转后端无法判断办理状态,此处根据办理状态重新判断操作类型
      if (this.operateType !== 'detail' && data?.status !== 'todo') {
        this.operateType = 'detail'
        this.disabled = this.operateType === 'detail'
      }
      return data
    },
    // 获取回退节点责任人
    async prevTasks(taskId) {
      const { status, data } = await this.$http('todoTask/prevTasks', { taskId: taskId })
      if (!status) {
        return
      }
      console.log(data)
      const prevTask = data[data.length - 1]
      return prevTask
    },
    async getQrCodeQueryParams(query) {
      if (!query?.scene) {
        return
      }
      const sceneData = await getQrCodeContent(query.scene)
      if (isObject(sceneData)) {
        Object.entries(sceneData).forEach(([key, value]) => {
          query[key] = value
        })
      }
    },
    async checkUserPermission(query) {
      await waitForUserInfo()
      this.taskId = query?.taskId
      await this.getTaskDetail()
      const assigneeIdList = this.taskDetail?.assigneeList.map((x) => x.assigneeId)
      let message = ''
      let isPermission = true
      /* 商场内人员：责任人可查看办理，其他人只能查看 */
      // if (this.userInfo?.orgId !== this.taskDetail?.orgId) {
      //   message = '非商场人员，暂无查看权限'
      //   isPermission = false
      // }
      if (!assigneeIdList.includes(this.userInfo?.id) && query.operateType !== 'detail') {
        message = '您不是该任务的责任人或参与人，暂无操作权限'
        isPermission = false
      }
      if (!isPermission) {
        this.$Toast(message)
      }
      return isPermission
    },
    async getInspectInfo(orderId) {
      const { status, data, message } = await this.$http('todoTask/orderConfirmDetail', {
        orderId: orderId,
        confirmType: this.standardTaskCode,
        standardNodeCode: this.standardNodeCode
      })

      if (!status || !data) {
        this.$Toast(message || '信息加载失败')
        return
      }
      if (data?.propose) {
        this.inspectSuggest = data?.propose === '合理'
      }
      if (data.confirmSpaceList.length) {
        this.inspectSection.forEach((item) => {
          data.confirmSpaceList.forEach((x) => {
            x?.spaceTypeArray.forEach((spaceTypeItem, index) => {
              if (x.module === item.module) {
                item.remark = x.remark
                item.voiceAttachments = x.voiceAttachments
                this.spaceListAdd(item, { orderId: x.orderId, spaceType: spaceTypeItem, spaceName: x?.spaceNameArray[index] })
              }
            })
          })
        })
      }
    },
    actionSheetHandle({ value }) {
      this.actionSheetShow = false
      if (!value.length) {
        return
      }
      let checkedOrder = value[0]
      let checkedTask = value[1]
      if (checkedTask?.name === '客户信息') {
        this.onJump('standard-process-customer-baseinfo', '', '', checkedOrder?.orderId, checkedOrder?.serviceId)
      }
      if (checkedTask?.name === '初尺') {
        this.onJump('standard-process-measure', 'n_liangchi', 't_chuchi', checkedOrder?.orderId, checkedOrder?.serviceId)
      }
      if (checkedTask?.name === '方案初稿') {
        this.onJump('plan-first-draft', 'n_fangansheji', 't_fanganchugao', checkedOrder?.orderId, checkedOrder?.serviceId)
      }
    },
    /* 选择服务单回显 */
    async changeOrder(data) {
      if (!data?.checkedItem) {
        return
      }
      if (!this.spaceList.length || !this.spaceList.find((item) => item.orderId === data.checkedItem?.orderId)) {
        this.spaceList.push({ ...data.checkedItem, taskId: data.checkedItem?.id, spaceList: [] })
        await this.getOrderDetail(data.checkedItem?.orderId)
        await this.getInspectInfo(data.checkedItem?.orderId)
      }
      if (!data?.checked) {
        this.spaceList = this.spaceList.length && this.spaceList.filter((item) => item.orderId != data.checkedItem?.orderId)
      }
      console.log('changeOrder--this.spaceList==', data, this.spaceList)
    }
  },
  async onLoad(query) {
    await this.getQrCodeQueryParams(query)
    const isPermission = await this.checkUserPermission(query)
    if (!isPermission) {
      // 强制跳转首页
      setTimeout(() => {
        this.$jumpTo({ name: 'home', type: 'reLaunch' })
      }, 3000)
      return
    }
    this.taskId = query?.taskId
    this.orderId = query?.orderId
    this.standardNodeCode = query?.standardNodeCode
    this.standardTaskCode = query?.standardTaskCode
    this.serviceId = query?.serviceId
    this.disabled = query?.operateType === 'detail'
    this.operateType = query?.operateType
    this.brand = query?.brand
    this.category = query?.category
    this.title = query?.title
    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }

    this.init()

    this.autoSaveTimeId = setInterval(() => {
      if (this.disabled) {
        return
      }
      this.instanceTaskSave()
    }, 2 * 60 * 1000)
  },
  onUnload() {
    clearInterval(this.autoSaveTimeId)
  }
}
</script>
<style lang="scss" scoped>
.plan-inspect {
  padding-bottom: 150rpx;
}

.jump-btn {
  flex-shrink: 0;
  width: 150rpx;
  margin-right: 24rpx;
}

.radio-btn {
  line-height: 64rpx;
  margin-left: 24rpx;
  padding: 0 24rpx;
  background: #f0f2f6;
  border-radius: 32rpx;
  font-size: 28rpx;
  color: #787b82;

  &.checked {
    background: #4378ff;
    color: #fff;
  }
}

.tip {
  padding: 24rpx;
  font-size: 24rpx;
  color: #787d85;
}

.space-cell {
  padding: 24rpx;
}

.pages-toto-task {
  &__foot {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 26;
    box-shadow: 0px 0px 15rpx 0rpx rgba(0, 0, 0, 0.1);
  }
}

.space-tabs {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 14rpx;
  width: 100%;
  .space-tab {
    width: 20%;
    display: flex;
    align-items: center;
    justify-content: center;
    .tab {
      display: inline-block;
      margin-top: 12rpx;
      text-align: center;
      width: 86%;
      height: 64rpx;
      line-height: 64rpx;
      border-radius: 8rpx;
      font-size: 28rpx;
      font-weight: 400;
      background: #f4f5f8;
      color: #484c54;
    }
    .active {
      color: #4378ff;
      background: #dce9ff;
    }
  }
}

.return-record {
  margin-bottom: 12rpx;
  border-bottom: 1rpx solid #eee;
  font-size: 26rpx;
  color: #333;

  .module-list {
    margin: 0 24rpx;
    padding: 24rpx 0;
  }

  .module {
    display: flex;
    margin-bottom: 24rpx;
  }
}

.space-string {
  padding: 0 24rpx;
  line-height: 2;
}

.card-btn {
  width: 144rpx;
  height: 60rpx;
  text-align: center;
  line-height: 60rpx;
  background: #4378ff;
  border-radius: 30rpx;
  color: #fff;
  font-size: 24rpx;
  font-weight: 400;
}
.space-add {
  width: 144rpx;
  height: 60rpx;
  text-align: center;
  line-height: 60rpx;
  background: #4378ff;
  border-radius: 30rpx;
  color: #fff;
  font-size: 24rpx;
  font-weight: 400;
}
.space-order-content {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  padding: 24rpx;
  padding-bottom: 10rpx;
}
</style>
