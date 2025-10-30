<template>
  <el-dialog
      :title="title"
      :visible.sync="dialogVisible"
      v-if="dialogVisible"
      width="80vw"
      appendToBody
      :close-on-click-modal="false"
      top="8vh"
      class="flow-script-user"
  >
    <el-container style="min-height: 500px;">
      <el-aside width="600px">
        <bpmn-table
            :max-height="550"
            ref="verTable"
            :data="tableData"
            @row-click="handleSelectChange"
            style="width: 100%">
          <bpmn-column width="40">
              <template slot-scope="scope">
                <el-radio
                  v-model="scriptSelected"
                  :label="scope.row.methodName"
                  @change.native="handleSelectChange(scope.row)"
                  >{{ "" }}</el-radio
                >
              </template>
            </bpmn-column>
            <bpmn-column
              prop="categoryName"
              :filters="categoryArray"
              :filterMethod="categoryFilters"
              label="脚本分类"
              width="100">
          </bpmn-column>
          <bpmn-column
              prop="methodName"
              label="脚本别名"
              width="240">
          </bpmn-column>
          <bpmn-column
              prop="methodDesc"
              label="脚本描述"
              align="left">
          </bpmn-column>
        </bpmn-table>
      </el-aside>
      <el-main style="padding: 0 20px;" v-if="currentItem">
        <el-descriptions class="margin-top" :column="1" size="small" border>
          <el-descriptions-item>
            <template slot="label">
              脚本别名
            </template>
            {{ currentItem.methodName }}
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">
              脚本描述
            </template>
            {{  currentItem.methodDesc }}
          </el-descriptions-item>
          <el-descriptions-item>
            <template slot="label">
              实例名
            </template>
            {{ currentItem.classInName }}
          </el-descriptions-item>
        </el-descriptions>
        <bpmn-table
            :data="currentItem.argument"
            :max-height="395">
          <bpmn-column
              prop="paraDesc"
              label="参数说明"
              align="left"
              width="100">
          </bpmn-column>
          <bpmn-column
              prop="value"
              label="参数值"
              width="450"
              align="left">
            <template v-slot="scope">
              <div style="display: flex;align-items: center;">
                <el-select v-model="scope.row.valueType" style="width: 120px;max-width: 120px;" @change="onselect($event, scope)">
                  <el-option  style="width: 120px;" v-for="(item, idx) in fieldTypeList" :key="idx" :value="item.key" :label="item.value" />
                </el-select>
                <input type="text" placeholder=""  v-model="scope.row.value"/>
                <op-ver-tree
                    :current-item="currentItem"
                    :form-key="formKey"
                    ref="opVerTree"
                    @node-click="(node, str) => varTreeOnConfirm(node, str, scope.$index,)"
                    v-if="scope.row.valueType===2" />
              </div>
            </template>
          </bpmn-column>
          <bpmn-column
              prop="paraName"
              label="名称"
              width="80">
          </bpmn-column>
          <bpmn-column
              prop="paraType"
              label="参数类型"
              align="center"
              width="120">
          </bpmn-column>
        </bpmn-table>
        <div class="footer">
          <el-button type="primary" size="small" @click="handleDialogSure">确 定</el-button>
          <el-button type="primary" size="small" @click="testScript">脚本测试</el-button>
          <el-button size="small" @click="handleDialogCancel">取 消</el-button>
        </div>
        <el-form>
          <el-form-item label="脚本测试结果：" v-if="testScriptResult!==''">
          <el-input
            v-model="testScriptResult"
            :disabled="true"
            type="textarea"
            :rows="5"
          />
          </el-form-item>
        </el-form>
      </el-main>
    </el-container>
  </el-dialog>
</template>

<script>
import merge from 'lodash/merge';
import bpmnInject from '@/components/mixins/bpmnInject';
import { DefineConfig } from '../../../api';
import OpVerTree from '../../common/OpVerTree';

const USER_SCRIPT = 'USER_SCRIPT'; // 查询用户脚本
const COND_SCRIPT = 'COND_SCRIPT'; // 查询条件脚本

const categoryArray = [
  { value: 'UC_OPPEIN', text: '组织架构' },
  { value: 'UC_AGENT', text: '经销商管理' },
  { value: 'FLOW', text: '流程相关' },
  { value: 'CUSTOM', text: '业务定制' },
]

export default {
  name: 'FlowHrScriptSelectorDialog',
  components: { OpVerTree },
  mixins: [bpmnInject],
  props: {
    elementId: String,
    userType: String,
  },
  data() {
    return {
      title: '人员脚本选择',
      dialogVisible: false,
      tableData: [],
      currentPage: 1,
      pageNo: 1,
      pageSize: 100,
      total: 0,
      currentItem: null,
      valueType: 1,
      fieldTypeList: [{ key: 1, value: '固定值' }, { key: 2, value: '变量' }],
      varTree: null,
      defaultProps: {
        children: 'children',
        label: 'desc',
      },
      prevCalcData: [],
      scriptSelected: "",
      categoryArray,
      testScriptResult:''
    };
  },
  methods: {
    categoryFilters(value, row, column) {
      return row.category === value;
    },
    showDialog(param) {
      this.prevCalcData = param?.calc || [];
      this.dialogVisible = true;
      this.pageFindMultiScript();
    },
    varTreeOnConfirm(node, str, $index) {
       // 只允许选择表单字段
      if (!["root", "table"].includes(node.nodeType)) {
        if(!this.currentItem.argument[$index].value) {
          this.currentItem.argument[$index].value = ""
        }
        this.currentItem.argument[$index].value += str
        this.$forceUpdate();
      }
    },
    async pageFindMultiScript() {
      const { data, status } = await this.$request().get(DefineConfig.pageFindMultiScript, {
        pageNo: this.pageNo,
        pageSize: this.pageSize,
        type: USER_SCRIPT,
      });
      if (status && data) {
        const {
          records, total, size, current,
        } = data;
        this.tableData = records.map(item => {
          item.categoryName = categoryArray.find(i => i.value === item.category)? categoryArray.find(i => i.value === item.category).text : ""
          return item
        });
        // 初始化选项
        if (this.prevCalcData && this.prevCalcData.methodName) {
          const prevCalcData = JSON.parse(JSON.stringify(this.prevCalcData))
          this.currentItem = prevCalcData
          this.scriptSelected = this.currentItem.methodName
        }
      }
    },
    handleDialogSure() {
      if (!this.currentItem) {
        return this.__Warning('至少选择一项！');
      }
      const argumentList = this.currentItem.argument.filter((item) => item.value !== '') || [];
      if (!argumentList || !argumentList.length) {
        return this.__Warning('变量值不能为空！');
      }
      this.currentItem.desc = `【${this.currentItem.methodDesc}】参数：${argumentList.map((item) => item.paraDesc).join('、')}`;
      this.$emit('scriptSelectorConfirm', this.currentItem);
      this.dialogVisible = false;
    },
    // 测试脚本
    testScript() {
      let methodsParams=[]
      if(this.currentItem.argument.some(item=>item.valueType===2)){
        this.__Warning('变量不支持脚本测试')
        return false
      }
      let script =
        "" +
        this.currentItem.classInName +
        "." +
        this.currentItem.methodName 
      this.currentItem.argument.forEach(item =>{
        if(item.value) {
          if(item.value.indexOf('"') > -1 || item.value.indexOf("'") > -1) {
            methodsParams.push(item.value)
          }else {
            methodsParams.push(JSON.stringify(item.value))
          }
        }
      })
      script+="(" + methodsParams.join(',') + ")"
      const loading = this.$loading();
      const { status, data } =  this.$request()
        .post(DefineConfig.testScript, {
          script: script
        }).then((res) => {
          if(res.status) {
            this.testScriptResult = JSON.stringify(res.data)
          }
          return res
        })
        .finally(() => loading.close());
    },
    handleDialogCancel() {
      this.dialogVisible = false;
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.pageFindMultiScript();
    },
    handleCurrentChange(val) {
      this.pageNo = val;
      this.pageFindMultiScript();
    },
    onselect(val, { row, $index }) {
      this.currentItem.argument[$index].valueType = row.valueType;
      this.$forceUpdate();
    },
    handleSelectChange(val) {
      const _val = JSON.parse(JSON.stringify(val))
      _val.argument = JSON.parse(_val.argument)
      this.currentItem = _val
      this.scriptSelected = _val.methodName
      this.testScriptResult = ""
    },
  },
};
</script>

<style lang="scss" scoped>
.flow-script-user{
  ::v-deep .el-input--suffix .el-input__inner{
    width: 100px;
  }
  input{
    height: 40px;
    border-radius: 6px;
    border: solid 1px #ededed;
    padding: 10px;
    width: 100%;
    font-size: 14px;
    color: #333;
    margin: 0 10px;
  }
  input:focus{
    outline: none;
    background: #ededed;
  }
  .footer{
    height: 60px;
    line-height: 60px;
    text-align: right;
    padding-right: 10px;
  }

  ::v-deep{
   .el-aside .el-table__row {
    cursor: pointer;
    }
    .el-textarea.is-disabled .el-textarea__inner {
      color: rgb(96, 98, 102);
    }
  }
}
</style>
