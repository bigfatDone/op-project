<template>
  <list-component ref="listComponent" :search-fields="searchFields" support-edit :load="loadData">
      <template v-slot:tools>
        <el-button size="small" @click="$refs.addFlowDialog.show({})" icon="el-icon-plus">新建模型</el-button>
        <!--        <el-button size="small" @click="$refs.addFlowDialog.show({})">分类设置</el-button>-->
      </template>
      <template>
        <op-column type="index" width="50" align="center" label="序号" fixed="left"/>
        <op-column prop="name" min-width="300" label="名称" :sortable="true" fixed="left" align="left">
          <template v-slot="{ row }">
            <el-link class="font-semibold" type="primary" @click="handleAction(row, 'detail')" title="编辑流程">{{ row.name }}</el-link>
          </template>
        </op-column>
        <op-column prop="modelKey" label="关键字" width="200" align="left" >
          <template v-slot="{row}">
            <el-tooltip class="item" effect="dark" content="点击复制粘贴 modelKey" placement="top">
              <span class="model-key" @click="handleClipboard(row.modelKey)">{{row.modelKey}}</span>
            </el-tooltip>
          </template>
        </op-column>
        <op-column prop="version" label="主版本号" width="80" />
        <op-column prop="tenantId" label="应用编码" width="80" />
<!--        <op-column prop="category" label="分类" width="100" :sortable="true" />-->
        <op-column prop="lastUpdator" label="最后修改人" width="100" />
        <op-column prop="lastUpdateDt" label="最后更新" width="140" :sortable="true" type="date"></op-column>

        <op-column width="280" label="操作">
          <template v-slot="{ row }">
            <!-- 编辑 -->
            <el-button size="mini" @click="handleAction(row, 'copy')" type="warning">复制</el-button>
            <el-button size="mini" @click="handleAction(row, 'edit')" type="primary">编辑</el-button>
<!--            <el-button size="mini" @click="handleAction(row, 'publish')" type="primary">部署</el-button>-->
            <el-button size="mini" @click="handleAction(row, 'stop')" type="danger">禁用</el-button>
            <el-button color="red" size="mini" @click="handleAction(row, 'delete')">删除</el-button>
          </template>
        </op-column>
      </template>
    <!--  编辑  -->
<!--    <edit-bpm-dialog-->
<!--      ref="editBpmDialog"-->
<!--      @update="$refs.listComponent.reload()"-->
<!--    ></edit-bpm-dialog>-->
    <!--  新增  -->
    <add-flow-dialog ref="addFlowDialog" @on-flow-update="onFlowUpdate" />
  </list-component>
</template>

<script>
import { ModelInfo } from '@/api';
import { OpColumn } from '@/components/TableWrap';
import ListComponent from '@/components/pages/components/ListComponent';
import AddFlowDialog from './components/AddFlowDialog';
import EditBpmDialog from "@/components/flow/EditBpmDialog";
import {Clipboard} from "@/components/dialog/highlight/clipboard";
import CopyModelDialog from "@/components/pages/flow/components/CopyModelDialog";

export default {
  name: 'modelManager',
  components: {
    AddFlowDialog,
    OpColumn,
    ListComponent
  },
  data() {
    return {
      dialogVisible: false,
      defEditTabComponent: [
        { alias: 'defConfig', name: '流程设计' },
        { alias: 'defVarList', name: '变量管理' },
      ],
      statusArray: [
        { text: '已发布', value: 'PUBLISHED', type: 'success' },
        { text: '未发布', value: 'DRAFT' },
        { text: '禁用', value: 'WAIT_PUBLISH', type: 'danger' },
        { text: '禁止实例', value: 'STOP', type: 'warning' },
      ],
      curSelectDefId: '',
      flowId: '',
      flowModelId: '',
      // 配置页面是否需要刷新缓存
      flowConfigShouldRefresh: false,
      isCurDefPublish: false,
      selectTypeIds: '',
      fullscreenLoading: false,
      importDialogVisible: false,
      addDialogVisible: false,
      flowForm: {},
      params: {
        pageNo: 1,
        pageSize: 15,
        orderDescs: [
          {
            col: 'last_update_dt',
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
      ],
      copyForm: {
        modelName: "",
        modelKey: ""
      }
    };
  },
  methods: {
    // 加载流程列表
    async loadData(params) {
      const option = Object.assign(this.params, params);
      delete option.total;
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .post(ModelInfo.pageFindByCriteria, option)
        .finally(() => loading.close());
      if (status) {
        return data;
      }
    },
    // 删除流程
    async deleteModelInfo(modelInfoId) {
      this.__WarningConfirm( '删除该流程', async () => {
        const loading = this.__Loading( '正在删除...');
        const { status, message } = await this.$request().delete(ModelInfo.delete.replace('{id}', modelInfoId));
        loading.close();
        if (status) {
          this.$refs.listComponent.reload();
          return this.__Success( '删除成功');
        }
        return this.__Error(message);
      });
    },
    // 新增流程后回调
    async onFlowUpdate() {
      this.$refs.listComponent.reload();
    },
    // col 操作
    handleAction(row, action) {
      const { id } = row;
      switch (action) {
        case 'detail': // 编辑
          this.flowId = row.id;
          // 默认选择设计页面
          // this.$refs.editBpmDialog.show(row);
          EditBpmDialog({ modelInfo: row }).then(r => {
            console.log(r)
            this.$refs.listComponent.reload()
          })
          this.dialogVisible = true;
          break;
        case 'edit': // 打开编辑流程信息弹窗
          this.$refs.addFlowDialog.show(row);
          return;
        case 'stop':
          this.__WarningConfirm( '禁用模型', () => {
            console.log(id);
          });
          return;
        case 'publish': // TODO 部署模型 列表禁用部署模型
          // this.$refs.editBpmDialog.flowModelInfo = row;
          // row && this.$refs.editBpmDialog.publicBpmnProcess();
          break;
        case 'copy':
          CopyModelDialog({modelInfo:row}).then(({status}) => {
            if(status) {
              this.onFlowUpdate()
            }
          })
          break;
        case 'delete':
          this.__WarningConfirm( '删除该流程', async () => {
            const loading = this.__Loading( '正在删除...');
            const { status, message } = await this.$request().delete(ModelInfo.delete.replace('{id}', id));
            loading.close();
            if (status) {
              this.onFlowUpdate();
              return this.__Success( '删除成功');
            }
            return this.__Error(message);
          });
          break;
        default:
          console.log('...');
          break;
      }
    },
    handleClipboard(text) {
      const _text = Clipboard.copy(text);
      if (_text) this.__Success( '已经复制到剪切板了！');
    },
  },
  mounted() {
    const { query } = this.$route;
    if (query.from === 'FLOW_DEFINE_PAGE') {
      this.handleAction(query, 'detail');
    }
  },
};
</script>

<style lang="scss" scoped>
.model-key{
  width: 100%;
  display: flex;
  flex: 1;
  cursor: pointer;
  &:hover {
    font-weight: bold;
  }
}
</style>
