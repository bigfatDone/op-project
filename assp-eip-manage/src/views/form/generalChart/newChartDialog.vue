<template>
  <div>
    <el-form
      ref="addForm"
      :style="isDialog ? 'width:1040px;height:500px;' : 'width:1040px;'"
      :model="tableList"
      :inline="true"
      data-vv-scope="editChartMsg"
    >
      <ht-form-item label="名称" label-width="130px">
        <ht-input
          v-model="tableList.name"
          class="ht"
          placeholder="请输入名称"
          autocomplete="off"
          validate="required"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="别名" label-width="130px">
        <ht-input
          v-model="tableList.alias"
          class="ht"
          v-pinyin="tableList.name"
          placeholder="请输入别名"
          autocomplete="off"
          validate="required"
          :disabled="tableList.id ? true : false"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="是否可选" label-width="130px">
        <div class="ht">
          <el-switch
            v-model="tableList.optional"
            :active-value="1"
            :inactive-value="0"
          />
        </div>
      </ht-form-item>
      <ht-form-item label="是否显示序号" label-width="130px">
        <div class="ht">
          <el-switch
            v-model="tableList.displaySerialNumber"
            :active-value="1"
            :inactive-value="0"
          />
        </div>
      </ht-form-item>
      <ht-form-item label="报表分类" label-width="130px">
        <eip-sys-type-selector
          class="ht"
          placeholder="请选择分类"
          cat-id="13"
          v-model="tableList.categoryName"
          :sys-type-id.sync="tableList.categoryId"
          :validate="{ required: true }"
        />
      </ht-form-item>
      <ht-form-item label="数据源" label-width="130px">
        <ht-radio
          v-model="tableList.dataSource"
          class="ht"
          :options="dataSources"
          :disabled="tableList.id ? true : false"
        />
      </ht-form-item>
      <ht-form-item label="查询方式" label-width="130px">
        <ht-select
          class="ht"
          v-model="tableList.queryMethod"
          :options="queryMethods"
          :disabled="
            tableList.dataSource == 'external' || tableList.id ? true : false
          "
        />
      </ht-form-item>
      <ht-form-item
        label="查询表"
        label-width="130px"
        key="table"
        v-if="tableList.queryMethod == 'table' && !tableList.id"
      >
        <div class="ht">
          <ht-input v-model="objName" placeholder="请输入表名称"></ht-input
          >&nbsp;&nbsp;
          <el-button type="primary" @click="getByDsObjectName">查 询</el-button>
        </div>
      </ht-form-item>
      <ht-form-item
        label="选择表或视图"
        label-width="130px"
        key="table1"
        v-if="tableList.queryMethod == 'table'"
      >
        <ht-select
          class="ht"
          v-show="true"
          v-model="tableList.table"
          :options="tableOrViewList"
          :remote-method="getByDsObjectName"
          :props="{ key: 'name', value: 'comment' }"
          validate="required"
        />
      </ht-form-item>
      <ht-form-item
        label="sql语句"
        label-width="130px"
        key="sql"
        v-if="tableList.queryMethod == 'sql'"
      >
        <ht-input
          type="textarea"
          style="width: 700px"
          v-model="tableList.sql"
          :autosize="{ minRows: 10, maxRows: 10 }"
          @change="isCheckSql = false"
          validate="required"
        />&nbsp;&nbsp;
        <el-button type="primary" @click="checkSql">验证SQL</el-button>
      </ht-form-item>
      <ht-form-item
        label="建基础表"
        label-width="130px"
        key="baseTable"
        v-if="['flow', 'form'].includes(tableList.queryMethod)"
      >
        <ht-input
          v-model="tableList.baseTable"
          class="ht"
          validate="required"
        ></ht-input>
      </ht-form-item>
      <ht-form-item
        label="选择表单"
        label-width="130px"
        key="form"
        v-if="tableList.queryMethod == 'form'"
      >
        <ht-input
          v-model="tableList.formName"
          class="ht"
          placeholder="点击右侧按钮选择表单"
          readonly
          validate="required"
        ></ht-input
        >&nbsp;&nbsp;
        <el-button type="primary" @click="selectForm">选择表单</el-button>
      </ht-form-item>
      <ht-form-item
        label="表单key"
        label-width="130px"
        key="form1"
        v-if="tableList.queryMethod == 'form'"
      >
        {{ tableList.formKey }}
      </ht-form-item>
      <ht-form-item
        label="选择流程"
        label-width="130px"
        key="defName"
        v-if="tableList.queryMethod == 'flow'"
      >
        <ht-input
          v-model="tableList.defName"
          class="ht"
          placeholder="点击右侧按钮选择流程"
          readonly
        ></ht-input
        >&nbsp;&nbsp;
        <el-button type="primary" size="mini" @click="showFlowDialog()"
          >选择流程</el-button
        >
      </ht-form-item>
      <ht-form-item
        label="流程key"
        label-width="130px"
        key="defKey"
        v-if="tableList.queryMethod == 'flow'"
      >
        {{ tableList.defKey }}
      </ht-form-item>
      <ht-form-item
        label="请求类型"
        label-width="130px"
        key="interface"
        v-if="tableList.queryMethod == 'interface'"
      >
        <el-radio-group
          @change="chargePostGet(tableList)"
          v-model="tableList.requestType"
          class="ht"
        >
          <el-radio label="POST">POST(通用)</el-radio>
          <el-radio label="POST1">POST</el-radio>
          <el-radio label="GET">GET</el-radio>
        </el-radio-group>
      </ht-form-item>
      <ht-form-item
        label="请求地址"
        label-width="130px"
        key="interface1"
        v-if="tableList.queryMethod == 'interface'"
      >
        <ht-input
          v-model="tableList.url"
          class="ht"
          placeholder="请输入请求地址"
          autocomplete="off"
          validate="required"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="分页" label-width="130px">
        <ht-radio
          v-model="tableList.needPage"
          class="ht"
          :options="[
            { key: 1, value: '是' },
            { key: 0, value: '否' }
          ]"
        />
      </ht-form-item>
      <ht-form-item
        label="默认分页大小"
        label-width="130px"
        key="needPage"
        v-if="tableList.needPage"
      >
        <ht-select
          class="ht"
          v-model="tableList.pageSize"
          :options="[
            { key: 10, value: 10 },
            { key: 20, value: 20 },
            { key: 50, value: 50 },
            { key: 100, value: 100 },
            { key: 200, value: 200 }
          ]"
        />
      </ht-form-item>
      <ht-form-item
        label="页号(key)"
        label-width="130px"
        key="interface2"
        v-if="isShowPageAttr"
      >
        <ht-input
          v-model="tableList.pageKey"
          class="ht"
          placeholder="请输入页号(key)"
          autocomplete="off"
          validate="required"
        ></ht-input>
      </ht-form-item>
      <ht-form-item
        label="分页大小(key)"
        label-width="130px"
        key="interface3"
        v-if="isShowPageAttr"
      >
        <ht-input
          v-model="tableList.pageSizeKey"
          class="ht"
          placeholder="请输入分页大小(key)"
          autocomplete="off"
          validate="required"
        ></ht-input>
      </ht-form-item>
      <ht-form-item
        label="总条数(key)"
        label-width="130px"
        key="interface4"
        v-if="isShowPageAttr"
      >
        <ht-input
          v-model="tableList.totalKey"
          class="ht"
          placeholder="请输入总条数(key)"
          autocomplete="off"
          validate="required"
        ></ht-input>
      </ht-form-item>
      <ht-form-item
        label="列表(key)"
        label-width="130px"
        key="interface5"
        v-if="isShowPageAttr"
      >
        <ht-input
          v-model="tableList.listKey"
          class="ht"
          placeholder="请输入列表(key)"
          autocomplete="off"
          validate="required"
        ></ht-input>
      </ht-form-item>
      <ht-form-item
        label="表单前置脚本"
        label-width="130px"
        key="customScript"
        v-if="tableList.id"
      >
        <el-button type="primary" size="mini" @click="customScriptDialog()"
          >设置前置脚本</el-button
        >
      </ht-form-item>
    </el-form>
    <div
      slot="footer"
      class="dialog-footer"
      style="margin-right: 30px; text-align: right"
      v-if="isDialog"
    >
      <ht-save-button scope-name="editChartMsg" @before-save-data="handleUpdate"
        >保 存</ht-save-button
      >
      <el-button @click="handleClose">取 消</el-button>
    </div>
    <EipFormDialog
      ref="eipFormDialog"
      :single="true"
      @onConfirm="dialogConfirm"
      appendToBody
      :searchType="0"
    />
    <eip-flow-dialog
      ref="eipFlowDialog"
      :single="true"
      @onConfirm="eipFlowDialogOnConfirm"
      append-to-body
    />
    <custom-script
      ref="customScript"
      id="scriptTextarea"
      :updateData="updateScriptData"
      isDialog
    />
  </div>
</template>
<script>
import req from "@/request.js";
import form from "@/api/form.js";
import EipFormDialog from "@/components/dialog/EipFormDialog.vue";
import eipFlowDialog from "@/components/dialog/EipFlowDialog.vue";
const CustomScript = () => import("@/components/common/CustomScript");
const EipSysTypeSelector = () =>
  import("@/components/selector/EipSysTypeSelector.vue");
import utils from "@/utils.js";
var oriData = {
  name: "",
  alias: "",
  optional: 0,
  displaySerialNumber: 1,
  categoryName: "",
  categoryId: "",
  dataSource: "local",
  queryMethod: "table",
  table: "",
  sql: "",
  formKey: "",
  formName: "",
  defKey: "",
  defName: "",
  requestType: "POST",
  url: "",
  needPage: 1,
  pageSize: 20,
  pageKey: "page",
  pageSizeKey: "pageSize",
  totalKey: "total",
  listKey: "rows"
};
export default {
  props: {
    dataSource: Array,
    queryMethodList: Array,
    dataSourceList: Object,
    closeDialog: Function,
    chargePostGet: Function,
    isDialog: {
      type: Boolean,
      default: false
    }
  },
  components: {
    CustomScript,
    EipFormDialog,
    EipSysTypeSelector,
    eipFlowDialog
  },
  computed: {
    dataSources() {
      return this.formartList(this.dataSource);
    },
    queryMethods() {
      return this.formartList(this.queryMethodList);
    },
    isShowPageAttr() {
      return (
        this.tableList.needPage && this.tableList.queryMethod == "interface"
      );
    }
  },
  data() {
    var tableList = utils.deepClone(oriData);
    const initAttrList = [
      "name",
      "alias",
      "categoryName",
      "categoryId",
      "optional",
      "displaySerialNumber",
      "dataSource",
      "queryMethod",
      "needPage",
      "pageSize"
    ];
    const subAttrList = {
      table: ["table"],
      form: ["formName", "formKey"],
      sql: ["sql"],
      interface: [
        "url",
        "requestType",
        "pageKey",
        "pageSizeKey",
        "totalKey",
        "listKey"
      ],
      flow: ["defKey", "defName"]
    };
    return {
      tableList: tableList,
      objName: "",
      tableOrViewList: [],
      isCheckSql: false,
      formDialogVisible: false,
      initAttrList: initAttrList,
      subAttrList: subAttrList
    };
  },
  watch: {
    "tableList.dataSource": {
      handler(val) {
        console.log(val);
        if (val == "external") {
          this.tableList.queryMethod = "interface";
        }
      },
      deep: true
    }
  },
  mounted() {
    if (this.dataSourceList) this.initData(this.dataSourceList);
  },
  methods: {
    initData(dataSourceList) {
      var tableList = this.tableList;
      this.initAttrList.forEach(item => {
        tableList[item] = dataSourceList[item];
      });
      var dataConfigure = dataSourceList.dataConfigure
        ? JSON.parse(dataSourceList.dataConfigure)
        : {};
      var subAttrs = this.subAttrList[dataSourceList.queryMethod] || [];
      subAttrs.push("script");
      subAttrs.forEach(item => {
        tableList[item] = dataConfigure[item] || "";
      });
      if (!this.isDialog) {
        tableList.id = dataSourceList.id;
        tableList.selectDisplayField = dataSourceList.selectDisplayField;
        this.chargePostGet(tableList);
      }
      this.tableList = tableList;
    },
    //查询数据源表或视图
    getByDsObjectName() {
      if (!this.objName) {
        this.$message.warning("请输入表名称");
        return;
      }
      const this_ = this;
      req
        .post(window.context.form + "/form/customQuery/v1/getByDsObjectName", {
          dsalias: this.tableList.dataSource == "local" ? "LOCAL" : "",
          isTable: 1,
          objName: this.objName
        })
        .then(function (data) {
          this_.tableOrViewList = []; //每次查询前先设置为空
          if (!data || data.data.length == 0) {
            this_.$message.warning("该数据源中未查询到表");
            return;
          }
          this_.$message.success("查询成功");
          for (let i = 0; i < data.data.length; i++) {
            data.data[i].comment =
              data.data[i].name + "(" + data.data[i].comment + ")";
            this_.tableOrViewList.push(data.data[i]);
          }
          //选择表默认选择第一个
          this_.tableList.table = this_.tableOrViewList[0].name;
        });
    },
    checkSql() {
      if (!this.tableList.sql) {
        this.$message.warning("请输入sql语句");
        return;
      }
      let param = {
        sql: this.tableList.sql,
        dsName: this.tableList.dataSource == "local" ? "LOCAL" : ""
      };
      form.checkSql(param).then(response => {
        if (response.state) {
          this.$message({ type: "success", message: response.message });
          this.isCheckSql = true;
        }
      });
    },
    selectForm() {
      this.$refs.eipFormDialog.showDialog();
    },
    dialogConfirm(data) {
      if (data && data.length > 0) {
        data = data[0];
        this.tableList.formKey = data.formKey;
        this.tableList.formName = data.name;
        this.formDialogVisible = false;
      }
    },
    //显示流程选择器
    showFlowDialog() {
      this.$refs.eipFlowDialog.showDialog();
    },
    customScriptDialog() {
      this.$refs.customScript.openDialog(this.tableList.script);
    },
    updateScriptData(script) {
      this.tableList.script = script;
    },
    //回填绑定流程
    eipFlowDialogOnConfirm(selection) {
      if (!selection || selection.length == 0) {
        this.tableList.defKey = "";
        this.tableList.defName = "";
      } else {
        this.tableList.defKey = selection[0].defKey;
        this.tableList.defName = selection[0].name;
      }
    },
    formartList(list) {
      return list.map(item => {
        return { key: item.value, value: item.text };
      });
    },
    getUpdateData() {
      var updateData = {};
      const tableList = this.tableList;
      this.initAttrList.forEach(item => {
        updateData[item] = tableList[item];
      });
      if (!this.isDialog) updateData.id = tableList.id;
      var dataConfigure = {};
      var subAttrs = this.subAttrList[tableList.queryMethod] || [];
      subAttrs.push("script");
      subAttrs.forEach(item => {
        dataConfigure[item] = tableList[item] || "";
      });
      updateData.dataConfigure = JSON.stringify(dataConfigure);
      return updateData;
    },
    handleUpdate() {
      form.saveGeneralReport(this.getUpdateData()).then(response => {
        console.log(response);
        if (response && response.status) {
          this.$message({
            message: response.message || "操作成功",
            showClose: true,
            type: "success"
          });
          this.closeDialog(1, response.tid);
        } else {
          this.$message({
            message: response.message || "操作失败",
            showClose: true,
            type: "error"
          });
        }
      });
    },
    handleClose() {
      this.closeDialog();
    }
  }
};
</script>
<style lang="scss" scoped>
.ht {
  width: 320px;
}
</style>
