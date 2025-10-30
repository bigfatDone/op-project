<template>
  <el-container class="h-full" style="border: 1px solid #eee">
    <op-aside-tree
      @node-click="handleNodeClick"
      @delete="$refs.listWrap.load()"
      :default-expanded-keys="[0]"
      @check="check"
    />
    <list-wrap ref="listWrap" :table-data="data" @load="loadData">
      <template>
        <op-column type="index" width="50" align="center" label="序号" />
        <op-column
          prop="name"
          label="名称"
          :hiden="true"
          :show-overflow-tooltip="true"
          :sortable="true"
        >
          <template v-slot="{ row }">
            <el-link type="primary" @click="handleAction(row, 'detail')" title="编辑流程">{{
              row.name
            }}</el-link>
          </template>
        </op-column>
        <op-column prop="key" label="关键字" width="120" :show-overflow-tooltip="true" />
        <op-column
          prop="tenantId"
          label="应用编码"
          width="120"
          :show-overflow-tooltip="true"
          :sortable="true"
        />
        <op-column
          prop="category"
          label="分类"
          hidden
          :show-overflow-tooltip="true"
          width="100"
          :sortable="true"
        />
        <op-column
          prop="lastUpdateDt"
          label="修改时间"
          hidden
          :show-overflow-tooltip="true"
          width="160"
          :sortable="true"
        >
          <template v-slot="{ row }">
            {{ row.lastUpdateDt }}
          </template>
        </op-column>
        <op-column prop="status" label="状态" width="120">
          <template v-slot="{ row }">
            <el-tag v-if="!row.suspended" type="success">已激活</el-tag>
            <el-tag v-else type="danger">已挂起</el-tag>
          </template>
        </op-column>
        <op-column prop="version" label="版本号" width="80" />
        <op-column width="320" label="操作">
          <template v-slot="{ row }">
            <!-- 编辑 -->
            <el-button size="mini" @click="handleAction(row, 'edit')">编辑</el-button>
            <el-button size="mini" @click="handleAction(row, 'start')" type="warning" plain
              >发起</el-button
            >
            <el-button
              size="mini"
              @click="handleAction(row, 'suspend')"
              type="danger"
              plain
              v-if="!row.activable"
              >挂起</el-button
            >
            <el-button size="mini" @click="handleAction(row, 'active')" type="success" plain v-else
              >激活</el-button
            >
            <el-button color="red" size="mini" @click="handleAction(row, 'delete')">删除</el-button>
          </template>
        </op-column>
      </template>
    </list-wrap>
    <!--  编辑  -->
    <edit-flow-define-dialog
      ref="editFlowDefineDialog"
      @update="$refs.listWrap.load()"
      @handle-action="handleAction"
      @on-close="onCloseEditBpmDialog"
    ></edit-flow-define-dialog>
  </el-container>
</template>

<script>
import { Process } from '@/api';
import { OpColumn } from '@/components/TableWrap';
import ListWrap from '@/components/listWrap';
const OpAsideTree = () => import('@/components/common/OpAsideTree.vue');
// import EditFlowDefineDialog from '@/components/flow/EditFlowDefineDialog';
export default {
  name: 'flow-define',
  components: {
    // EditFlowDefineDialog,
    OpColumn,
    ListWrap,
    OpAsideTree
  },
  data() {
    return {
      data: [],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      dialogVisible: false,
      flowForm: {},
      params: {
        pageNo: 1,
        pageSize: 50
      }
    };
  },
  methods: {
    // 左侧分类选中监听
    handleNodeClick(node) {
      this.params = {};
      if (node.appCode) this.params.tenantId = node.appCode;
      if (node.code) this.params.category = node.code;
      this.$refs.listWrap.load();
    },
    check(data, checkObj) {
      this.selectTypeIds = checkObj.checkedKeys.join(',');
      this.$refs.listWrap.load();
    },
    // 加载流程列表
    async loadData(params) {
      const option = Object.assign(this.params, params);
      delete option.total;
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .get(Process.pageFindByCriteria, option)
        .finally(() => loading.close());
      if (status) {
        this.data = data.records;
        this.$refs.listWrap.pageInfo.total = data.total;
      }
    },
    // 删除流程
    async deleteModelInfo(modelInfoId) {
      await this.__WarningConfirm('删除该流程', async () => {
        const loading = this.__Loading('正在删除...');
        const { status, message } = await this.$request().delete(
          Process.delete.replace(`{id}`, modelInfoId)
        );
        loading.close();
        if (status) {
          this.$refs.listWrap.load();
          return this.$message.success('删除成功');
        }
        return this.$message.error(message);
      });
    },
    // 新增流程后回调
    async onFlowUpdate(command, row) {
      command && this.handleCommand({ command, row });
      this.$refs.listWrap.load();
    },
    // 执行接口调用
    executeAction(action, queryId, text, method = 'post') {
      if (!Process[action]) return;
      this.__WarningConfirm(text, async () => {
        const loading = this.__Loading(`正在${text}...`);
        const { status, message } = await this.$request()[method](
          Process[action].replace(`{deploymentId}`, queryId)
        );
        loading.close();
        if (status) {
          // 窗口打开状态 && action === 'active'|'suspend'
          if (this.dialogVisible && ['active', 'suspend'].includes(action)) {
            this.$refs.editFlowDefineDialog.currentConfigData.activable = action === 'suspend';
          }
          this.$refs.listWrap.load();
          return this.$message.success(text + '成功');
        }
        return this.$message.error(message);
      });
    },
    // col 操作
    handleAction(row, action) {
      const { deploymentId, suspended } = row;
      const nextStatusText = !suspended ? '挂起' : '激活';
      switch (action) {
        case 'suspend':
        case 'active':
          this.executeAction(action, deploymentId, nextStatusText + '流程定义');
          return;
        case 'start': // 部署模型
          this.$router.push({
            path: `/flowInstance/start`,
            query: {
              flowId: row.id,
              flowKey: row.modelKey
            }
          });
          break;
        case 'delete':
          this.executeAction(action, deploymentId, '删除', 'delete');
          break;
        case 'detail': //编辑
        default:
          this.defNameAndVrsionTitle = row.name + '(版本' + row.version + ')';
          this.$refs.editFlowDefineDialog.show(row, this.defNameAndVrsionTitle);
          this.dialogVisible = true;
          break;
      }
    },
    // 关闭设计窗口时，销毁缓存的bpmn xml
    onCloseEditBpmDialog() {
    }
  },
  created() {
  }
};
</script>
<style lang="scss">
.flow_conf {
  .el-dialog__header,
  .el-dialog__body {
    //padding: 0 !important;
  }
  .el-dialog__body {
    height: 100% !important;
  }
}
</style>
<style lang="scss" scoped>
div[aria-invalid='true'] ::v-deep .el-input__inner,
div[aria-invalid='true'] ::v-deep .el-input__inner:focus {
  border-color: #f56c6c;
}
div.flow_conf ::v-deep .el-dialog__header {
  display: none;
}
div.flow_conf ::v-deep .el-dialog__header,
div.flow_conf ::v-deep .el-dialog__body {
  height: 100%;
  //padding: 0;
}

div ::v-deep .el-tabs__content > .el-tab-pane {
  height: 100%;
}

div ::v-deep .el-form-item__error {
  display: none;
}

.el-container ::v-deep .quick-search {
  width: 300px !important;
}

.flow-edit-container ::v-deep > .el-tabs__header {
  width: 180px;
  background: #f5f5f5;
  border-right: 1px solid #eee;
  margin-right: 0;
}

.flow-edit-container
  ::v-deep
  > .el-tabs__header
  > .el-tabs__nav-wrap
  > .el-tabs__nav-scroll
  > .el-tabs__nav {
  border: none;
}

.flow-edit-container
  ::v-deep
  > .el-tabs__header
  > .el-tabs__nav-wrap
  > .el-tabs__nav-scroll
  > .el-tabs__nav
  > .el-tabs__item {
  border: none !important;
  color: #666;
  font-weight: bold;
  margin: 5px 0;
  padding-left: 30px !important;
}

.flow-edit-container
  ::v-deep
  > .el-tabs__header
  > .el-tabs__nav-wrap
  > .el-tabs__nav-scroll
  > .el-tabs__nav
  > .el-tabs__item.is-active {
  background: $--color-primary;
  color: #fff;
}

.flow-edit-container ::v-deep > .el-tabs__content {
  height: calc(100% - 3px);
}

.bpmn-xml-link {
  position: fixed;
  bottom: 30px;
  left: 35px;
  z-index: 9999;
}

.bpmn-xml-link ::v-deep > .el-link--inner {
  font-size: 13px;
  color: $--color-primary;
}

.bpmn-xml-link ::v-deep > .el-link--inner > i {
  font-size: 13px;
  font-weight: bold;
  color: $--color-primary;
}

::v-deep .el-table {
  max-height: calc(100vh - 250px) !important;
  height: calc(100vh - 250px) !important;
}
</style>
