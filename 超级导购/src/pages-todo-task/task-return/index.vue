<template>
  <view class="pages-toto-task__return">
    <template v-if="backNodeList && backNodeList.length">
      <sl-card title="选择回退节点" v-if="showChooseOptions">
        <view slot="content" class="op-p-lg">
          <view v-for="(item, index) in backNodeList" :key="index" @click="handleNodeChoose(item)">
            <view class="op-flex-y-center">
              <sl-choose-icon :value="params.workflowNodeId === item.id" size="26rpx"></sl-choose-icon>
              <view class="op-font-26">{{ item.nodeName }}</view>
            </view>
          </view>
        </view>
      </sl-card>
      <sl-card title="选择回退任务" v-if="params.workflowNodeId && showChooseOptions">
        <view slot="content" class="op-p-lg">
          <view v-for="(item, index) in backTaskList" :key="index" @click="handleTaskChoose(item)">
            <view class="op-flex-y-center">
              <sl-choose-icon :value="params.workflowTaskId === item.id" size="26rpx"></sl-choose-icon>
              <view class="op-font-26">{{ item.name }}</view>
            </view>
          </view>
        </view>
      </sl-card>
      <sl-card :showHead="false" v-if="params.workflowTaskId">
        <view slot="content">
          <sl-cell title="下一步任务" :content="currentTask ? currentTask.name : '-'"></sl-cell>
          <sl-cell title="责任人" :content="params.assigneeId ? assigneeName : '暂无责任人'"></sl-cell>
          <sl-cell title="参与人" :content="params.participantId ? participantName : '暂无参与人'"></sl-cell>

          <sl-cell title="任务回退备注" isBlock :border="false">
            <u-textarea
              v-model="params.dealRemark"
              type="textarea"
              placeholder="请输入回退备注"
              placeholderStyle="font-size: 26rpx; font-weight: 400 !important"
              border="surround"
            />
          </sl-cell>
        </view>
      </sl-card>
    </template>
    <u-empty v-else mode="list" text="暂无可回退任务" icon="https://mtdsosscdn.oppein.com/empty/history.png"></u-empty>

    <view class="pages-toto-task__foot op-p-lg" v-if="backNodeList && backNodeList.length">
      <u-button type="primary" text="确定" size="small" @click="dealReturnTask"></u-button>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      // 任务ID
      taskId: '',
      // 服务单ID
      orderId: '',
      // 可回退节点
      backNodeList: [],
      // 可回退任务
      backTaskList: [],
      // 当前回退任务
      currentTask: '',
      // 责任人姓名
      assigneeName: '',
      // 参与人姓名
      participantName: '',
      params: {
        // 任务ID
        id: '',
        // 服务单ID
        orderId: '',
        // 责任人ID
        assigneeId: '',
        // 参与人ID
        participantId: '',
        // 回退节点ID
        workflowNodeId: '',
        // 回退任务ID
        workflowTaskId: '',
        // 回退备注
        dealRemark: ''
      },
      taskCode: '',
      showChooseOptions: true
    }
  },
  methods: {
    // 提交任务回退
    async dealReturnTask() {
      try {
        const { status, message } = await this.$http('todoTask/dealReturnTaskUrl', this.params, { loading: '正在回退任务...' })
        if (!status) {
          this.$Toast(message || '任务回退失败')
          return
        }
        this.$Toast('任务回退成功')
        uni.$emit('CONTRACT_LIST_REFRESH')
        this.$back()
      } catch (error) {
        console.error('任务回退', error)
      }
    },
    // 获取回退节点责任人
    async prevTasks() {
      try {
        const { status, message, data } = await this.$http('todoTask/prevTasks', { taskId: this.taskId })
        if (!status) {
          this.$Toast(message || '获取回退节点责任人失败')
          return
        }
        this.backNodeList = data
        // 合同签订回退默认选中方案确认-方案定稿
        if (this.taskCode === 't_hetongqianding') {
          const backNode = this.backNodeList.find((item) => item.nodeName === '方案确认')
          const backTack = backNode && backNode.workflowTask.find((item) => item.name === '方案定稿')
          if (backTack) {
            this.handleNodeChoose(backNode)
            this.handleTaskChoose(backTack)
            this.showChooseOptions = false
          }
        }
      } catch (error) {
        console.error('获取回退节点责任人', error)
      }
    },
    // 选择回退节点
    handleNodeChoose(item) {
      this.params.workflowNodeId = item.id
      this.backTaskList = item.workflowTask
    },
    // 选择回退任务
    handleTaskChoose(item) {
      this.currentTask = item

      this.params.workflowTaskId = this.currentTask.id
      this.params.assigneeId = this.currentTask.principal
      this.params.participantId = this.currentTask.participant

      this.assigneeName = this.currentTask.principalText
      this.participantName = this.currentTask.participantText
    }
  },
  onLoad(query) {
    this.taskId = query?.taskId
    this.orderId = query?.orderId
    this.params.id = query?.taskId
    this.params.orderId = query?.orderId
    this.taskCode = query?.taskCode
    this.prevTasks()
  }
}
</script>

<style lang="scss" scoped></style>
