<template>
  <view class="pages-toto-task__cantract op-p-b-lg">
    <ServiceOrderInfo :orderId="orderId" :customerInfo="customerInfo"></ServiceOrderInfo>
    <sl-collapse :title="title + '信息'" toggler>
      <template #content>
        <u-form :model="params" :labelStyle="{ fontSize: '26rpx' }">
          <view style="padding: 0 24rpx">
            <u-form-item label="方案名称" label-width="200rpx" borderBottom>
              <u-input
                placeholder="请输入方案名称"
                border="none"
                type="input"
                inputAlign="right"
                fontSize="26rpx"
                :clearable="false"
                v-model="params.caseName"
              ></u-input>
            </u-form-item>
            <u-form-item label="设计方案描述" label-width="200rpx" borderBottom>
              <u-input
                placeholder="请输入设计方案描述"
                border="none"
                type="input"
                inputAlign="right"
                fontSize="26rpx"
                :clearable="false"
                v-model="params.designDescription"
              ></u-input>
            </u-form-item>
            <u-form-item label="备注" label-width="200rpx" borderBottom>
              <u-input
                placeholder="请输入备注"
                border="none"
                type="input"
                inputAlign="right"
                fontSize="26rpx"
                :clearable="false"
                v-model="params.remark"
              ></u-input>
            </u-form-item>
            <u-form-item label="上传设计图：" labelPosition="top" label-width="300rpx" prop="designDrawings" required>
              <view class="op-m-t-20">
                <sl-upload
                  v-model="params.designDrawings"
                  tipsText="说明：如上传PNG、JPG格式图片，上传后客户在【欧派家居集团】小程序可查看对应图片。"
                ></sl-upload>
              </view>
            </u-form-item>
            <u-form-item label="上传附件：" labelPosition="top" label-width="300rpx">
              <view class="op-m-t-20">
                <sl-upload v-model="params.attachments"></sl-upload>
              </view>
            </u-form-item>
          </view>
        </u-form>
      </template>
    </sl-collapse>
    <TaskAttr ref="TaskAttrRef" :taskId="taskId"></TaskAttr>
    <view class="pages-toto-task__foot op-flex-xy-center op-flex-between op-p-lg" v-if="!loading">
      <view class="op-flex-1 op-m-r-20">
        <u-button type="primary" text="保存任务" size="small" @click="instanceTaskSave"></u-button>
      </view>
      <view class="op-flex-1">
        <u-button type="primary" text="任务完成" size="small" @click="toAssigned"></u-button>
      </view>
    </view>
  </view>
</template>

<script>
const taskAssignedFn = 'TO_DO_TASK_ASSIGNED_DESIGN_DRAWING'
import { mapActions } from 'vuex'
import ServiceOrderInfo from '@/pages-todo-task/components/service-order-info.vue'
import TaskAttr from '@/pages-todo-task/components/task-attr.vue'
export default {
  components: { ServiceOrderInfo, TaskAttr },
  data() {
    return {
      loading: true,
      // 任务ID
      taskId: null,
      // 服务单ID
      orderId: null,
      // 任务类型
      standardTaskCode: null,
      title: null,
      // 任务详情
      taskDetail: null,
      // 服务单详情
      orderSimpleInfo: null,
      params: {
        attachments: [], // 上传附件
        designDrawings: [], // 上传设计图
        remark: '', // 备注
        caseName: '', // 方案名称
        designDescription: '' // 设计方案描述
      }
    }
  },
  computed: {
    // 客户信息
    customerInfo() {
      const customerInfo = this.orderSimpleInfo?.customerInfo || {}
      const brandName = this.orderSimpleInfo?.brandName
      const categoryName = this.orderSimpleInfo?.categoryName
      customerInfo.brandCategoryName = `${brandName || ''}${categoryName || ''}`
      return customerInfo
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async init() {
      this.loading = true
      await this.getOrderSimpleInfo()
      await this.getOrderDetail()
      this.loading = false
    },
    // 获取服务单详情
    async getOrderSimpleInfo() {
      if (!this.orderId) {
        return
      }
      try {
        const { status, data, message } = await this.$http('customer/orderSimpleInfo', {
          orderId: this.orderId,
          telEncrypt: true
        })
        if (!status) {
          this.$Toast(message || '服务单详情加载失败')
          return
        }
        this.orderSimpleInfo = data
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    },
    // 获取设计详情
    async getOrderDetail() {
      if (!this.orderId) {
        return
      }
      try {
        const { status, data, message } = await this.$http('todoTask/orderDesignDetail', {
          orderId: this.orderId,
          designType: this.standardTaskCode
        })
        if (!status) {
          this.$Toast(message || '方案设计加载失败')
          return
        }
        if (data) {
          Object.keys(this.params).forEach((key) => {
            this.params[key] = data[key]
          })
        }
      } catch (error) {
        console.error('获取方案设计', error)
      }
    },
    handelParams() {
      const taskProperty = this.$refs.TaskAttrRef.taskProperty
      const taskParams = {
        id: this.taskId,
        planStartDt: taskProperty.planStartDt,
        planCompleteDt: taskProperty.planCompleteDt,
        createDt: taskProperty.createDt,
        actCompleteDt: taskProperty.actCompleteDt,
        businessId: this.orderId,
        businessData: Object.assign({}, this.params)
      }
      return taskParams
    },
    // 保存任务
    async instanceTaskSave() {
      if (!this.params.designDrawings.length) {
        this.$Toast('请上传设计图')
        return
      }
      uni.showLoading({ title: '正在保存...', mask: true })
      const params = this.handelParams()
      console.log('instanceTaskSave', params)
      const { status, message } = await this.$http('todoTask/instanceTaskSave', params)
      if (!status) {
        this.$Toast(message || '保存失败')
        return
      }
      this.$Toast('保存成功')
    },
    // 去选择责任人
    toAssigned() {
      this.$jumpTo({ name: 'todo-task-assigned', params: { taskAssignedFn, taskId: this.taskId } })
    },
    // 提交任务
    async instanceTaskDeal(nextTask) {
      const params = this.handelParams()
      params.nextTask = nextTask
      const { status, message } = await this.$http('todoTask/instanceTaskDeal', params)
      if (!status) {
        this.$Toast(message || '任务提交失败')
        return
      }
      this.$Toast('任务提交成功')
      uni.$emit('CONTRACT_LIST_REFRESH')
      setTimeout(() => {
        this.$back()
      }, 1500)
    }
  },
  async onLoad(query) {
    this.taskId = query?.taskId
    this.orderId = query?.orderId
    this.standardTaskCode = query?.standardTaskCode
    this.title = query?.title
    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }
    this.init()
    // 下一步任务确认
    uni.$on(taskAssignedFn, this.instanceTaskDeal)
  },
  onUnload() {
    uni.$off(taskAssignedFn)
  }
}
</script>
<style lang="scss" scoped>
.pages-toto-task {
  &__cantract {
    padding-bottom: 150rpx;
    /deep/ .u-modal__content {
      padding: 0;
      padding-top: 0;
    }
    /deep/ .u-checkbox {
      padding: 6rpx 0;
    }
  }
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
</style>
