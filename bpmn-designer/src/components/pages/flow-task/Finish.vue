<template>
  <list-component ref="listComponent" :search-fields="searchFields" :load="loadData">
    <template v-slot:tools> </template>
    <template>
      <op-column type="index" width="50" align="center" label="序号" fixed="left" />
      <op-column prop="name" label="名称" fixed="left" :min-width="400">
        <template v-slot="{ row }">
          <el-link type="primary" @click="toDetail(row)" title="编辑流程">{{ row.processInstanceName }}</el-link>
        </template>
      </op-column>
      <op-column prop="processInstanceId" label="实例编号" width="160">
        <template v-slot="{ row }">
          <span style="color: #333333;font-weight: bold;">{{ row.processInstanceId }}</span>
        </template>
      </op-column>
      <op-column prop="processInstanceId" label="任务编号" width="160" sortable>
        <template v-slot="{ row }">
          <span style="color: #333333;font-weight: bold;">{{ row.taskId }}</span>
        </template>
      </op-column>
      <op-column prop="name" label="当前任务" width="160">
        <template v-slot="{ row }">{{ row.name }} </template>
      </op-column>
      <op-column prop="startPersonName" label="发起人" width="120" :sortable="true" />
      <op-column prop="tenantId" label="应用编码" width="100" />
      <op-column prop="lastUpdateDt" label="处理时间" width="180" :sortable="true">
        <template v-slot="{ row }">
          开始：{{ row.flowStartTime | dateFormat }} <br/>
          <template v-if="row.flowEndTime">
            结束：{{ row.flowEndTime | dateFormat}}
          </template>
        </template>
      </op-column>
      <op-column width="120" label="操作">
        <template v-slot="{ row }">
          <el-button color="red" size="mini" type="text" @click="toDetail(row)">查看详情</el-button>
        </template>
      </op-column>
    </template>
  </list-component>
</template>

<script>
import { ProcessInstance, Task } from '@/api';
import { OpColumn } from '@/components/TableWrap';
import ListComponent from '../components/ListComponent';
import { searchFields } from './constant';
import { handleBusinessPage } from '@/helper/path'

export default {
  name: 'FinishTaskPage',
  components: {
    OpColumn,
    ListComponent,
  },
  data() {
    return {
      searchFields,
      dialogVisible: false,
    };
  },
  methods: {
    // 加载流程列表
    async loadData(option) {
      option = Object.assign(option, {
        orderDescs: [
          {
            col: 'START_TIME_',
            desc: true,
          },
        ],
      });
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .post(Task.done, option)
        .finally(() => loading.close());
      if (status) {
        return data;
      }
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
    toDetail(row) {
      const { taskId, processInstanceId } = row;
      if(row.businessPage) {
        const path = handleBusinessPage(row.businessPage, 'view');
        const url = location.protocol + '//' + path;
        window.open(url)
      } else {
        this.$router.push({
          name: 'inst',
          query: {
            instId: processInstanceId,
            id: processInstanceId,
          },
        });
      }
    },
  },
  created() {},
};
</script>

<style lang="scss">
.flow-instance-detail{
  overflow-y: auto !important;
}
</style>
