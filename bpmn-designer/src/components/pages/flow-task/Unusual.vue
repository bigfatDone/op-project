<template>
  <list-component ref="listComponent" :search-fields="searchFields" :load="loadData">
    <template #tools></template>
    <template>
      <op-column type="index" width="50" align="center" label="序号" />
      <op-column prop="processInstanceName" label="实例名称" :min-width="300">
        <template v-slot="{ row }"><span style="word-break: break-all;display: block;">{{ row.processInstanceName }}</span></template>
      </op-column>
      <op-column prop="errorMsg" label="错误信息" width="280">
        <template v-slot="{ row }">
          <div class="text-left cursor-pointer">
            <span>{{ row.type | errorType }}:</span>
            <span>
              {{ row.errorMsg }}
            </span>
          </div>
        </template>
      </op-column>
      <op-column prop="processInstanceId" label="实例编号" width="160" sortable>
        <template v-slot="{ row }">
          <div style="color: #333333;font-weight: bold;">{{ row.processInstanceId }}</div>
        </template>
      </op-column>
      <op-column prop="processInstanceId" label="任务编号" width="160" sortable>
        <template v-slot="{ row }">
          <span style="color: #333333;font-weight: bold;">{{ row.taskId }}</span>
        </template>
      </op-column>
      <op-column prop="name" label="当前任务" width="120">
        <template v-slot="{ row }">{{ row.name }} </template>
      </op-column>
      <op-column prop="startPersonName" label="发起人" width="100" :sortable="true" />

      <op-column prop="tenantId" label="应用编码" width="90" />
      <op-column label="创建时间" width="140" :sortable="true">
        <template v-slot="{ row }">
          {{ row.taskCreateTime | dateFormat }}
        </template>
      </op-column>
      <op-column label="操作" width="120" :sortable="true" fixed="right">
        <template v-slot="{ row }">
          <el-button type="text" @click="handleAction(row, 'update')">修改执行人</el-button>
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

export default {
  name: 'Unusual',
  components: {
    OpColumn,
    ListComponent,
    UpdateNextUserDialog,
  },
  filters: {
    errorType(type) {
      const errors = {
        ACTIVITY_USER_NO_CONFIG_ERROR: '节点未设置审批人',
        CALL_UC_RPC_ERROR: '调用UC接口异常',
        ILLEGAL_ACTION_ERROR: '非法节点动作',
        UNKNOWN_ERROR: '未知异常',
      };
      return errors[type];
    },
  },
  data() {
    return {
      dialogVisible: false,
      searchFields,
    };
  },
  methods: {
    // 加载流程列表
    async loadData(option) {
      // eslint-disable-next-line no-prototype-builtins
      if (option.hasOwnProperty('total')) delete option.total;
      option.name = option.keyword;
      const loading = this.$loading();
      const { status, data } = await this.$request()
        .post(Task.error, option)
        .finally(() => loading.close());
      if (status) {
        return data;
      }
      return false;
    },
    async executeAction(action, queryId, text, method = 'post') {
      if (!ProcessInstance[action]) return;
      const loading = this.$loading({ text: `正在${text}...` });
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
      switch (action) {
        case 'detail': // 编辑
          this.$router.push({ path: `/flowTask/detail/${taskId}` });
          break;
        case 'update': // 编辑
          this.$refs.updateNextUserDialog.show(row);
          break;
        default:
          console.log('...');
          break;
      }
    },
  },
  created() {},
};
</script>

<style lang="scss" scoped>
//@import '../style';
::v-deep .el-main {
  overflow: hidden;
}
</style>
