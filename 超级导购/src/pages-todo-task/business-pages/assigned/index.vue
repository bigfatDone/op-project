<template>
  <view class="pages-toto-task__assigned">
    <view v-for="(group, index) in nextTaskList" :key="index">
      <sl-card :showHead="false">
        <view slot="content">
          <view v-if="!group.end">
            <sl-cell title="下一步任务" :content="group.name"></sl-cell>
            <sl-cell title="责任人" :border="group.strategy !== 'strategy_single'">
              <view>
                <text color="#333" class="op-m-r-20">{{ getNames(group, 'principals') }}</text>
                <view class="select-btn" @click="chooseMember('principals', index, group.participantFlag)" v-if="isExistPrincipals">
                  选择
                </view>
              </view>
            </sl-cell>
            <!-- 单人执行策略不显示参与人 -->
            <sl-cell v-if="group.strategy !== 'strategy_single'" title="参与人" :border="false">
              <view>
                <text color="#333" class="op-m-r-20">{{ getNames(group, 'participants') }}</text>
                <view class="select-btn" @click="chooseMember('participants', index, group.participantFlag)" v-if="isExistParticipants">
                  选择
                </view>
              </view>
            </sl-cell>
          </view>
          <u-alert v-else type="info" description="没有下一步任务了～" center></u-alert>
        </view>
      </sl-card>
    </view>

    <view class="pages-toto-task__foot op-p-lg" v-if="!group.end">
      <u-button type="primary" text="提交任务" size="small" @click="handleSubmit"></u-button>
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
      // $on的回调方法名
      taskAssignedFn: '',
      // 任务列表
      nextTaskList: [],
      // 人员类型
      personType: '',
      // 当前任务下表
      personIndex: '',
      // 是否存在责任人
      isExistPrincipals: false,
      // 是否存在参与人
      isExistParticipants: false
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
    // 获取任务详情
    async getWorkflowTaskNextTask() {
      if (!this.taskId) {
        this.$Toast('任务ID不存在')
        return
      }

      try {
        const { status, data, message } = await this.$http(
          'todoTask/workflowTaskNextTask',
          { taskId: this.taskId },
          { loading: '获取下一步任务' }
        )
        if (!status) {
          this.$Toast(message || '获取下一步任务失败')
          return
        }

        this.nextTaskList = (data || []).map((item) => {
          // 如未分配责任人则获取责任人分配列表
          if (!item.principals || !item.principals.length) {
            this.isExistPrincipals = true
          }

          // 参与人规则同责任人
          if (!item.participants || !item.participants.length) {
            this.isExistParticipants = true
          }
          return item
        })
      } catch (error) {
        console.error('获取下一步任务', error)
      }
    },
    // 跳转到选择人员页面
    chooseMember(type, index) {
      this.personType = type
      this.personIndex = index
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
      this.nextTaskList[this.personIndex][this.personType] = (employee || []).reduce((prev, next) => {
        prev.push({
          assigneeId: next.id,
          assigneeName: next.name
        })
        return prev
      }, [])
    },
    // 提交任务
    handleSubmit() {
      let goNext = true
      const nextTask = this.nextTaskList.map(function (x) {
        if (x.principals.length === 0) {
          goNext = false
        }
        return {
          id: x.id,
          principals: x.principals.map((item) => item.assigneeId),
          participants: x.participants.map((item) => item.assigneeId)
        }
      })
      if (!goNext) {
        this.$Toast('任务未选择责任人')
        return false
      }
      uni.$emit(this.taskAssignedFn, nextTask)
      this.$back()
    }
  },
  onLoad(query) {
    this.taskId = query?.taskId
    this.taskAssignedFn = query?.taskAssignedFn
    this.getWorkflowTaskNextTask()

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
