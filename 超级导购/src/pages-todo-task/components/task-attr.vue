<template>
  <sl-collapse title="任务属性" toggler>
    <template #content>
      <sl-cell title="执行标准" titleWidth="300rpx">
        <view class="op-text-right">{{ taskProperty.implementInfo || '该任务尚未维护执行标准，请联系管理员维护！' }}</view>
      </sl-cell>
      <sl-cell title="该任务计划执行时长" titleWidth="300rpx" :content="taskProperty.useTime + '小时'"></sl-cell>
      <sl-cell
        title="计划开始时间"
        titleWidth="300rpx"
        :content="taskProperty.planStartDt ? $u.timeFormat(taskProperty.planStartDt, 'yyyy-mm-dd hh:MM') : ''"
      ></sl-cell>
      <sl-cell
        title="计划完成时间"
        titleWidth="300rpx"
        :content="taskProperty.planCompleteDt ? $u.timeFormat(taskProperty.planCompleteDt, 'yyyy-mm-dd hh:MM') : ''"
      ></sl-cell>
      <sl-cell
        title="任务到达时间"
        titleWidth="300rpx"
        :content="taskProperty.createDt ? $u.timeFormat(taskProperty.createDt, 'yyyy-mm-dd hh:MM') : ''"
      ></sl-cell>
      <sl-cell
        title="实际完成时间"
        titleWidth="300rpx"
        :content="taskProperty.actCompleteDt ? $u.timeFormat(taskProperty.actCompleteDt, 'yyyy-mm-dd hh:MM') : ''"
        :border="false"
      ></sl-cell>
      <u-collapse>
        <u-collapse-item title="历史记录">
          <view v-if="taskHistoryList.length == 0" class="op-text-center">暂无历史记录</view>
          <view v-if="returnTask" style="padding: 0 12rpx">
            <u-form-item label="是否被退回：退回" label-width="300rpx">
              <view slot="right">处理人：{{ returnTask.handler || '无' }}</view>
            </u-form-item>
            <u-form-item label="退回备注：" label-width="300rpx">
              <view slot="right">
                {{ returnTask.dealRemark || '无' }}
              </view>
            </u-form-item>
          </view>
        </u-collapse-item>
      </u-collapse>
    </template>
  </sl-collapse>
</template>

<script>
export default {
  components: {},
  props: {
    taskId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 任务属性
      taskProperty: {
        implementInfo: '',
        actCompleteDt: 0,
        createDt: 0,
        planCompleteDt: 0,
        planStartDt: 0,
        useTime: 0
      },
      taskHistoryList: [], // 任务历史
      returnTask: null
    }
  },
  async mounted() {
    await this.getTaskDetail()
    await this.findTaskHisTask()
  },
  methods: {
    // 获取任务详情
    async getTaskDetail() {
      try {
        if (!this.taskId) {
          return
        }
        const { status, data, message } = await this.$http('todoTask/instanceTaskDetail', {
          taskId: this.taskId
        })
        if (!status) {
          this.$Toast(message || '数据获取失败')
          return
        }
        this.taskProperty = {
          implementInfo: data.implementInfo,
          actCompleteDt: data.actCompleteDt,
          createDt: data.createDt,
          planCompleteDt: data.planCompleteDt,
          planStartDt: data.planStartDt,
          useTime: data.useTime,
          taskInfo: data
        }
        console.log('this.taskProperty', this.taskProperty)
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    },
    // 获取回退的任务信息
    async findTaskHisTask() {
      try {
        const fromId = this.taskProperty.taskInfo.fromId
        if (!fromId) {
          return
        }
        const { status, data, message } = await this.$http('todoTask/findTaskHisTask', {
          instanceTaskId: fromId
        })
        if (!status) {
          this.$Toast(message || '合同信息加载失败')
          return
        }
        this.taskHistoryList = data
        this.returnTask = (data || []).reduce((prev, next) => {
          if (next.isFallBack === 1) {
            prev = true
          }
          return prev
        }, false)
        console.log('this.taskHistoryList', this.taskHistoryList)
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    }
  }
}
</script>

<style lang="scss" scoped></style>
