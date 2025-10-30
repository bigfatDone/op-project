<template>
  <el-dialog title="流程传阅" :visible.sync="dialogVisible" append-to-body>
    <el-form :model="user" v-form>
      <el-form-item label-width="120px" label="传阅人员:" prop="user">
        <op-user-selector
          :appendToBody="true"
          v-model="user.name"
          :config="{
            id: 'user.id',
            account: 'user.account',
            name: 'user.name',
          }"
        />
      </el-form-item>
      <common-input v-model="user.comment" label-name="传阅说明:" />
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
import { TO_READ } from './constants'
export default {
  name: 'ToReadDialog',
  components: { CommonInput },
  data() {
    return {
      dialogVisible: false,
      user: {
        id: null,
        name: null,
        account: null,
        comment: '',
      },
      params: null,
      commonWords: ['请后面的同事审批', '我不同意', '确认通过'],
    }
  },
  methods: {
    show(params) {
      this.params = params
      this.dialogVisible = true
      this.user = {
        name: null,
        id: null,
        account: null,
        comment: '',
      }
    },
    async onConfirm() {
      if (!this.user.id) return this.$message.warning('请先选择传阅人员！')
      const ids = this.user.id.split(',')
      const names = this.user.name.split(',')
      const toReadUsers = []
      ids.map((id, index) => {
        toReadUsers.push({
          userId: id,
          name: names[index],
        })
      })
      if (!this.params) return this.$message.error('数据异常！')
      const option = {
        toReadUsers,
        commentType: 'TOREAD',
        ...this.params,
        comment: this.user.comment,
      }
      if (!option.comment) {
        return this.$message.warning('请先填传阅说明！')
      }
      let loading = this.$loading()
      const resp = await taskApi.toReadTask(option).finally(() => {
        loading.close()
      })

      this.$emit('on-to-read', { ...resp, type: TO_READ })
      if (resp.status) {
        this.dialogVisible = false
      }
    },
    close() {
      this.dialogVisible = false
      this.user = {
        id: null,
        name: null,
        account: null,
        comment: '',
      }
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
