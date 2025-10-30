<template>
  <list-component :load="loadData" ref="listComponent" :search-fields="searchFields">
    <template v-slot:tools> </template>
    <template>
      <op-column type="index" width="50" align="center" label="序号" fixed="left"/>
      <op-column prop="processInstanceName" label="流程名称" :min-width="400" fixed="left">
        <template v-slot="{ row }">
          <el-link type="primary" @click="handleAction(row, 'detail')">{{ row.processInstanceName }}</el-link>
        </template>
      </op-column>
       <op-column prop="processInstanceId" label="流程实例ID" width="180">
        <template v-slot="{ row }" >
          <div style="font-weight: bold; color: #333333">{{ row.processInstanceId }}</div>
        </template>
      </op-column>
      <op-column prop="activityId" label="节点ID" width="160" />
      <!--      <op-column prop="processInstanceId" label="流程实例ID" width="180" />-->
        <op-column prop="taskName" label="流程节点名称" width="160" />
      <!--      <op-column prop="category" label="所属分类" width="80" />-->
      <op-column prop="startTime" label="创建时间" :show-overflow-tooltip="true" width="160" :sortable="true">
        <template v-slot="{ row }">
          {{ row.createDt | dateFormat }}
        </template>
      </op-column>
      <op-column width="200" label="操作">
        <template v-slot="{ row }">
          <el-button color="red" size="mini" type="text" @click="handleAction(row, 'detail')"
            >查看详情</el-button
          >
        </template>
      </op-column>
    </template>
  </list-component>
</template>

<script>
import { Task } from '@/api';
import { OpColumn } from '@/components/TableWrap';
import ListComponent from '../components/ListComponent';
import { handleBusinessPage } from '@/helper/path'

export default {
  name: 'to-read-task',
  components: {
    OpColumn,
    ListComponent,
  },
  data() {
    return {
      searchFields: [
        {
          name: 'processInstanceId',
          value: '',
          label: '流程实例ID：',
          labelWidth: '120px',
        },
        {
          name: 'processInstanceName',
          value: '',
          label: '流程实例名：',
          labelWidth: '120px',
        },
        {
          name: 'taskName',
          value: '',
          label: '流程节点名称：',
          labelWidth: '120px',
        },
      ],
    };
  },
  methods: {
    // 加载流程列表
    async loadData(option) {
      option = Object.assign(option, {
        orderDescs: [
          {
            col: 'update_dt',
            desc: true,
          },
        ],
      });
      // eslint-disable-next-line no-prototype-builtins
      if (option.hasOwnProperty('total')) delete option.total;
      if (!option.name) delete option.name;
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .post(Task.alreadyRead, option)
        .finally(() => loading.close());
      if (status) {
        return data;
      }
      return false;
    },
    // col 操作
    handleAction(row, action) {
      const { id } = row;
      switch (action) {
        case 'detail': // 详情
          if(row.businessPage) {
            const path = handleBusinessPage(row.businessPage, 'view');
            const url = location.protocol + '//' + path;
            window.open(url)
            return
          } else {
            this.$router.push({
              name: 'toReadDetail',
              query: {
                toReadId: id,
              },
            });
          }
          break;
        case 'edit': // 打开编辑流程信息弹窗
          this.editDialogVisible = true;
          return;
        default:
          console.log('...');
          break;
      }
    },
  },
  created() {},
};
</script>
