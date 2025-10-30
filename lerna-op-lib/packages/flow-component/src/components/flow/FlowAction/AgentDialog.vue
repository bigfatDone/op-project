<template>
  <el-dialog title="转办" :visible.sync="dialogVisible" width="50%" append-to-body>
    <el-form :model="form" v-form>
      <el-form-item label-width="120px" label="接收人:">
        <op-user-selector
          :appendToBody="true"
          v-model="form.name"
          single
          :config="{
            id: 'form.agentUserId',
            account: 'form.account',
            name: 'form.userName',
          }"
        />
      </el-form-item>
      <CommonInput v-model="form.comment" />
    </el-form>
    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" @click="onConfirm">提交</el-button>
    </template>
  </el-dialog>
</template>

<script>
import taskApi from '@/api/task'
import CommonInput from './CommonInput'
import { AGENT } from './constants'

export default {
  name: 'AgentDialog',
  components: { CommonInput },
  data() {
    return {
      dialogVisible: false,
      form: {
        agentUserId: null,
        account: null,
        userName: null,
        comment: '',
      },
      comment: '',
      option: {},
      commonWords: ['请后面的同事审批', '我不同意', '确认通过'],
    }
  },
  methods: {
    showDialog(option) {
      this.option = option
      this.form.comment = option.comment || ''
      this.dialogVisible = true
    },
    // 提交转办
    onConfirm() {
      if (!this.form.agentUserId) return this.$message.warning('必须选择接受人！')
      if (!this.form.account) return this.$message.warning('必须选择接受人！')
      const option = Object.assign(this.option || {}, this.form)
      if (!option.comment) {
        return this.$message.warning('请先填处理意见！')
      }
      this.doAgentAction(option)
    },
    close() {
      this.dialogVisible = false
      this.form = {
        agentUserId: null,
        account: null,
        userName: null,
        name: null,
        comment: '',
      }
    },
    // 操作转办
    async doAgentAction(option) {
      option.nextUsers && delete option.nextUsers
      const loading = this.$loading()
      const { status, message, code } = await taskApi.agentAction(option).finally(() => {
        loading.close()
      })
      if (status) {
        this.dialogVisible = false
      }
      this.$emit('on-agent', {
        status,
        message,
        code,
        type: AGENT,
      })
    },
  },
}
</script>

<style scoped></style>
