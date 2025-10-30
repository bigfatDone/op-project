<template>
  <div class="fullheight">
    <ht-table
      ref="dataTable"
      @load="loadData"
      :data="data"
      :pageResult="pageResult"
      :selection="true"
      quick-search-props="businessLine"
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
          <el-button
            type="danger"
            icon="el-icon-delete"
            style="border-radius: 3px; marginLeft: 10px;"
            @click="handleCommand({ command: 'delete' })"
            >删除</el-button
          >
        </el-button-group>
      </template>
      <template>
        <ht-table-column type="index" width="50" align="center" label="序号" />
        <ht-table-column label="事业部" :show-overflow-tooltip="true">
          <template v-slot="{ row }">
            <el-link
              @click="handleCommand({ row: row, command: 'edit' })"
              type="primary"
              >{{ row.businessLine }}</el-link
            >
          </template>
        </ht-table-column>
        <ht-table-column prop="businessLineId" label="事业部编码" width="140" />
        <ht-table-column label="点将类型" width="160"
          ><template v-slot="{ row }">{{
            djTypeDic[row.djType]
          }}</template></ht-table-column
        >
        <ht-table-column prop="djType" label="点将类型KEY" width="140" />
        <ht-table-column prop="djsQualifyNames" label="可管点将师范围">
          <template v-slot="{ row }">
            <div
              v-for="(item, index) in formatAuthority(
                row.djsAuthorityCandidateList
              )"
              :key="index"
            >
              {{ item }}
            </div>
          </template>
        </ht-table-column>
        <ht-table-column prop="qualifyNames" label="主管理组织">
          <template v-slot="{ row }">
            <div
              v-for="(item, index) in formatAuthority(
                row.djAuthorityCandidateList
              )"
              :key="index"
            >
              {{ item }}
            </div>
          </template>
        </ht-table-column>
      </template>
    </ht-table>
    <el-dialog
      width="50%"
      title="title"
      :visible="dialogVisible"
      :before-close="handleClose"
    >
      <el-form
        :disabled="formDisabled"
        v-model="identity"
        data-vv-scope="dataForm"
        v-form
      >
        <!-- <ht-form-item
          label="事业部编码"
          prop="businessOnlineId"
          label-width="120px"
          class="identity-item-bottom"
        >
          <ht-input
            v-model="identity.businessOnlineId"
            :validate="{ required: true }"
            placeholder="请输入事业部编码"
          ></ht-input>
        </ht-form-item>
        <ht-form-item
          label="事业部名称"
          prop="alias"
          label-width="120px"
          class="identity-item-bottom"
        >
          <ht-input
            v-model="identity.businessOnline"
            autocomplete="off"
            :validate="{ required: true}"
            placeholder="请输入事业部名称"
          ></ht-input>
        </ht-form-item>-->
        <ht-form-item
          label="点将类型"
          label-width="120px"
          class="identity-item-bottom"
        >
          <ht-select
            v-model="identity.djType"
            :validate="{ required: true }"
            placeholder="请输入点将类型"
            :options="djTypeList"
            :props="{ key: 'key', value: 'name' }"
            :filterable="true"
          />
        </ht-form-item>

        <ht-form-item
          label="选择部门"
          label-width="120px"
          class="identity-item-bottom"
        >
          <!-- <eip-org-selector
            ref="eipOrgDialog"
            :config="{ id: 'identity.orgPath' }"
            v-model="identity.orgName"
            append-to-body
          /> -->
        </ht-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <ht-submit-button
          v-show="!formDisabled"
          :url="saveIdentityUrl()"
          :model="identity"
          :is-submit="isSubmit"
          :request-method="requestMethod"
          scope-name="dataForm"
          @before-save-data="beforeSaveData"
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
    <djConfigureDialog
      :allDjTypeList="djTypeList"
      ref="configureDialog"
      @load="loadData"
      :loadParam="loadParam"
    ></djConfigureDialog>
  </div>
</template>
<script>
import req from "@/request.js";
// const eipOrgSelector = () => import("@/components/selector/EipOrgSelector.vue");
const djConfigureDialog = () => import("./DjConfigureDialog.vue");
export default {
  name: "DjQueryConfigureList",
  components: { djConfigureDialog },
  data() {
    return {
      portal: req.getContext().portal,
      formDisabled: false,
      title: "",
      loadDataUrl: "",
      loadParam: {},
      dialogVisible: false,
      data: [],
      djTypeList: [],
      djTypeDic: {},
      pageResult: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      isSubmit: true,
      identity: {
        orgName: "",
        id: "",
        orgPath: "",
        djType: ""
      },
      genTypes: [
        { key: 1, value: "每天生成 " },
        { key: 0, value: "递增" }
      ],
      djTypes: {},
      djType: null,
      businessOnlineId: null,
      djsTypeSelect: [],
      marketClassify: []
    };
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
          property: "businessLineId",
          value: this.businessOnlineId,
          ...queryAttr
        });
      }
      return query;
    },
    requestMethod: function() {
      return "POST";
    },
    identityDeleteUrl: function() {
      return window.context.portal + "/assp/djAuthority/v1/remove";
    }
  },
  watch: {
    defaultQuerys() {
      this.$nextTick(() => {
        this.$refs.dataTable.load();
      });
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
    formatAuthority(list) {
      if (!list || !list.length) return [];
      var formatList = [
        { names: [], title: "所有人" },
        { names: [], title: "用户" },
        { names: [], title: "部门" },
        { names: [], title: "岗位" }
      ];
      var qualifytypes = ["everyone", "user", "department", "position"];
      list.forEach(item => {
        let index = qualifytypes.indexOf(item.qualifyType);
        if (index != -1) {
          formatList[index].names.push(item.qualifyName);
        }
      });
      return formatList.map(item => {
        if (item.names.length) {
          return item.title + ": " + item.names.join(", ");
        }
      });
    },
    beforeSaveData() {
      this.isSubmit = true;
    },
    saveIdentityUrl: function() {
      return window.context.portal + "/assp/djQueryConfigure/v1/save";
    },
    afterSaveData() {
      this.dialogVisible = false;
      this.$refs.dataTable.load();
    },
    afterLoadData(data) {
      // 编辑流水号
      if (this.dialogVisible) {
        this.identity = data;
        setTimeout(() => this.$validator.validateAll("dataForm"));
      }
    },
    dialogCancle(dialogVisible) {
      this.loadDataUrl = "";
      this[dialogVisible] = false;
      setTimeout(() => (this.formDisabled = false), 500);
    },
    handleClose() {
      this.loadDataUrl = "";
      this.dialogVisible = false;
      setTimeout(() => (this.formDisabled = false), 500);
    },
    showDialog(row) {
      this.dialogVisible = true;
      if (row) {
        this.loadDataUrl = `/assp/djQueryConfigure/v1/getJson?id=${row.id}`;
      }
    },
    handleNodeClick(node) {},
    loadData(param, cb) {
      this.loadParam = param;
      req
        .post(this.portal + "/assp/djAuthority/v1/listJson", param)
        .then(response => {
          this.data = response.data.data.rows;
          this.pageResult = {
            page: response.data.data.page,
            pageSize: response.data.data.pageSize,
            total: response.data.data.total
          };
        })
        .finally(() => {
          if (typeof cb == "function") cb();
        });
    },
    handleCommand(params) {
      switch (params.command) {
        case "edit":
          // this.title = "编辑点将配置";
          // this.showDialog(params.row);
          this.$refs.configureDialog.openDialog(params.row);
          break;
        case "add":
          // this.identity = {
          //   businessOnlineId: "",
          //   businessOnline: "",
          //   brand: "",
          //   category: "",
          //   djType: "",
          //   flowDefKey: "",
          //   flowDefName: ""
          // };
          // this.title = "添加点将配置";
          // this.showDialog();
          this.$refs.configureDialog.openDialog();
          break;
        case "get":
          this.title = "查看点将配置";
          this.isSubmit = false;
          this.formDisabled = true;
          this.showDialog(params.row);
          break;
        case "delete":
          this.hendleDeleteItem();
          break;
        default:
          break;
      }
    },
    hendleDeleteItem() {
      var selection = this.$refs.dataTable.selection;
      if (!selection && !selection.length) {
        this.$message.warning("未选中选项");
        return;
      }
      var ids = "?",
        that = this;
      selection.forEach(item => {
        ids += "ids=" + item.id + "&";
      });
      req
        .remove(window.context.portal + "/assp/djAuthority/v1/remove" + ids)
        .then(response => {
          if (response.data && response.data.code == "100000") {
            that.loadData(that.loadParam);
          } else {
            that.$message.warning(
              response.data && response.data.message
                ? response.data.message
                : "删除点将部门授权配置表失败"
            );
          }
        });
    }
  },
  mounted() {
    req
      .get("${portal}/sys/dataDict/v1/getByTypeKeyForComBo?typeKey=djlx")
      .then(response => {
        this.djTypeList = response.data;
        if (this.djTypeList && this.djTypeList.length) {
          let djTypeDic = {};
          this.djTypeList.forEach(item => {
            djTypeDic[item.key] = item.name;
          });
          this.djTypeDic = djTypeDic;
        }
      });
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

.identity-item-bottom {
  margin-bottom: 5px;
}

.identity-input-width .inputs {
  width: 100%;
}
.el-form-item--small.el-form-item {
  margin-bottom: 0;
  margin-right: 20px;
}
</style>
