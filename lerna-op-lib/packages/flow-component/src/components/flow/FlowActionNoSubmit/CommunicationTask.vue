<template>
  <el-dialog :title="title" :visible.sync="dialogVisible" append-to-body>
    <el-form :model="user" v-form>
      <el-form-item label-width="120px" label="接收人:" prop="user">
        <template v-if="actionType == COMMUNICATION_TASK_REPLY">
          <el-tag
            v-for="(user, idx) in communicateUsers"
            :key="idx"
            type="info"
            >{{ user.name }}</el-tag
          >
        </template>
        <op-user-selector
          v-else
          :appendToBody="true"
          v-model="user.name"
          :config="{
            id: 'user.id',
            account: 'user.account',
            name: 'user.name',
          }"
        />
      </el-form-item>
      <common-input v-model="comment" label-name="处理意见:" />
    </el-form>
    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" @click="onConfirm">提交</el-button>
    </template>
  </el-dialog>
</template>

<script>
import CommonInput from './CommonInput'
import taskApi from '@/api/task'
import { COMMUNICATION_TASK, COMMUNICATION_TASK_REPLY } from './constants'

const commentType = {
  [COMMUNICATION_TASK]: 'COMMUNICATION_START',
  [COMMUNICATION_TASK_REPLY]: 'COMMUNICATION_REPLY',
}
export default {
  name: 'CommunicationTask',
  components: { CommonInput },
  data() {
    return {
      dialogVisible: false,
      user: {
        id: null,
        name: null,
        account: null,
      },
      title: null,
      comment: '',
      params: null,
      commonWords: ['请后面的同事审批', '我不同意', '确认通过'],
      actionType: null,
      COMMUNICATION_TASK_REPLY,
      communicateUsers: [],
    }
  },
  methods: {
    showDialog(params, actionType) {
      this.params = params
      this.user = {
        name: null,
        id: null,
        account: null,
      }
      this.comment = params.comment || ''
      this.title = actionType == COMMUNICATION_TASK ? '沟通' : '回复沟通'
      this.actionType = actionType
      if (params.communicateUsers && actionType == COMMUNICATION_TASK_REPLY) {
        this.communicateUsers = params.communicateUsers
        delete params.communicateUsers
        this.communicateUsers.map(user => {
          for (let userKey in user) {
            if (!this.user[userKey]) {
              this.user[userKey] = []
            }
            this.user[userKey].push(user[userKey])
          }
        })

        for (const paramsKey in this.user) {
          if (this.user[paramsKey] && Array.isArray(this.user[paramsKey])) {
            this.user[paramsKey] = this.user[paramsKey].join(',')
          }
        }
      }
      this.$forceUpdate()
      this.dialogVisible = true
    },
    async onConfirm() {
      if (this.actionType == COMMUNICATION_TASK) {
        if (!this.user.id) return this.$message.error('请先选择沟通接受人员！')
        const ids = this.user?.id?.split(',')
        const names = this.user?.name?.split(',')
        this.communicateUsers = []
        ids.map((id, index) => {
          this.communicateUsers.push({
            userId: id,
            name: names[index],
          })
        })
      }

      if (!this.comment) return this.$message.error('请输入处理意见！')
      if (!this.params || !this.communicateUsers.length)
        return this.$message.error('数据异常！')
      let resp,
        loading = this.$loading(),
        users =
          this.actionType === COMMUNICATION_TASK
            ? { toCommunicateUsers: this.communicateUsers }
            : { communicateUsers: this.communicateUsers },
        option = {
          ...users,
          communicateUsers: this.communicateUsers,
          commentType: commentType[COMMUNICATION_TASK_REPLY],
          ...this.params,
          comment: this.comment,
        }
      if (!option.communicateUsers.length)
        return this.$message.error('请先选择沟通接受人员！')
      switch (this.actionType) {
        case COMMUNICATION_TASK:
          resp = await taskApi.createCommunicationTask(option).finally(() => {
            loading.close()
          })
          break
        case COMMUNICATION_TASK_REPLY:
          resp = await taskApi.replyCommunicationTask(option).finally(() => {
            loading.close()
          })
          break
        default:
          break
      }

      this.$emit('onConfirm', { ...resp, type: this.actionType })
      if (resp.status) {
        this.$message.success('操作成功！')
        this.dialogVisible = false
      }
    },
    close() {
      this.dialogVisible = false
      this.user = {
        id: null,
        name: null,
        account: null,
      }
      this.comment = ''
      this.$forceUpdate()
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__footer {
  text-align: right;
}

.convenient-action {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  flex-wrap: wrap;
  height: 40px;
  .max {
    margin-left: auto;
  }
}
.el-tag {
  cursor: pointer;
  margin-right: 10px;
}
input {
  cursor: pointer;
}
</style>
