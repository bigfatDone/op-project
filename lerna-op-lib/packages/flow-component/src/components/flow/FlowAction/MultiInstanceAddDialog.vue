<template>
  <el-dialog
    title="加签"
    :visible.sync="dialogVisible"
    width="30%"
    append-to-body
  >
    <el-form :model="form" v-form>
      <el-form-item label-width="120px" label="接收人:">
        <op-user-selector
          :appendToBody="true"
          v-model="form.name"
          :config="{
            id: 'form.userId',
            account: 'form.orgNo',
            name: 'form.name',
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
import { MULTI_INSTANCE_ADD } from './constants'

export default {
  name: 'MultiInstanceAddDialog',
  components: { CommonInput },
  data() {
    return {
      dialogVisible: false,
      form: {
        userId: null,
        orgNo: null,
        name: null,
        comment: '',
      },
      comment: '',
      option: {},
      commonWords: ['请后面的同事审批', '我不同意', '确认通过'],
    }
  },
  methods: {
    showDialog(option) {
      this.dialogVisible = true
      this.option = option
    },
    // 提交加签
    onConfirm() {
      if (!this.form.userId) return this.$message.warning('必须选择接收人！')
      if (!this.form.orgNo) return this.$message.warning('必须选择接收人！')
      const option = Object.assign(this.option || {}, this.form)
      if (!option.comment) {
        return this.$message.warning('请先填处理意见！')
      }
      this.doAction(option)
    },
    close() {
      this.dialogVisible = false
      this.form = {
        userId: null,
        orgNo: null,
        name: null,
        comment: '',
      }
    },
    // 操作加签
    async doAction(option) {
      const userIds = this.form?.userId?.split(',')
      const names = this.form?.name?.split(',')
      const orgNos = this.form?.orgNo?.split(',')
      let params = {
        activityId: option.activityId,
        processInstanceId: option.processInstanceId,
        taskId: option.taskId,
        comment: option.comment,
        assigneeList: [],
      }
      userIds.map((id, index) => {
        params.assigneeList.push({
          userId: id,
          name: names[index],
          orgNo: orgNos[index],
        })
      })
      const loading = this.$loading()
      const { status, message, code } = await taskApi
        .multiInstanceAdd(params)
        .finally(() => {
          loading.close()
        })
      if (status) {
        this.$message.success('流程加签成功！')
        this.dialogVisible = false
      }
      this.$emit('onConfirm', {
        status,
        message,
        code,
        type: MULTI_INSTANCE_ADD,
      })
    },
  },
}
</script>

<style scoped></style>
