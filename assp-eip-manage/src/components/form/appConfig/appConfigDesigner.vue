<template>
  <ht-sidebar-dialog
    width="100%"
    :close-on-click-modal="false"
    :visible="dialogVisible"
    :before-close="handleClose"
    class="flow_conf"
  >
    <el-container class="fullheight">
      <el-header height="48px" style="padding: 0">
        <div
          class="flex"
          style="
            float: left;
            justify-content: center;
            background: #f5f5f5;
            height: 47px;
            width: 180px;
            border-bottom: 1px solid #eee;
            border-right: 1px solid #eee;
          "
        >
          <el-page-header
            @back="handleClose"
            content="应用配置"
          ></el-page-header>
        </div>
        <div
          class="flex"
          style="
            float: left;
            justify-content: space-between;
            height: 47px;
            width: calc(100% - 181px);
            border-bottom: 1px solid #eee;
          "
        >
          <el-breadcrumb separator=">" style="margin-left: 20px">
            <el-breadcrumb-item :to="{ path: '/' }"
              >应用配置</el-breadcrumb-item
            >
            <el-breadcrumb-item>{{ basicInfo.appName }}</el-breadcrumb-item>
          </el-breadcrumb>
          <div v-if="activeName === 'tagConfig'" style="padding-right: 10px">
            <el-button type="success" @click="toViewForm">关联表单</el-button>
            <el-button type="primary" @click="saveConfig">保存配置</el-button>
            <el-button type="primary" @click="viewData">配置预览</el-button>
          </div>
        </div>
      </el-header>
      <el-main style="padding: 0">
        <el-tabs
          class="flow-edit-container"
          v-if="dialogVisible"
          type="card"
          style="height: 100%"
          tab-position="left"
          v-model="activeName"
          @tab-click="handlePaneClick"
          @tab-remove="handlePaneRemove"
          :before-leave="beforePaneleave"
          ref="flowEditTables"
        >
          <el-tab-pane label="基础信息" name="basicInfo">
            <el-form
              ref="basicInfoForm"
              :model="basicInfo"
              :rules="basicInfoRules"
              label-width="100px"
              style="width: 50%; padding-top: 20px"
            >
              <el-form-item label="名称" prop="name">
                <el-input
                  v-model="basicInfo.appName"
                  :maxlength="50"
                  @blur="getStatusCode('basicInfo', 'appName', 'appKey')"
                ></el-input>
              </el-form-item>
              <el-form-item label="KEY" prop="key">
                <el-input v-model="basicInfo.appKey" :maxlength="50"></el-input>
              </el-form-item>
              <el-form-item label="关联单表" prop="formName">
                <el-input v-model="basicInfo.formName" :readonly="true">
                  <el-button
                    slot="append"
                    @click="$refs.eipFormDialog.showDialog()"
                    >请选择</el-button
                  >
                </el-input>
              </el-form-item>
              <el-form-item label="描述" prop="msg">
                <el-input
                  v-model="basicInfo.description"
                  type="textarea"
                  :maxlength="500"
                ></el-input>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveBasicForm(0)"
                  >保存修改</el-button
                >
                <el-button type="success" @click="saveBasicForm(1)"
                  >发布新版</el-button
                >
              </el-form-item>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="标签配置" name="tagConfig">
            <tagConfig
              v-if="basicInfo.version && activeName === 'tagConfig'"
              ref="tagConfig"
              :basicInfo="basicInfo"
            ></tagConfig>
          </el-tab-pane>
          <el-tab-pane label="版本管理" name="versionManage">
            <VersionList
              v-if="basicInfo.version && activeName === 'versionManage'"
              :basicInfo="basicInfo"
              @setBasicInfo="setBasicInfo"
            ></VersionList>
          </el-tab-pane>
        </el-tabs>
      </el-main>
    </el-container>
    <EipFormDialog
      ref="eipFormDialog"
      :single="true"
      :appConfigStageQuery="appConfigStageQuery"
      @onConfirm="dialogConfirm"
      formType="pc"
      appendToBody
      :searchType="2"
    />
    <el-dialog
      class="form-editor-dialog"
      fullscreen
      append-to-body
      destroy-on-close
      :visible="formEditorDialogVisible"
      :before-close="handleCloseFormEditor"
      :close-on-press-escape="false"
    >
      <FormDesigner
        :visible.sync="formEditorDialogVisible"
        :form-id.sync="basicInfo.formId"
        :form-def-id.sync="basicInfo.defId"
        :bos="bpmForm.bos"
        :add-bpm-form="bpmForm"
      />
    </el-dialog>
  </ht-sidebar-dialog>
</template>

<script>
import form from "@/api/form.js";
import req from "@/request";
import { mapState } from "vuex";
import utils from "@/utils.js";
const EipFormDialog = () => import("@/components/dialog/EipFormDialog.vue");
const tagConfig = () => import("@/components/form/appConfig/tagConfig.vue");
const FormDesigner = () => import("@/components/form/FormDesigner.vue");
import UpdateConfigJSON from "@/components/form/components/UpdateConfigJSON/index.js";
const VersionList = () => import("@/components/form/appConfig/versionList.vue");
export default {
  name: "appConfigDesigner",
  props: ["appConfigId"],
  components: {
    EipFormDialog,
    tagConfig,
    FormDesigner,
    VersionList
  },
  data() {
    return {
      activeName: "",
      dialogVisible: false,
      isShowSubFlowSet: false,
      basicInfo: {
        id: "",
        appName: "",
        appKey: "",
        formKey: "",
        formId: "",
        formName: "",
        description: "",
        version: "",
        statusList: [],
        wholeButtonConf: ""
      },
      formObj: {},
      formList: [],
      basicInfoRules: {
        appName: [{ required: true }],
        appKey: [{ required: true }],
        formName: [{ required: true }]
      },
      appConfigStageQuery: {
        property: "stage",
        value: "1",
        group: "main",
        operation: "EQUAL",
        relation: "AND"
      },
      formEditorDialogVisible: false,
      bpmForm: {
        formKey: "",
        bos: "",
        desc: ""
      },
      savePramas: {}
    };
  },
  computed: {
    ...mapState({
      currentUser: state => state.login.currentUser
    })
  },
  watch: {
    dialogVisible: {
      handler: function (newVal) {
        if (newVal) {
          this.initData();
        }
      },
      immediate: true
    }
  },
  methods: {
    initData() {
      // this.getFormList();
    },
    setBasicInfo(data) {
      this.basicInfo = data;
    },
    getStatusCode(key1, key2, key3) {
      if (this[key1][key3]) return;
      req
        .request({
          url: `${window.context.portal}/base/tools/v1/getPinyin`,
          method: "GET",
          params: { chinese: this[key1][key2], type: 0 }
        })
        .then(res => {
          if (res.data.state) {
            this[key1][key3] = res.data.value;
          }
        });
    },
    dialogConfirm(data) {
      this.formObj = data[0];
      this.basicInfo.formName = data[0].name;
      this.basicInfo.formId = data[0].id;
      this.basicInfo.formKey = data[0].formKey;
    },
    saveBasicForm(val) {
      this.$refs.basicInfoForm.validate(valid => {
        if (valid) {
          let basicInfo = Object.assign({}, this.basicInfo);
          basicInfo.newForm = false;
          if (val === 1) {
            basicInfo.newForm = true;
          }
          if (!basicInfo.id) delete basicInfo.id;
          this.saveBasicInfo(basicInfo);
        } else {
          return false;
        }
      });
    },
    async saveBasicInfo(params) {
      if (!params.id) {
        await this.checkAppKey(params.appKey);
      }
      req.post("${portal}/assp/commonFormAppRel/v1/save", params).then(res => {
        if (res.data.status) {
          let msg = "保存修改成功";
          if (params.newForm) {
            msg = "发布新版成功";
          }
          this.basicInfo = res.data.data.data;
          this.$message.success(msg);
        } else {
          this.$message(res.data.message);
        }
      });
    },
    checkAppKey(appKey) {
      return new Promise((resolve, reject) => {
        req
          .get(
            "${portal}/assp/commonFormAppRel/v1/checkAppKey?appKey=" + appKey
          )
          .then(res => {
            if (res.data.data) {
              resolve(true);
            } else {
              this.$message("应用key已经存在，请修改");
              reject(false);
            }
          });
      });
    },
    getFormList() {
      const ajaxPrams = {
        sorter: [
          {
            direction: "DESC",
            property: "updateTime"
          }
        ],
        querys: [
          {
            group: "defaultQueryGroup",
            operation: "EQUAL",
            relation: "AND",
            property: "formType",
            value: "pc"
          },
          {
            property: "stage",
            value: "1",
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      form.getPageJson(ajaxPrams).then(response => {
        this.formList = response.rows;
      });
    },
    showDialog(data) {
      if (data) {
        this.basicInfo = data;
      } else {
        this.resetBaseInfo();
      }
      this.activeName = "basicInfo";
      if (this.basicInfo.version) {
        this.activeName = "tagConfig";
      }
      this.dialogVisible = true;
    },
    resetBaseInfo() {
      for (let key in this.basicInfo) {
        this.basicInfo[key] = "";
      }
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("upDateList");
    },
    handlePaneClick() {},
    handlePaneRemove() {},
    beforePaneleave() {
      if (!this.basicInfo.version) {
        this.$message.warning("应用还未发布,无法进行配置");
        return false;
      }
    },
    getFormDefId() {
      return new Promise((resolve, reject) => {
        const ajaxParams = {
          querys: [
            {
              property: "id",
              value: this.basicInfo.formId,
              group: "main",
              operation: "EQUAL",
              relation: "AND"
            }
          ]
        };
        form.getPageJson(ajaxParams).then(res => {
          if (res.rows && res.rows.length) {
            this.basicInfo.defId = res.rows[0].defId;
            resolve(true);
          } else {
            this.$message("获取表单信息失败");
            reject(false);
          }
        });
      });
    },
    async toViewForm() {
      await this.getFormDefId();
      if (this.currentUser.fullname !== this.basicInfo.updateBy) {
        this.openWarring(this.basicInfo);
      } else {
        this.bpmForm.bos = [];
        this.formEditorDialogVisible = true;
      }
    },
    handleCloseFormEditor() {
      this.formEditorDialogVisible = false;
    },
    openWarring(params) {
      this.$confirm(
        `开发者${this.currentUser.fullname}你好，此表单最后修改人是<span style="color:red;">${params.row.updateBy}</span>，请确保已与<span style="color:red;">${params.row.updateBy}</span>沟通是否可在本次版本上迭代，是否继续?`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          dangerouslyUseHTMLString: true,
          type: "warning"
        }
      )
        .then(() => {
          this.bpmForm.bos = [];
          this.formId = params.row.id;
          this.formDefId = params.row.defId;
          this.formEditorDialogVisible = true;
        })
        .catch(() => {});
    },
    saveConfig() {
      let savePramas = Object.assign({}, this.basicInfo);
      savePramas.appId = savePramas.id;
      delete savePramas.id;
      savePramas.statusList = this.$refs.tagConfig.tagList;
      savePramas.statusList.forEach((item, index) => {
        item.sn = index;
      });
      savePramas.wholeButtonConf = this.$refs.tagConfig.wholeButtonConf;
      this.savePramas = Object.assign({}, savePramas);
      req
        .post("${portal}/assp/commonFormAppStatus/v1/save", this.savePramas)
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.$message.success("保存配置成功");
          } else {
            this.$message(res.message);
          }
        });
    },
    viewData() {
      let viewData = {};
      viewData.basicInfo = this.basicInfo;
      let tagList = utils.deepClone(this.$refs.tagConfig.tagList);
      if (tagList.length) {
        tagList.forEach(item => {
          if (item.buttonConf) item.buttonConf = JSON.parse(item.buttonConf);
          delete item.wholeButtonConf;
        });
      }
      viewData.statusList = tagList;
      let wholeButtonConf = null;
      if (this.$refs.tagConfig.wholeButtonConf) {
        wholeButtonConf = utils.deepClone(
          JSON.parse(this.$refs.tagConfig.wholeButtonConf)
        );
      }
      viewData.wholeButtonConf = wholeButtonConf;
      let configJSONStr = JSON.stringify(viewData);
      UpdateConfigJSON({
        configJSON: configJSONStr,
        name: this.basicInfo.appName
      });
    }
  }
};
</script>

<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";

div[aria-invalid="true"] >>> .el-input__inner,
div[aria-invalid="true"] >>> .el-input__inner:focus {
  border-color: #f56c6c;
}
div.flow_conf >>> .el-dialog__header {
  display: none;
}
div.flow_conf >>> .el-dialog__header,
div.flow_conf >>> .el-dialog__body {
  height: 100%;
  padding: 0;
}

div >>> .el-tabs__content > .el-tab-pane {
  height: 100%;
}

div >>> .el-form-item__error {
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
.form-editor-dialog >>> .el-dialog__header {
  display: none;
}
.form-editor-dialog >>> .el-dialog__body {
  padding: 0;
  height: 100%;
}
</style>
