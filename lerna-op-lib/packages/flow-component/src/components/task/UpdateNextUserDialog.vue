<template>
  <el-dialog :visible.sync="editDialogVisible" title="更改执行人" width="30vw" append-to-body>
    <el-form v-form style="padding: 10px 30px">
      <el-form-item label-width="60px" label="执行人">
        <op-user-selector
          class="user-input"
          :appendToBody="true"
          :single="false"
          v-model="user.name"
          :config="{ id: 'user.id', account: 'user.account' }"
          @onConfirm="onConfirmSelector"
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
  name: 'UpdateNextUserDialog',
  data() {
    return {
      editDialogVisible: false,
      currentTask: null,
      agentUserList: [],
      user: {
        name: '',
        id: '',
        account: '',
      },
    }
  },
  directives: {
    // 表单指令，会在表单的vue实例上添加一个map，用以存放数学运算的表达式
    form: {
      bind: function (el, binding, vnode) {
        const inst = vnode.context
        // eslint-disable-next-line no-prototype-builtins
        if (inst && !inst.hasOwnProperty('watchMap')) {
          inst['watchMap'] = new Map()
        }
      },
    },
  },
  methods: {
    init() {
      this.user = {
        name: '',
        id: '',
        account: '',
      }
      this.agentUserList = []
    },
    show(currentTask) {
      this.editDialogVisible = true
      this.currentTask = currentTask
      this.agentUserList = []
    },
    async confirmUser() {
      if (!this.currentTask) return
      if (!this.agentUserList.length) return this.$message.warning('请选择指定人！')
      const loading = this.$loading()
      const { status, message } = await Task.changeAssignee({
        agentUserList: this.agentUserList,
        taskId: this.currentTask.taskId,
      }).finally(() => loading.close())
      if (!status) return this.$message.error(message)
      if (status) this.init()
      this.$message.success('更改成功！')
      this.$emit('update')
      this.editDialogVisible = false
    },
    close() {
      this.init()
      this.editDialogVisible = false
    },
    onConfirmSelector(agentUserList) {
      if (!agentUserList || !Array.isArray(agentUserList)) return
      this.agentUserList = agentUserList.map(user => {
        return {
          userId: user.id,
          name: user.name,
        }
      })
    },
  },
}
</script>

<style scoped>
::v-deep .el-dialog {
  min-width: 350px;
}
</style>
