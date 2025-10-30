<template>
  <div>
    <el-dialog
      width="60%"
      :title="`分支条件设置(${bpmnElement.id.indexOf('Gateway')!==-1? '网关节点ID': bpmnElement.businessObject.name}: ${bpmnElement.id})`"
      :visible="dialogVisible"
      :close-on-click-modal="false"
      top="8vh"
      :before-close="close"
      append-to-body
    >
      <el-container>
        <el-main style="padding: 10px;height: 500px">
          <table
            class="table table-bordered"
            style="border-spacing: 0;width: 100%;max-height: 400px;overflow: initial;"
          >
            <tr>
              <th style="width:20%">条件表达式</th>
              <td>
                <div style="margin: 8px 0;">
                  <op-ver-tree :current-item="{}" :form-key="formKey" @node-click="varTreeOnConfirm"/>
                </div>
                <div v-for="inNode in data.incomeNodes" :key="inNode.id">
                  <el-link
                    v-if="inNode.type == 'SIGNTASK'"
                    @click="setEditorVal(inNode.id, 1)"
                    type="primary"
                    >{{ inNode.name }}投票通过</el-link
                  >
                  <el-link
                    v-if="inNode.type == 'SIGNTASK'"
                    @click="setEditorVal(inNode.id, 2)"
                    type="primary"
                    style="margin-left: 20px;"
                    >{{ inNode.name }}投票不通过</el-link
                  >
                  <el-link
                    v-if="inNode.type != 'SIGNTASK'"
                    @click="setEditorVal(1, 1)"
                    type="primary"
                    >{{ inNode.name }}-通过</el-link
                  >
                  <el-link
                    v-if="inNode.type != 'SIGNTASK'"
                    @click="setEditorVal(1, 2)"
                    type="primary"
                    style="margin-left: 20px;"
                    >{{ inNode.name }}-反对</el-link
                  >
                </div>
                <br />
                选择流程变量的时候，请注意光标位置。
              </td>
            </tr>
            <template  v-for="outNode in data.outcomeNodeList">
              <tr :key="outNode.id" v-if="!outNode.default">
                <th width="20%">
                  <span>{{ outNode.name }}</span>
                </th>
                <td class="code-mirror-td">
                  <el-input
                      type="textarea"
                      v-model="data.conditionMap[outNode.id]"
                      placeholder="请输入内容"
                      :class="['code', outNode.id===curEditNodeId?'focusing':'']"
                      :name="data.conditionMap[outNode.id]"
                      @focus="(e) => setCurEditNodeId(e, outNode.id)"
                      style="width: 99%;"
                 />
                </td>
              </tr>
            </template>
          </table>
        </el-main>
      </el-container>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click="handleClose" size="medium">确 定</el-button>
        <el-button @click="dialogVisible = false" size="medium">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import bpmnInject from '@/components/mixins/bpmnInject';
import OpVerTree from '../../common/OpVerTree';
import { DefineConfig, ModelInfo } from '../../../api';

export default {
  components: { OpVerTree },
  mixins: [bpmnInject],
  props: {
    bpmnElement: Object,
    elementId: String,
    bpmnId: String,
  },
  data() {
    return {
      dialogVisible: false,
      data: {},
      curEditNodeSet: new Set(),
      curEditNodeId: null,
    };
  },
  methods: {
    showDialog(data, param) {
      if (param === 'close') {
        this.dialogVisible = false;
        this.curEditNodeId = '';
        return;
      }
      this.data = data;
      this.dialogVisible = true;
    },
    setCurEditNodeId(e, id) {
      this.curEditNodeId = id;
    },
    varTreeOnConfirm(node, str) {
      if (!this.curEditNodeId) return this.__Warning('请选择选中输入框激活焦点！');
      let currenConditionMap = this.data.conditionMap[this.curEditNodeId];
      currenConditionMap += str;
      this.data.conditionMap = Object.assign(this.data.conditionMap, { [this.curEditNodeId]: currenConditionMap });
      this.$forceUpdate();
    },
    showConditionBuild() {
      if (!this.curEditNodeId) {
        this.__Warning('请先选择要设置表达式的节点');
        return;
      }
      this.$refs.flowConditionBuildDialog.showDialog();
    },
    setEditorVal(type, op) {
      let val = '';
      if (type == 1) {
        val = op == 1
          ? 'taskCmd.getActionName().equals("agree")'
          : 'taskCmd.getActionName().equals("oppose")';
      } else {
        val = op == 1
          ? `signResult_${type}.equals("agree")`
          : `signResult_${type}.equals("oppose")`;
      }
      if (!this.data.conditions[this.curEditNodeId]) {
        this.data.conditions[this.curEditNodeId] = '';
      }
      this.data.conditions[this.curEditNodeId] = val;
    },
    async handleClose() {
      const outcomeNodeListIds = [];
      this.data.outcomeNodeList.filter((item) => {
        if (item.default !== true) {
          outcomeNodeListIds.push(item.id);
        }
      });

      let conditionMap = {};
      outcomeNodeListIds.map((id) => {
        conditionMap = { ...conditionMap, [id]: this.data.conditionMap[id] };
      });

      if (!this.flowConfigData) return;

      const loading = this.__Loading();
      if(this.isModel) {
        const option = {
          id: this.flowConfigData?.id,
          nodeId: this.elementId,
          condition: JSON.stringify(conditionMap),
          bpmnXml: this.flowConfigData?.bpmnXml
        };
        const { status, message } = await this.$request().post(ModelInfo.branchConditionSaveByModelId, option)
          .finally(() => loading.close());
        if (!status) {
          return this.__Error(message);
        }
        this.$emit('update-bpmn-xml')
      } else {
        const option = {
        procdefId: this.flowConfigData?.id,
          nodeId: this.elementId,
          condition: JSON.stringify(conditionMap),
        };
        const { status, message } = await this.$request().post(DefineConfig.branchConditionSave, option)
          .finally(() => loading.close());
        if (!status) {
          return this.__Error(message);
        }
      }
      this.__Success( '保存成功！');
      this.dialogVisible = false;
      this.$emit('save-success', this.elementId);
    },
    // 关闭分支条件配置对话框
    close() {
      this.dialogVisible = false;
    },
  },
};
</script>

<style scoped>
.code{
  border: solid 1px #ededed;
}
.focusing{
  border: solid 1px #4b63c1;
  border-radius: 4px;
  box-sizing: border-box;
}
::v-deep .el-textarea__inner{
  border: none;
}
div >>> .el-dialog__body {
  padding: 10px;
}

.table > thead > tr > th,
.table > thead > th,
.table > tr > th,
.table > tfoot > tr > th,
.table > thead > tr > td,
.table > tr > td,
.table > tfoot > tr > td {
  border-top: 1px solid #e7eaec;
  border-left: 1px solid #e7eaec;
  line-height: 1.42857;
  padding: 8px;
  vertical-align: middle;
}
.table {
  border-bottom: 1px solid #e7eaec;
  border-right: 1px solid #e7eaec;
}
.filed_body >>> .el-button {
  float: right;
}

.code-mirror-td >>> .CodeMirror {
  height: 160px;
}
</style>
