<template>
  <list-component ref="listComponent" :search-fields="searchFields" :load="loadData">
      <template>
        <op-column type="index" width="50" align="center" label="序号" fixed="left"/>
        <op-column prop="name" label="名称" :sortable="true" width="300" fixed="left" align="left">
          <template v-slot="{ row }">
            <el-link type="primary" @click="handleAction(row, 'detail')" title="编辑流程">{{ row.name }}</el-link>
          </template>
        </op-column>
        <op-column prop="id" label="定义ID"  align="left" min-width="300" >
          <template v-slot="{row}">
            <el-tooltip class="item" effect="dark" content="点击复制粘贴id" placement="top">
              <span class="define-id" @click="handleClipboard(row.id)">{{row.id}}</span>
            </el-tooltip>
          </template>
        </op-column>
        <!-- <op-column prop="key" label="根节点ID" align="left" width="160" /> -->
        <op-column prop="versionType" label="版本" align="left" width="80" :sortable="true">
          <template v-slot="{row}">
            <el-tag v-if="row.versionType === 'MASTER'" type="success">主版本</el-tag>
            <el-tag v-else type="warning">从版本</el-tag>
          </template>
        </op-column>
        <op-column prop="status" label="状态" width="80">
          <template v-slot="{ row }">
            <el-tag v-if="!row.activable" type="success">已激活</el-tag>
            <el-tag v-else type="danger">已挂起</el-tag>
          </template>
        </op-column>
        <op-column prop="tenantId" label="应用编码" width="100" />
<!--        <op-column prop="category" label="分类" align="right" hidden :show-overflow-tooltip="true" width="100" :sortable="true" />-->
        <op-column prop="deploymentTime" label="部署时间" :show-overflow-tooltip="true" width="140" :sortable="true">
          <template v-slot="{ row }">
            {{ row.deploymentTime | dateFormat }}
          </template>
        </op-column>

        <op-column width="280" label="操作" fixed="right">
          <template v-slot="{ row }">
            <!-- 编辑 -->
            <el-button size="mini" @click="handleAction(row, 'edit')">编辑</el-button>
            <el-button size="mini" @click="handleAction(row, 'start')" type="primary">发起</el-button>
            <el-button size="mini" @click="handleAction(row, 'suspend')" type="danger" v-if="!row.activable"
            >挂起</el-button
            >
            <el-button size="mini" @click="handleAction(row, 'active')" type="success" v-else>激活</el-button>
            <el-button color="red" size="mini" @click="handleAction(row, 'delete')">删除</el-button>
          </template>
        </op-column>
      </template>
  </list-component>
</template>

<script>
import { Process } from '@/api';
import { OpColumn } from '@/components/TableWrap';
import ListComponent from '@/components/pages/components/ListComponent';
import EditFlowDefineDialog from "@/components/flow/EditFlowDefineDialog";
import {Clipboard} from "@/components/dialog/highlight/clipboard";

export default {
  name: 'flow-define',
  components: {
    OpColumn,
    ListComponent,
  },
  data() {
    return {
      data: [],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0,
      },
      dialogVisible: false,
      flowForm: {},
      params: {
        pageNo: 1,
        pageSize: 20,
        total: 0,
        orderDescs: [
          {
            col: 'DEPLOY_TIME_',
            desc: true,
          },
        ],
      },
      searchFields: [
        {
          name: 'keyword',
          value: '',
          label: '',
          labelWidth: '0',
          placeholder: '请输入关键字',
          inputWidth: '240px',
        },
        {
          name: 'processDefinitionKey',
          value: '',
          label: '',
          labelWidth: '0',
          placeholder: '请输入定义id',
          inputWidth: '240px',
        },
      ],
    };
  },
  methods: {
    // 加载流程列表
    async loadData(params) {
      // 搜索条件
      const options = Object.assign(this.params, params);
      delete options.total;
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .post(Process.pageFindByCriteria, options)
        .finally(() => loading.close());
      if (status) {
        return data;
      }
    },
    // 删除流程
    async deleteModelInfo(modelInfoId) {
      await this.__WarningConfirm( '删除该流程', async () => {
        const loading = this.__Loading( '正在删除...');
        const { status, message } = await this.$request().delete(Process.delete.replace('{id}', modelInfoId));
        loading.close();
        if (status) {
          this.$refs.listComponent.reload();
          return this.__Success( '删除成功');
        }
        return this.__Error(message);
      });
    },
    // 新增流程后回调
    async onFlowUpdate(command, row) {
      command && this.handleCommand({ command, row });
      this.$refs.listComponent.reload();
    },
    // 执行接口调用
    executeAction(action, queryId, text, method = 'post') {
      if (!Process[action]) return;
      this.__WarningConfirm( text, async () => {
        const loading = this.__Loading( `正在${text}...`);
        const { status, message } = await this.$request()[method](Process[action].replace('{deploymentId}', queryId));
        loading.close();
        if (status) {
          // 窗口打开状态 && action === 'active'|'suspend'
          if (this.dialogVisible && ['active', 'suspend'].includes(action)) {
            this.$refs.editFlowDefineDialog.currentConfigData.activable = action === 'suspend';
          }
          this.$refs.listComponent.reload();
          return this.__Success( `${text}成功`);
        }
        return this.__Error(message);
      });
    },
    // col 操作
    handleAction(row, action) {
      if(this.$route.query.from === 'test') {
        return this.$router.push({
          name: 'flowDefineEditor',
          query: {
            procdefId: row.id,
            isEditor: '1'
          }
        })
      }
      const { deploymentId, suspended } = row;
      const nextStatusText = !suspended ? '挂起' : '激活';
      switch (action) {
        case 'suspend':
        case 'active':
          this.executeAction(action, deploymentId, `${nextStatusText}流程定义`);
          return;
        case 'start': // 部署模型
          this.$router.push({
            path: '/flowInstance/start',
            query: {
              flowId: row.id,
              flowKey: row.modelKey,
            },
          });
          break;
        case 'delete':
          this.executeAction(action, deploymentId, '删除', 'delete');
          break;
        case 'detail': // 编辑
        default:
          EditFlowDefineDialog({ procdefId: row.id }).then((res) => {
            console.log(res)
            if (typeof res === 'object' && res.defineId) {
              this.$router.push({ name: 'FlowModelManager', query: { from: 'FLOW_DEFINE_PAGE', ...res } });
            }
          })
          // this.$refs.editFlowDefineDialog.show(row.id);
          this.dialogVisible = true;
          break;
      }
    },
    // 关闭设计窗口时，销毁缓存的bpmn xml
    onCloseEditBpmDialog() {},
    onHandleSuccess(query) {
      this.$router.push({ name: 'FlowModelManager', query: { from: 'FLOW_DEFINE_PAGE', ...query } });
    },
    handleClipboard(text) {
      const _text = Clipboard.copy(text);
      if (_text) this.__Success( '已经复制到剪切板了！');
    },
  },
  created() {},
};
</script>
<style lang="scss" scoped>
// @import '../style'
.define-id{
  width: 100%;
  display: flex;
  flex: 1;
  cursor: pointer;
  &:hover {
    font-weight: bold;
  }
}

</style>
