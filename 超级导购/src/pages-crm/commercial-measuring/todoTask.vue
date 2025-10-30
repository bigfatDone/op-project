<template>
  <view class="pages-toto-task__assigned">
    <view v-for="(item, index) in nextTaskList" :key="index">
      <view v-for="(witem, windex) in item.workflowTaskList" :key="windex">
        <sl-card :showHead="false">
          <view slot="content">
            <sl-cell title="服务单" :content="item.brandName + item.categoryName"></sl-cell>
            <sl-cell title="下一步任务" :content="witem.name"></sl-cell>
            <sl-cell required arrowRight title="责任人" :border="witem.strategy !== 'strategy_single'">
              <view @click="chooseMember('principals', index, windex)">
                <text class="op-m-r-10 op-color-333" v-if="witem.principals.length">{{ getNames(witem, 'principals') }}</text>
                <text class="op-color-999" v-else>请选择</text>
              </view>
            </sl-cell>
            <!-- 单人执行策略不显示参与人 -->
            <sl-cell arrowRight v-if="witem.strategy !== 'strategy_single'" title="参与人" :border="false">
              <view @click="chooseMember('participants', index, windex)">
                <text class="op-m-r-10 op-color-333" v-if="witem.participants.length">{{ getNames(witem, 'participants') }}</text>
                <text class="op-color-999" v-else>请选择</text>
              </view>
            </sl-cell>
          </view>
        </sl-card>
      </view>
    </view>
    <!-- <view class="pages-toto-task__foot op-p-lg">
      <u-button type="primary" text="提交任务" size="small" @click="handleSubmit"></u-button>
    </view> -->
    <fixedFooter type="task" @handle="handleSubmit" v-if="canSubmit"></fixedFooter>
  </view>
</template>

<script>
import fixedFooter from './components/fixed-footer'
export default {
  components: { fixedFooter },
  data() {
    return {
      // 任务ID
      taskIds: '',
      measuringId: '', // 量尺id
      // 服务单ID
      orderId: '',
      // 任务列表
      nextTaskList: [],
      // 人员类型
      personType: '',
      // 当前服务单下标
      personIndex: '',
      // 对应服务单内的任务的下标
      persionWorkflowIndex: '',
      // 是否存在责任人
      isExistPrincipals: false,
      // 是否存在参与人
      isExistParticipants: false,
      canSubmit: true
    }
  },
  computed: {
    // 任务是否存在下一步
    isNextTask() {
      return this.nextTaskList.some((item) => {
        return !item.end
      })
    }
  },
  mounted() {},
  methods: {
    // 根据当前所选人员 回写名称
    getNames(group, key) {
      let text = ''
      if (group[key].length > 0) {
        const name = []
        group[key].map((item) => {
          name.push(item.assigneeName)
        })
        text = name.join(', ')
      } else {
        text = '暂无'
      }
      return text
    },
    // 跳转到选择人员页面
    chooseMember(type, index, windex) {
      this.personType = type
      this.personIndex = index
      this.persionWorkflowIndex = windex
      const params = {
        positionType: '',
        callBack: 'CHOOSE_MEMBER_CALLBACK',
        title: '选择人员',
        multiple: 'yes'
      }
      this.$jumpTo({ name: 'choose-member', params })
    },
    // 选择人员确认
    onEmployees(employee = []) {
      this.nextTaskList[this.personIndex]['workflowTaskList'][this.persionWorkflowIndex][this.personType] = (employee || []).reduce(
        (prev, next) => {
          prev.push({
            assigneeId: next.id,
            assigneeName: next.name
          })
          return prev
        },
        []
      )
    },
    // 提交任务
    async handleSubmit() {
      uni.showLoading({ mask: true })
      this.canSubmit = false
      let goNext = true
      const dealTaskList = this.nextTaskList.map((item) => {
        const nextTask = []
        item.workflowTaskList.forEach((witem) => {
          if (witem.principals.length === 0) {
            goNext = false
          }
          nextTask.push({
            id: witem.id,
            participants: witem.participants.map((p) => {
              return p.assigneeId
            }),
            principals: witem.principals.map((p) => {
              return p.assigneeId
            })
          })
        })
        return {
          actCompleteDt: '',
          businessData: { measureChannel: 'ecommerce' },
          businessId: item.orderId,
          id: item.instanceTaskId,
          nextTask,
          createdDt: new Date().getTime(),
          planCompleteDt: new Date().getTime(),
          planStartDt: new Date().getTime()
        }
      })
      if (!goNext) {
        this.$Toast('任务未选择责任人')
        return false
      }
      const params = {
        currentInstanceTaskId: this.nextTaskList[0]['instanceTaskId'],
        useInventory: false,
        dealTaskList
      }
      const { status, message } = await this.$http('todoTask/instanceTaskMultiDeal', params, { loading: false })
      if (!status) {
        uni.hideLoading()
        this.canSubmit = true
        this.$Toast(message || '任务提交失败')
        return
      }
      this.$Toast('任务提交成功')
      setTimeout(() => {
        uni.navigateBack()
        uni.hideLoading()
        uni.$emit('task-callback', { id: this.measuringId })
      }, 1000)
    },
    async getWorkflowBatchTaskNextTask() {
      if (!this.taskIds) {
        this.$Toast('任务ID不存在')
        return
      }
      const { status, data, message } = await this.$http(
        'todoTask/workflowBatchTaskNextTask',
        { taskIds: this.taskIds },
        { loading: '获取任务详情' }
      )
      if (!status) {
        this.$Toast(message || '获取任务失败')
        return
      }
      this.nextTaskList = data || []
    }
  },
  onLoad(query) {
    this.taskIds = query?.taskIds
    this.measuringId = query?.measuringId || ''
    // this.getWorkflowTaskNextTask()
    this.getWorkflowBatchTaskNextTask()

    // 选择人员回调
    uni.$on('CHOOSE_MEMBER_CALLBACK', this.onEmployees)
    uni.$on('onEmployees', this.onEmployees)
  }
}
</script>

<style lang="scss" scoped>
.pages-toto-task {
  &__assigned {
    .select-btn {
      color: #fff;
      background-color: #4378ff;
      border-color: #4378ff;
      border-width: 1px;
      border-style: solid;
      display: inline-block;
      min-width: 100rpx;
      border-radius: 6rpx;
      font-size: 10px;
      line-height: 1;
      padding: 5rpx 10rpx;
      text-align: center;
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
