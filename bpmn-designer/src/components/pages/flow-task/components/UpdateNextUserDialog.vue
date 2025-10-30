<template>
  <el-dialog :visible.sync="editDialogVisible" title="更改执行人" width="30vw" append-to-body>
    <form v-form style="padding: 10px 30px">
      <div class="form-item">
        <span>执行人:</span>
        <BpmnUserSelector
          class="user-input"
          :appendToBody="true"
          :single="false"
          v-model="user.name"
          :config="{ id: 'user.id', account: 'user.account' }"
          @onConfirm="onConfirmSelector"
        />
      </div>
    </form>
    <template #footer>
      <el-button style="margin-left: auto" @click="close">关闭</el-button>
      <el-button type="primary" @click="confirmUser">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { Task } from '@/api';
export default {
  name: 'UpdateNextUserDialog',
  data() {
    return {
      editDialogVisible: false,
      currentTask: null,
      user: {
        name: '',
        id: '',
        account: '',
      },
      agentUserList: []
    };
  },
  directives: {
    // 表单指令，会在表单的vue实例上添加一个map，用以存放数学运算的表达式
    form: {
      bind(el, binding, vnode) {
        const inst = vnode.context;
        // eslint-disable-next-line no-prototype-builtins
        if (inst && !inst.hasOwnProperty('watchMap')) {
          inst.watchMap = new Map();
        }
      },
    },
  },
  methods: {
    init() {
      this.agentUserList = [];
      this.user = {
        name: '',
        id: '',
        account: '',
      }
      this.$forceUpdate()
    },
    show(currentTask) {
      this.editDialogVisible = true;
      this.currentTask = currentTask;
      this.init();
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
    async confirmUser() {
      if (!this.currentTask) return;
      if (!this.agentUserList.length) return this.$message.warning('请选择指定人！')
      const loading = this.$loading();
      const { status, message } = await this.$request()
        .post(Task.changeAssignee, {
          agentUserList: this.agentUserList,
          taskId: this.currentTask.taskId,
        })
        .finally(() => loading.close());
      if (!status) return this.__Error(message);
      this.__Success( '更改成功！');
      this.$emit('update');
      this.editDialogVisible = false;
    },
    close() {
      this.init();
      this.editDialogVisible = false
    }
  },
};
</script>

<style scoped></style>
