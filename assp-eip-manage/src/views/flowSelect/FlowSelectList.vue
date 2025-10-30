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
          <el-form-item label="入口类型">
            <ht-select
              v-model="angentType"
              style="width: 150px"
              :options="angentList"
              :props="{ key: 'value', value: 'name' }"
              placeholder="全部点将类型"
              clearable
            />
          </el-form-item>
          <el-form-item label="事业部">
            <ht-select
              v-model="businessOnlineId"
              style="width: 200px"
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
              style="width: 150px"
              :options="djsTypeSelect"
              :props="{ key: 'djType', value: 'djTypeName' }"
              placeholder="全部点将类型"
              clearable
            />
          </el-form-item>
        </el-form>
        <el-button-group style="margin-left: 30px">
          <el-button
            icon="el-icon-plus"
            @click="handleCommand({ command: 'add' })"
            >添加</el-button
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
        <ht-table-column prop="applyMode" label="入口类型" sortable>
          <template v-slot="{ row }">
            <span v-if="row.applyMode == 1" style="color: darkorange"
              >状态机模式</span
            >
            <span v-else style="color: dodgerblue">流程模式</span>
          </template>
        </ht-table-column>
        <ht-table-column prop="flowType" label="入口类型" sortable>
          <template v-slot="{ row }">
            <span v-if="row.flowType == 'agent'" style="color: darkorange"
              >经销商入口</span
            >
            <span v-else style="color: dodgerblue">集团入口</span>
          </template>
        </ht-table-column>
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
      :title="identiyTitle"
      :visible="dialogVisible"
      :before-close="handleClose"
      :close-on-click-modal="false"
      destroy-on-close
    >
      <el-form
        :disabled="identityDisabled"
        v-model="identity"
        label-position="right"
        data-vv-scope="editIdentityForm"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item
              label="入口模式"
              label-width="200px"
              class="identity-item-bottom"
              required
            >
              <ht-radio
                v-model="identity.applyMode"
                :validate="{ required: true }"
                :options="[
                  { value: '状态机模式', key: 1 },
                  { value: '流程模式', key: 2 }
                ]"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="入口类型"
              label-width="200px"
              class="identity-item-bottom"
              required
            >
              <ht-radio
                v-model="identity.flowType"
                :validate="{ required: true }"
                :options="[
                  { value: '经销商入口', key: 'agent' },
                  { value: '集团入口', key: 'oppein' }
                ]"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <ht-form-item
              label="事业部编码"
              prop="businessOnlineId"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                v-model="identity.businessOnlineId"
                :validate="{ required: true }"
                placeholder="事业部编码"
              ></ht-input>
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="事业部"
              prop="alias"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                v-model="identity.businessOnline"
                autocomplete="off"
                :validate="{ required: true }"
                placeholder="事业部"
              ></ht-input>
            </ht-form-item>
          </el-col>
        </el-row>

        <ht-form-item
          label="品牌-品类(code)"
          label-width="200px"
          class="identity-item-bottom"
          v-if="identity.flowType != 'oppein'"
        >
          <eipBrandCategorySelect
            v-model="identity.branchCategory"
            ref="brandSelect"
          />
        </ht-form-item>
        <ht-form-item
          label="开放部门"
          label-width="200px"
          class="identity-item-bottom"
          v-if="identity.flowType == 'oppein'"
        >
          <eip-org-selector
            ref="eipOrgDialog"
            :config="{ id: 'identity.qualifyIds' }"
            v-model="identity.qualifyNames"
            append-to-body
            placeholder="请下选择开放部门，若为空则不限"
            v-form
          />
        </ht-form-item>
        <el-row>
          <el-col :span="12">
            <ht-form-item
              label="点将类型"
              label-width="200px"
              class="identity-item-bottom"
            >
              <eipDicSelector
                permission="w"
                v-model="identity.djType"
                dickey="djlx"
                placeholder="请选择点将类型"
                :validate="{ required: true }"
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

        <el-row v-if="identity.applyMode == 1">
          <el-col :span="12">
            <ht-form-item
              label="应用定义名称"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                ref="flowKey"
                width="100%"
                :validate="{ required: true }"
                v-model="identity.djAppName"
                placeholder="请输入应用定义名称"
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="应用定义KEY"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                ref="flowName"
                width="100%"
                :validate="{ required: true }"
                v-model="identity.djAppKey"
                placeholder="请输入应用定义KEY"
              />
            </ht-form-item>
          </el-col>
        </el-row>
        <el-row v-else>
          <el-col :span="12">
            <ht-form-item
              label="流程定义KEY"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                ref="flowKey"
                width="100%"
                :validate="{ required: true }"
                v-model="identity.flowDefKey"
                placeholder="请输入流程定义KEY"
                @focus="changeFlowDef(1)"
                readonly
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="流程定义名称"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                ref="flowName"
                width="100%"
                :validate="{ required: true }"
                v-model="identity.flowDefName"
                placeholder="请输入流程定义名称"
                @focus="changeFlowDef(2)"
                readonly
              />
            </ht-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <ht-form-item
              label="是否可以重叠点将"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-radio
                v-model="identity.whetherOverlap"
                :validate="{ required: true }"
                :options="radioOptions"
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="是否可以跨区域点将"
              label-width="200px"
              class="identity-item-bottom"
              v-if="identity.flowType != 'oppein'"
            >
              <ht-radio
                v-model="identity.whetherCrossRegional"
                :validate="{ required: true }"
                :options="radioOptions"
              />
            </ht-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <ht-form-item
              label="是否跳过点将师选择页"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-radio
                v-model="identity.whetherSelectGeneral"
                :validate="{ required: true }"
                :options="radioOptions"
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="是否缓存选择流程弹窗"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-radio
                v-model="identity.whetherPopUpSelection"
                :validate="{ required: true }"
                :options="radioOptions"
              />
            </ht-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <ht-form-item
              label="是否可通过点将师部门筛选"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-radio
                v-model="identity.whetherDjsDeptScreening"
                :validate="{ required: true }"
                :options="radioOptions"
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="点将入口是否显示"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-radio
                v-model="identity.entranceDisplayed"
                :validate="{ required: true }"
                :options="radioOptions1"
              />
            </ht-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <ht-form-item
              label="后台数据是否显示"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-radio
                v-model="identity.dataDisplayed"
                :validate="{ required: true }"
                :options="radioOptions1"
              />
            </ht-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <ht-form-item
              label="封面"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                width="100%"
                v-model="identity.coverImg"
                placeholder="请输入封面"
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="排序"
              label-width="200px"
              class="identity-item-bottom"
            >
              <ht-input
                width="100%"
                v-model="identity.sort"
                placeholder="请输入排序"
              />
            </ht-form-item>
          </el-col>
        </el-row>

        <ht-form-item
          label="扩展字段"
          label-width="100px"
          class="identity-item-bottom"
        >
          <el-input
            width="100%"
            type="textarea"
            v-model="identity.expand"
            placeholder="请输入"
          />
        </ht-form-item>
        <FlowBindSubList v-if="identity.id" :flowSelectId="identity.id" />
      </el-form>
      <div slot="footer" class="dialog-footer">
        <ht-submit-button
          v-show="!identityDisabled"
          :url="saveIdentityUrl()"
          :model="identity"
          :is-submit="isSubmit"
          :request-method="requestMethod"
          scope-name="editIdentityForm"
          @before-save-data="beforeSaveData"
          @after-save-data="afterSaveData"
          >{{ $t("eip.common.save") }}</ht-submit-button
        >
        <el-button @click="handleClose()">{{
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
import sys from "@/api/portal.js";
import eipDicSelector from "@/components/selector/EipDicSelector.vue";
import eipBrandCategorySelect from "@/components/selector/EipBrandSelector.vue";
const eipOrgSelector = () => import("@/components/selector/EipOrgSelector.vue");
const eipFlowDialog = () => import("@/components/dialog/EipFlowDialog.vue");
import FlowBindSubList from "./FlowBindSubList.vue";
export default {
  name: "meta-identity",
  components: {
    eipOrgSelector,
    eipBrandCategorySelect,
    eipDicSelector,
    FlowBindSubList,
    eipFlowDialog
  },
  data() {
    return {
      portal: req.getContext().portal,
      identityDisabled: false,
      identiyTitle: "",
      loadDataUrl: "",
      dialogVisible: false,
      cateDialogVisible: false,
      data: [],
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      isSubmit: true,
      identity: {
        name: "",
        alias: "",
        regulation: "",
        genType: "",
        noLength: "",
        initValue: "",
        expand: "",
        step: "",
        orgNames: "",
        entranceDisplayed: "",
        dataDisplayed: ""
      },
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
      radioOptions: [
        { key: "1", value: "是" },
        { key: "0", value: "否" }
      ],
      radioOptions1: [
        { key: 1, value: "是" },
        { key: 0, value: "否" }
      ],
      djsTypeSelect: [],
      marketClassify: [],
      isChangeQuery: false
    };
  },
  watch: {
    defaultQuerys() {
      this.isChangeQuery = true;
      this.$nextTick(() => {
        this.$refs.identityTable.load();
      });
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
      return window.context.portal + "/assp/flowSelect/v1/remove";
    }
  },
  created() {
    this.$store.dispatch("menu/actionLoadBpmDic").then(res => {
      let selectlist = res["djlx"] || [];
      selectlist.forEach(item => {
        this.djTypes[item.key] = item.name;
      });
      this.getSelectList();
    });
  },
  methods: {
    getSelectList(isAdd) {
      req.get("${portal}/assp/flowSelect/v1/getAllDjTypeOrg").then(res => {
        if (res.data && res.data.status !== false) {
          let businessLineList = [];
          res.data.data.forEach(item => {
            item.djTypeName = this.djTypes[item.djType] || item.djType;
            item.key = item.djType;
            item.name = item.djTypeName;
            for (let i = 0; i < businessLineList.length; i++) {
              if (item.businessLineId == businessLineList[i].businessLineId) {
                businessLineList[i].djTypeList.push(item);
                return;
              }
            }
            businessLineList.push({
              businessLineId: item.businessLineId,
              businessLine: item.businessLine,
              belongMarketClassify: item.businessLineId,
              name: item.businessLine,
              djTypeList: [item]
            });
            this.marketClassify = businessLineList;
            if (isAdd) this.clickClassify(this.businessOnlineId);
          });
        }
      });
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
    beforeSaveData() {
      if (!this.identity.qualifyIds) {
        this.identity.qualifyIds = "all";
      }
      this.isSubmit = true;
    },
    saveIdentityUrl: function() {
      return window.context.portal + "/assp/flowSelect/v1/save";
    },
    afterSaveData() {
      this.dialogVisible = false;
      this.$refs.identityTable.load();
    },
    afterLoadData(data) {
      // 编辑流水号
      if (this.dialogVisible) {
        if (!data.applyMode) data.applyMode = 2;
        this.identity = data;
        setTimeout(() => {
          this.$validator.validateAll("editIdentityForm");
          this.$refs.brandSelect && this.$refs.brandSelect.initSeletor();
        });
      }
    },
    handleClose() {
      this.loadDataUrl = "";
      this.dialogVisible = false;
      setTimeout(() => (this.identityDisabled = false), 500);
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
        this.loadDataUrl = `/assp/flowSelect/v1/getJson?id=${row.id}`;
      }
    },
    handleNodeClick(node) {},
    loadData(param, cb) {
      req
        .post(this.portal + "/assp/flowSelect/v1/listJson", param)
        .then(response => {
          this.data = response.data.rows;
          this.pageResult = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
          this.isChangeQuery
            ? (this.isChangeQuery = false)
            : this.getSelectList(1);
        })
        .finally(() => cb());
    },
    handleCommand(params) {
      switch (params.command) {
        case "edit":
          this.identiyTitle = "编辑点将关系";
          this.showDialog(params.row);
          break;
        case "add":
          this.identity = {
            applyMode: 1,
            flowType: "agent",
            businessOnlineId: "",
            businessOnline: "",
            brand: "",
            category: "",
            djType: "",
            flowDefKey: "",
            flowDefName: "",
            djAppName: "",
            djAppKey: "",
            bindWorkflow: ""
          };
          this.identiyTitle = "添加点将关系";
          this.showDialog();
          setTimeout(() => {
            this.$refs.brandSelect.initSeletor();
          });
          break;
        case "get":
          this.identiyTitle = "查看流水号";
          this.isSubmit = false;
          this.identityDisabled = true;
          this.showDialog(params.row);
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
