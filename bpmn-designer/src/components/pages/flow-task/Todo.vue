<template>
  <list-component :load="loadData" :searchFields="searchFields" ref="listComponent">
    <template v-slot:tools> </template>
    <template>
      <op-column type="index" width="50" label="序号" fixed="left"/>
      <op-column prop="name" label="实例名称" fixed="left" :min-width="400">
        <template v-slot="{ row }">
          <el-link type="primary" @click="handleAction(row, 'detail')" title="编辑流程">{{
            row.processInstanceName
          }}</el-link>
        </template>
      </op-column>
      <op-column prop="processInstanceId" label="实例编号" width="160" sortable>
        <template v-slot="{ row }">
          <span style="color: #333333;font-weight: bold;">{{ row.processInstanceId }}</span>
        </template>
      </op-column>
      <op-column prop="processInstanceId" label="任务编号" width="160" sortable>
        <template v-slot="{ row }">
          <span style="color: #333333;font-weight: bold;">{{ row.taskId }}</span>
        </template>
      </op-column>
      <op-column prop="name" label="当前任务" width="140">
        <template v-slot="{ row }">{{ row.name }} </template>
      </op-column>
      <op-column prop="name" label="类型" width="80" sortable>
        <template v-slot="{ row }">{{ row.type | taskType }} </template>
      </op-column>
      <op-column prop="startPersonName" label="发起人" width="120" :sortable="true" />
      <op-column prop="tenantId" label="应用编码" width="100" />
      <op-column prop="lastUpdateDt" label="创建时间" hidden width="140" :sortable="true">
        <template v-slot="{ row }">
          {{ row.taskCreateTime | dateFormat }}
        </template>
      </op-column>
      <op-column width="200" label="操作" fixed="right" :sortable="true">
        <template v-slot="{ row }">
          <el-button color="red" size="mini" type="text" @click="handleAction(row, 'detail')"
            >查看详情</el-button
          >
          <el-button color="red" size="mini" type="text" @click="handleAction(row, 'edit')"
            >更改执行人</el-button
          >
          <el-button color="red" size="mini" type="text" @click="handleAction(row, 'deal')"
            >处理</el-button
          >
        </template>
      </op-column>
    </template>
    <update-next-user-dialog ref="updateNextUserDialog" @update="$refs.listComponent.reload()" />
  </list-component>
</template>

<script>
import { ProcessInstance, Task } from '@/api';
import { OpColumn } from '@/components/TableWrap';
import ListComponent from '../components/ListComponent';
import UpdateNextUserDialog from './components/UpdateNextUserDialog';
import { searchFields } from './constant';
import { handleBusinessPage } from '@/helper/path'

export default {
  name: 'Todo',
  components: {
    OpColumn,
    ListComponent,
    UpdateNextUserDialog,
  },
  data() {
    return {
      searchFields,
      tableData: [],
      dialogVisible: false,
      editDialogVisible: false,
      currentTask: null,
      orderDescs: [
        {
          col: 'TASK_CREATE_TIME_',
          desc: true,
        },
      ],
    };
  },
  filters: {
    taskType(val) {
      const types = {
        TO_DO: '待办',
        COMMUNICATION: '沟通',
        COMMUNICATING: '沟通中',
        COUNTERSIGN: '会签',
      }
      return types[val] || val
    },
  },
  methods: {
    // 加载流程列表
    async loadData(option) {
      // eslint-disable-next-line no-prototype-builtins
      if (option.hasOwnProperty('total')) delete option.total;

      option = Object.assign(option, { orderDescs: this.orderDescs })

      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .post(Task.todo, option)
        .finally(() => loading.close());
      if (status) {
        return data;
      }
      return false;
    },
    async executeAction(action, queryId, text, method = 'get') {
      if (!ProcessInstance[action]) return;
      const loading = this.__Loading( `正在${text}...`);
      const { status, message } = await this.$request()[method](
        ProcessInstance[action].replace('{processInstanceId}', queryId),
      );
      loading.close();
      if (status) {
        this.$refs.listComponent.reload();
        this.__Success( `${text}成功`);
        return;
      }
      this.__Error(message);
    },
    // col 操作
    handleAction(row, action) {
      const { taskId } = row;
      this.currentTask = row;
      switch (action) {
        case 'detail':
          if(row.businessPage) {
            const path = handleBusinessPage(row.businessPage, 'task');
            const url = location.protocol + '//' + path;
            window.open(url)
            return
          } else {
            this.$router.push({
              name: 'flowInstanceTask',
              params: { taskId: row.taskId },
              query: {
                instId: row.processInstanceId,
                taskId: row.taskId,
              },
            });
          }
          break;
        case 'edit': // 打开编辑流程信息弹窗
          // this.editDialogVisible = true
          this.$refs.updateNextUserDialog.show(row);
          return;
        case 'deal': // 处理任务
          this.$router.push({
            name: 'inst',
            query: {
              instId: row.processInstanceId,
              id: row.processInstanceId,
            },
          });
          break;
        default:
          console.log('...');
          break;
      }
    },
  },
};
</script>
<style lang="scss" scoped></style>
