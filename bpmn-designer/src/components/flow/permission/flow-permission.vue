<template>
  <el-container class="h-full overflow-hidden">
    <op-aside-tree
          style="height:88vh;"
          @node-click="handleNodeClick"
          @delete="$refs.listWrap.load()"
          :default-expanded-keys="[0]"
          @check="check"
        />
    <list-wrap ref="listWrap"
               :searchFields="searchFields"
               :table-data="data"
               :page-sizes="[20, 50, 100]"
               @load="loadData">
      <template v-slot:tools>
        <el-button size="small" @click="$refs.addFlowPermissionDialog.show('')" icon="el-icon-plus">添加</el-button>
      </template>
      <template>
        <op-column type="index" width="50" align="center" label="序号" />
        <op-column prop="name" label="权限描述" :hiden="true" :show-overflow-tooltip="true" :sortable="true" min-width="300">
          <template v-slot="{ row }">
            <el-link type="primary" @click="handleAction(row, 'detail')" title="编辑权限">{{ row.authDesc }}</el-link>
          </template>
        </op-column>
        <op-column prop="creator" label="创建人" width="120" />
        <op-column prop="tenantId" label="应用编码" width="120" :show-overflow-tooltip="true" :sortable="true" />
        <op-column prop="category" label="分类" hidden :show-overflow-tooltip="true" width="100" :sortable="true" />
        <op-column prop="deploymentTime" label="创建时间" :show-overflow-tooltip="true" width="140" :sortable="true">
          <template v-slot="{ row }">
            {{ row.createDt | dateFormat }}
          </template>
        </op-column>
        <op-column width="200" label="操作">
          <template v-slot="{ row }">
            <!-- 编辑 -->
            <el-button type="primary" size="mini"  plain @click="handleAction(row, 'edit')">编辑</el-button>
            <el-button type="danger" plain size="mini" @click="handleAction(row, 'delete')">删除</el-button>
          </template>
        </op-column>
      </template>
    </list-wrap>
    <!--  编辑  -->
    <add-flow-permission-dialog ref="addFlowPermissionDialog" @update="$refs.listWrap.load()" />
  </el-container>
</template>

<script>

import { ModelInfo } from '@/api';
import AddFlowPermissionDialog from './AddFlowPermissionDialog';

export default {
  name: 'flow-permission',
  components: {
    AddFlowPermissionDialog,
  },
  data() {
    return {
      data: [],
      dialogVisible: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        total: 0,
      },
      searchFields: [
        {
          name: 'authDesc',
          value: '',
          label: '',
          labelWidth: '0',
          placeholder: '请输入关键字',
          inputWidth: '240px',
        },
      ],
    };
  },
  methods: {
    // 左侧分类选中监听
    handleNodeClick(node) {
      this.params.tenantId && delete this.params.tenantId;
      this.params.processDefinitionCategory && delete this.params.category;
      if (node.appCode) this.params.tenantId = node.appCode || '';
      if (node.code) this.params.processDefinitionCategory = node.code || '';
      this.$refs.listWrap.load();
    },
    check(data, checkObj) {
      this.selectTypeIds = checkObj.checkedKeys.join(',');
      this.$refs.listWrap.load();
    },
    // 加载流程列表
    async loadData(params) {
      // 搜索条件
      this.params = Object.assign(this.params, params);
      delete this.params.total;
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .post(ModelInfo.AuthPageFindByCriteria, this.params)
        .finally(() => loading.close());
      if (status) {
        this.data = data.records;
        this.$refs.listWrap.pageInfo.total = data.total;
        this.$forceUpdate();
      }
    },
    // col 操作
    handleAction(row, action) {
      const { id } = row;
      switch (action) {
        case 'delete': // 删除
          this.__WarningConfirm( '正在删除流程授权记录', async () => {
            const { status, message } = await this.$request().delete(`${ModelInfo.dataAuthDelete}?descId=${id}`);
            if (!status) return this.__Error(message || '删除失败！');
            this.__Success( '删除成功！');
            this.$refs.listWrap.load();
          });
          break;
        case 'edit': // 编辑
        default:
          this.$refs.addFlowPermissionDialog.show(id);
          this.dialogVisible = true;
          break;
      }
    },
  },
  created() {},
};
</script>
<style lang="scss" scoped>
.overflow-hidden{
  overflow: auto;
}
</style>
