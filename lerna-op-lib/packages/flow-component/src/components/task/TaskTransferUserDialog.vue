<template>
  <el-dialog :visible.sync="dialogVisible" title="批量移交单据" width="500px" append-to-body :before-close="close">
    <el-form :model="params" ref="taskForm" style="padding: 10px 30px" :rules="rules">
      <el-form-item label-width="100px" label="接收人" prop="userName" v-if="dialogVisible">
        <op-user-selector
          class="user-input"
          :appendToBody="true"
          :single="true"
          v-model="params.userName"
          :config="{ id: 'user.id', account: 'user.account' }"
          @onConfirm="onConfirmSelector"
        />
      </el-form-item>
      <el-form-item label-width="100px" label="移交原因" prop="reason">
        <el-input
          type="textarea"
          :autosize="{ minRows: 3, maxRows: 5 }"
          placeholder="请输入标题关键字"
          v-model="params.reason"
          maxlength="100"
          show-word-limit
          clearable
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button style="margin-left: auto" @click="close">关闭</el-button>
      <el-button type="primary" @click="confirmUser">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import Task from '../../api/task'

export default {
  name: 'task-transfer-user-dialog',
  data() {
    return {
      dialogVisible: false,
      params: {
        userName: '',
        reason: '',
      },
      user: {},
      transferInfo: {},
      rules: {
        userName: [{ required: true, message: '请选择接收人' }],
        reason: [{ required: true, message: '请填写移交原因', trigger: 'blur' }],
      },
    }
  },
  methods: {
    reset() {
      this.user = {}
      this.params = {
        userName: '',
        reason: '',
      }
    },
    show(data) {
      this.dialogVisible = true
      this.transferInfo = data
    },
    confirmUser() {
      this.$refs['taskForm'].validate(async valid => {
        if (valid) {
          if (this.transferInfo.user.id == this.user.id) {
            this.$message.error('操作失败，移交人和接收人不能是同一人！')
            return
          }
          const params = {
            toBeTransitionUserName: this.transferInfo.user.name,
            toBeTransitionUserId: this.transferInfo.user.id,
            receiverId: this.user.id,
            receiverName: this.user.name,
            reason: this.params.reason,
            taskIdList: this.transferInfo.selects.map(item => item.id),
          }
          const loading = this.$loading()
          const { status, message, data } = await Task.taskTransfer(params).finally(() => loading.close())
          if (!status) return this.$message.error(message)
          if (status) this.reset()
          const total = params.taskIdList.length
          if (data && data.failureCount > 0 && data.successfulCount > 0) {
            let msg = '部分任务移交成功<br>'
            for (let i = 0; i < data.failureReasons.length; i++) {
              msg += data.failureReasons[i] + '<br>'
            }
            this.$message({
              message: msg,
              dangerouslyUseHTMLString: true,
              type: 'warning',
              duration: 5000,
            })
          } else if (total == data.successfulCount) {
            this.$message.success('批量移交成功！')
          } else {
            let msg = '任务移交失败<br>'
            for (let i = 0; i < data.failureReasons.length; i++) {
              msg += data.failureReasons[i] + '<br>'
            }
            this.$message({
              message: msg,
              dangerouslyUseHTMLString: true,
              type: 'error',
              duration: 5000,
            })
          }
          this.$emit('handleSuccess')
          this.dialogVisible = false
        }
      })
    },
    close() {
      this.reset()
      this.dialogVisible = false
    },
    onConfirmSelector(user) {
      if (!user || !Array.isArray(user)) return
      this.user = user[0]
      this.params.userName = this.user.name
      this.$refs['taskForm'].validateField('userName')
    },
  },
}
</script>

<style scoped>
::v-deep .el-dialog {
  min-width: 350px;
}
</style>
