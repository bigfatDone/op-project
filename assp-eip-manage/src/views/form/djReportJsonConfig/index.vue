<template>
  <div class="fullheight">
    <ht-table
      ref="identityTable"
      @load="loadData"
      :data="data"
      :pageResult="pageResult"
      :selection="true"
      quick-search-props="name,alias"
      :show-export="false"
      :defaultQuerys="defaultQuerys"
    >
      <template v-slot:toolbar>
        <el-form
          class="search-panel"
          :inline="true"
          label-position="right"
          size="small"
        >
          <el-form-item label="事业部">
            <ht-select
              v-model="businessOnlineId"
              style="width:200px;"
              :options="marketClassify"
              :props="{ key: 'businessLineId', value: 'businessLine' }"
              placeholder="全部事业部"
              @change="clickClassify"
              clearable
            />
          </el-form-item>
          <el-form-item label="点将类型">
            <ht-select
              v-model="djType"
              style="width:150px;"
              :options="djsTypeSelect"
              :props="{ key: 'djType', value: 'djTypeName' }"
              placeholder="全部点将类型"
              clearable
            />
          </el-form-item>
        </el-form>
        <el-button-group style="margin-left: 30px;">
          <el-button
            icon="el-icon-plus"
            @click="handleCommand({ command: 'add' })"
            >添加</el-button
          >
          <el-button @click="handleCommand({ command: 'import' })"
            >导入</el-button
          >
          <input
            type="file"
            accept="zip"
            name="file"
            v-show="false"
            ref="fileToUpload"
            @change="fileSelected"
          />
          <el-button @click="handleCommand({ command: 'export' })"
            >导出</el-button
          >
          <ht-delete-button
            :url="identityDeleteUrl"
            :htTable="$refs.identityTable"
            >删除</ht-delete-button
          >
        </el-button-group>
      </template>
      <template>
        <ht-table-column type="index" width="50" align="center" label="序号" />
        <ht-table-column
          prop="flowDefName"
          label="流程定义名称"
          width="300"
          :sortable="true"
          :show-overflow-tooltip="true"
        >
          <template v-slot="{ row }">
            <el-link
              @click="handleCommand({ row: row, command: 'edit' })"
              type="primary"
              >{{ row.flowDefName }}</el-link
            >
          </template>
        </ht-table-column>
        <ht-table-column prop="flowDefKey" label="流程定义KEY" sortable />
        <ht-table-column prop="businessOnline" label="事业部" sortable />
        <ht-table-column prop="djType" label="点将类型" sortable>
          <template v-slot="{ row }">
            {{ djTypes[row.djType] }}
          </template>
        </ht-table-column>
        <ht-table-column prop="djType" label="点将类型KEY" sortable />
      </template>
    </ht-table>

    <el-dialog
      width="50%"
      top="10vh"
      :title="identiyType"
      :visible="dialogVisible"
      :before-close="handleClose"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        v-model="identity"
        label-position="right"
        data-vv-scope="editIdentityForm"
      >
        <el-row>
          <el-col :span="12">
            <ht-form-item label="事业部" label-width="200px">
              <ht-select
                v-model="identity.businessOnline"
                :validate="{ required: true }"
                :options="marketClassify"
                :props="{ key: 'businessLineId', value: 'businessLine' }"
                placeholder="事业部"
                @change="formClickClassify"
                clearable
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="事业部编码"
              prop="alias"
              label-width="200px"
              class="identity-item-bottom"
            >
              {{ identity.businessOnlineId }}
            </ht-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <ht-form-item label="点将类型" label-width="200px">
              <ht-select
                v-model="identity.djType"
                :options="djsTypeSelect"
                :validate="{ required: true }"
                :props="{ key: 'djType', value: 'djTypeName' }"
                placeholder="点将类型"
                @change="formClickDjType"
                clearable
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="点将类型KEY"
              label-width="200px"
              class="identity-item-bottom"
              >{{ identity.djType }}
            </ht-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <ht-form-item
              label="流程定义KEY"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-select
                v-model="identity.flowDefKey"
                :options="flowDefList"
                :validate="{ required: true }"
                :props="{ key: 'flowDefKey', value: 'flowDefName' }"
                placeholder="流程定义KEY"
                @change="formClickFlowKey"
                clearable
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="流程定义名称"
              label-width="200px"
              class="identity-item-bottom"
            >
              {{ identity.flowDefName }}
            </ht-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <ht-form-item
              label="字段集合"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                v-model="identity.fields"
                placeholder="字段集合"
                clearable
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="表名集合"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                v-model="identity.tables"
                placeholder="表名集合"
                clearable
              />
            </ht-form-item>
          </el-col>
        </el-row>
        <ht-form-item
          label="配置JSON"
          label-width="100px"
          class="identity-item-bottom"
        >
          <div style="height: 50vh" v-if="identiyType === 'add'">
            <MonacoEditor
              language="javascript"
              v-model="identity.configJson"
              ref="codeEditor"
            ></MonacoEditor>
          </div>
          <div v-else>
            <el-input
              v-if="!editJson"
              readonly
              type="textarea"
              :rows="10"
              v-model="identity.configJson"
            />
            <el-button v-if="!editJson" @click="editJson = true"
              >编辑</el-button
            >
            <div style="height: 50vh" v-if="editJson">
              <MonacoEditor
                language="javascript"
                v-model="identity.configJson"
                ref="codeEditor"
              ></MonacoEditor>
            </div>
          </div>
        </ht-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <ht-submit-button
          :url="saveIdentityUrl()"
          :model="identity"
          :request-method="requestMethod"
          scope-name="editIdentityForm"
          @after-save-data="afterSaveData"
          >{{ $t("eip.common.save") }}</ht-submit-button
        >
        <el-button @click="dialogCancle('dialogVisible')">{{
          $t("eip.common.cancel")
        }}</el-button>
      </div>
    </el-dialog>
    <!-- 加载数据 用作编辑流水号和查看流水号-->
    <ht-load-data
      :url="loadDataUrl"
      context="portal"
      @after-load-data="afterLoadData"
    ></ht-load-data>
    <eip-flow-dialog
      ref="eipFlowDialog"
      @onConfirm="setFlowDef"
      append-to-body
      single
    />
  </div>
</template>
<script>
import req from "@/request.js";
const eipFlowDialog = () => import("@/components/dialog/EipFlowDialog.vue");
import MonacoEditor from "@/components/common/MonocoEditor";
import { saveAs } from "file-saver";
export default {
  name: "meta-identity",
  components: {
    eipFlowDialog,
    MonacoEditor
  },
  data() {
    return {
      portal: req.getContext().portal,
      identiyType: "",
      loadDataUrl: "",
      dialogVisible: false,
      cateDialogVisible: false,
      data: [],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      identity: {
        configJson: ""
      },
      configJson: "",
      genTypes: [
        { key: 1, value: "每天生成 " },
        { key: 0, value: "递增" }
      ],
      flowInputType: 0,
      djTypes: {},
      agentSkillsData: [],
      djType: null,
      businessOnlineId: null,
      angentType: null,
      angentList: [
        { value: "oppein", name: "集团入口" },
        { value: "agent", name: "经销商入口" }
      ],
      djsTypeSelect: [],
      marketClassify: [],
      isChangeQuery: false,
      editJson: false,
      flowList: [],
      flowDefList: []
    };
  },
  watch: {
    defaultQuerys() {
      this.isChangeQuery = true;
      this.$nextTick(() => {
        this.$refs.identityTable.load();
      });
    },
    dialogVisible() {
      if (!this.dialogVisible) {
        // this.identity.configJson = "";
        this.editJson = false;
      }
    }
  },
  computed: {
    defaultQuerys: function() {
      var query = [];
      let queryAttr = {
        group: "defaultQueryGroup",
        operation: "EQUAL",
        relation: "AND"
      };
      if (this.djType) {
        query.push({
          property: "djType",
          value: this.djType,
          ...queryAttr
        });
      }
      if (this.businessOnlineId) {
        query.push({
          property: "businessOnlineId",
          value: this.businessOnlineId,
          ...queryAttr
        });
      }
      if (this.angentType) {
        query.push({
          property: "flowType",
          value: this.angentType,
          ...queryAttr
        });
      }
      return query;
    },
    requestMethod: function() {
      return "POST";
    },
    identityDeleteUrl: function() {
      return window.context.portal + "/assp/djReportJson/v1/remove";
    }
  },
  async created() {
    this.$store.dispatch("menu/actionLoadBpmDic").then(async res => {
      let selectlist = res["djlx"] || [];
      selectlist.forEach(item => {
        this.djTypes[item.key] = item.name;
      });
      await this.getFlowList();
      this.getSelectList();
    });
  },
  methods: {
    getFlowList() {
      return new Promise(resolve => {
        req.post("${portal}/flow/def/v1/listJson").then(res => {
          if (res.status) {
            this.flowList = res.data.rows;
            resolve(true);
          }
        });
      });
    },
    getFlowName(code) {
      const flowObj = this.flowList.find(x => x.defKey === code);
      return flowObj && flowObj.name;
    },
    getSelectList(isAdd) {
      req.post("${portal}/assp/flowSelect/v1/listJson").then(res => {
        if (res.data && res.status) {
          this.marketClassify = [];
          res.data.rows.forEach(item => {
            if (
              !this.marketClassify.find(
                x => x.businessLineId === item.businessOnlineId
              )
            ) {
              this.marketClassify.push({
                businessLineId: item.businessOnlineId,
                businessLine: item.businessOnline,
                belongMarketClassify: item.businessOnlineId,
                name: item.businessOnline,
                djTypeList: []
              });
            }
          });
          res.data.rows.forEach(item => {
            this.marketClassify.forEach(classify => {
              if (item.businessOnlineId === classify.businessLineId) {
                if (!classify.djTypeList.find(x => x.djType === item.djType)) {
                  classify.djTypeList.push({
                    businessLineId: item.businessOnlineId,
                    businessLine: item.businessOnline,
                    djType: item.djType,
                    djTypeName: this.djTypes[item.djType] || item.djType,
                    flowList: []
                  });
                }
              }
            });
          });
          res.data.rows.forEach(item => {
            this.marketClassify.forEach(classify => {
              classify.djTypeList.forEach(djType => {
                if (
                  item.businessOnlineId === classify.businessLineId &&
                  item.djType === djType.djType &&
                  !djType.flowList.find(x => x.flowDefKey === item.flowDefKey)
                ) {
                  djType.flowList.push({
                    businessLineId: item.businessOnlineId,
                    businessLine: item.businessOnline,
                    djType: item.djType,
                    djTypeName: this.djTypes[item.djType] || item.djType,
                    flowDefKey: item.flowDefKey,
                    flowDefName: this.getFlowName(item.flowDefKey)
                  });
                }
              });
            });
          });
        }
      });
    },
    formClickClassify(businessLineId) {
      this.identity.businessOnlineId = businessLineId;
      this.identity.djType = "";
      this.identity.flowDefName = "";
      this.identity.flowDefKey = "";
      this.djsTypeSelect = [];
      if (businessLineId) {
        const businessLineObj = this.marketClassify.find(
          x => x.businessLineId === businessLineId
        );
        this.djsTypeSelect = businessLineObj.djTypeList;
      }
    },
    formClickDjType(djType) {
      this.identity.djType = djType;
      this.flowDefList = [];
      this.identity.flowDefName = "";
      this.identity.flowDefKey = "";
      if (djType) {
        const djTypeObj = this.djsTypeSelect.find(x => x.djType === djType);
        this.flowDefList = djTypeObj.flowList;
        if (this.flowDefList.length === 1) {
          this.identity.flowDefName = this.flowDefList[0].flowDefName;
          this.identity.flowDefKey = this.flowDefList[0].flowDefKey;
        }
      }
    },
    formClickFlowKey(flowKey) {
      this.identity.flowDefKey = flowKey;
      this.identity.flowDefName = "";
      if (flowKey) {
        const flowObj = this.flowDefList.find(x => x.flowDefKey === flowKey);
        this.identity.flowDefName = flowObj.flowDefName;
      }
    },
    clickClassify(businessLineId) {
      if (businessLineId)
        for (let i = 0; i < this.marketClassify.length; i++) {
          if (businessLineId == this.marketClassify[i]["businessLineId"]) {
            this.djsTypeSelect = this.marketClassify[i]["djTypeList"] || [];
            this.djType = "";
            return;
          }
        }
      this.djType = "";
      this.djsTypeSelect = [];
    },
    saveIdentityUrl: function() {
      return window.context.portal + "/assp/djReportJson/v1/save";
    },
    afterSaveData() {
      this.dialogVisible = false;
      this.$refs.identityTable.load();
    },
    afterLoadData(data) {
      if (this.dialogVisible) {
        this.identity = Object.assign({}, data.data);
        this.formClickClassify(data.data.businessOnlineId);
        this.formClickDjType(data.data.djType);
        this.formClickFlowKey(data.data.flowDefKey);
        setTimeout(() => {
          this.$validator.validateAll("editIdentityForm");
        });
      }
    },
    dialogCancle(dialogVisible) {
      this.loadDataUrl = "";
      this[dialogVisible] = false;
    },
    handleClose() {
      this.loadDataUrl = "";
      this.dialogVisible = false;
    },
    changeFlowDef(type) {
      this.flowInputType = type;
      this.$refs.eipFlowDialog.showDialog();
    },
    setFlowDef(flowData) {
      if (flowData && flowData[0]) {
        this.identity.flowDefKey = flowData[0].defKey;
        this.identity.flowDefName = flowData[0].name;
        if (this.flowInputType == 1) {
          this.$refs.flowKey.newValidate = true;
        } else {
          this.$refs.flowName.newValidate = true;
        }
      }
    },
    showDialog(row) {
      this.dialogVisible = true;
      if (row) {
        this.loadDataUrl = `/assp/djReportJson/v1/getJson?id=${row.id}`;
      }
    },
    handleNodeClick(node) {},
    loadData(param, cb) {
      req
        .post(this.portal + "/assp/djReportJson/v1/listJson", param)
        .then(response => {
          this.data = response.data.data.rows;
          this.pageResult = {
            page: response.data.data.page,
            pageSize: response.data.data.pageSize,
            total: response.data.data.total
          };
          this.isChangeQuery
            ? (this.isChangeQuery = false)
            : this.getSelectList(1);
        })
        .finally(() => cb());
    },
    handleExport() {
      if (!this.$refs.identityTable.selection.length) {
        this.$message("请选择导出数据");
        return;
      }
      const selectId = [];
      this.$refs.identityTable.selection.forEach(item => {
        selectId.push(item.id);
      });
      const ajaxParams = {
        querys: [
          {
            group: "main",
            operation: "IN",
            property: "id",
            relation: "AND",
            value: selectId
          }
        ]
      };
      req
        .post(
          this.portal + "/assp/djReportJson/v1/export",
          ajaxParams,
          {},
          "blob"
        )
        .then(res => {
          if (res.status === 200) {
            saveAs(
              new Blob([res.data], { type: "application/vnd.ms-excel" }),
              "服务统计报表.xlsx"
            );
          }
        });
    },
    handleImport() {
      this.$refs.fileToUpload.value = "";
      this.$refs.fileToUpload.click();
    },
    fileSelected() {
      const file = this.$refs.fileToUpload.files[0];
      const array = file.name.split(".");
      const ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      let url = `${window.context.portal}/assp/djReportJson/v1/import`;
      let formData = new FormData();
      formData.append("file", file);
      req.post(url, formData, null, "multipart/form-data").then(res => {
        if (res.status) {
          this.$message.success("导入成功");
          this.$refs.identityTable.load();
        }
      });
    },
    handleCommand(params) {
      switch (params.command) {
        case "edit":
          this.identiyType = "edit";
          this.showDialog(params.row);
          break;
        case "add":
          this.identity = {
            businessOnlineId: "",
            businessOnline: "",
            djType: "",
            flowDefKey: "",
            flowDefName: "",
            configJson: ""
          };
          this.identiyType = "add";
          this.showDialog();
          break;
        case "export":
          this.handleExport();
          break;
        case "import":
          this.handleImport();
          break;
        default:
          break;
      }
    }
  }
};
</script>
<style scoped>
ul {
  padding: 0px;
  margin: 0px;
}

li {
  list-style-type: none;
}
.fullheight ::v-deep .el-form-item__error {
  width: 30px;
  top: 7px;
  left: auto;
  text-align: right;
}
.identity-item-bottom {
  /* margin-bottom: 5px; */
}

.identity-input-width .inputs {
  width: 100%;
}
.toolbar-panel .el-form-item--small.el-form-item {
  margin-bottom: 0;
  margin-right: 20px;
}
</style>
