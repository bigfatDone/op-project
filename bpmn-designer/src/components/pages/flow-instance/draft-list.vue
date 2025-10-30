<template>
  <list-component ref="listComponent" :search-fields="searchFields" :load="loadData">
      <!-- <template v-slot:tools></template> -->
      <template>
        <op-column type="index" width="50" align="center" label="序号" fixed="left"/>
        <op-column prop="name" label="名称" fixed="left" min-width="400">
          <template v-slot="{ row }">
            <el-link type="primary" @click="restart(row)" title="编辑流程">{{ row.title }}</el-link>
          </template>
        </op-column>
        <op-column prop="businessKey" width="180" align="center" label="草稿ID">
          <template v-slot="{ row }">
            <div style="font-weight: 600; color: #333333">{{ row.id }}</div>
          </template>
        </op-column>
        <op-column prop="modelKey" label="流程编码" width="200">
          <template v-slot="{ row }">
            <el-tag type="primary">{{ row.modelKey }}</el-tag>
          </template>
        </op-column>
        <op-column prop="creator" label="发起人" width="100" />
        <op-column prop="deploymentTime" label="修改时间" width="140" :sortable="true">
          <template v-slot="{ row }">
            {{ row.lastUpdateDt | dateFormat }}
          </template>
        </op-column>
        <op-column width="180" label="操作">
          <template v-slot="{ row }">
            <el-button size="mini" type="primary" @click="restart(row)">编辑草稿</el-button>
            <el-button size="mini" type="danger" @click="deleteRow(row)">删除</el-button>
          </template>
        </op-column>
      </template>
  </list-component>
</template>

<script>
import { ProcessInstance } from '@/api';
import { OpColumn } from '@/components/TableWrap';
import ListComponent from '@/components/pages/components/ListComponent';

export default {
  name: 'draft-list',
  data() {
    return {
      data: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        orderDescs: [
          {
            col: 'last_update_dt',
            desc: true,
          },
        ],
      },
      searchFields: [
        {
          name: 'modelKey',
          value: '',
          label: '流程Key：',
          labelWidth: '100px',
        },
        {
          name: 'formKey',
          value: '',
          label: '表单key：',
          labelWidth: '100px',
        },
      ],
    };
  },
  components: { OpColumn, ListComponent },
  methods: {
    // 加载流程列表
    async loadData(params) {
      const _params = {
        modelKeyList: params.modelKey ?[params.modelKey]:[],
        formKey: params.formKey
      }
      const option = Object.assign(this.params, _params);
      delete option.total;
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .post(ProcessInstance.processDraftPageFindByCriteria, option)
        .finally(() => loading.close());
      if (status) {
        return data;
      }
    },
    restart(row) {
      this.$router.push({
        path: '/flowInstance/start',
        query: {
          draftId: row.id,
          flowKey: row.modelKey,
        },
      });
    },
    deleteRow({ id }) {
      if (!id) return;
      this.__WarningConfirm( '删除草稿', async () => {
        const url = ProcessInstance.deleteProcessDraft.replace('{id}', id);
        const { status } = await this.$request().delete(url);
        if (status) {
          this.$refs.listComponent.reload();
        }
      });
    },
  },
};
</script>
<style lang="scss" scoped>
// @import '../style'
</style>
