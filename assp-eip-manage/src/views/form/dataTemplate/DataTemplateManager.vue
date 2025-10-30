<template>
  <el-container class="fullheight" style="border: 1px solid #eee">
    <ht-aside-tree
      type-key="FORM_TYPE"
      @node-click="handleNodeClick"
      @check="check"
    />
    <el-container>
      <el-main>
        <ht-table
          @load="loadData"
          :data="data"
          :pageResult="pageResult"
          :selection="true"
          quick-search-props="name,alias"
          :show-export="false"
          ref="htTable"
        >
          <template v-slot:toolbar>
            <el-button-group>
              <el-button
                size="small"
                @click="handleFormSelectOpen"
                icon="el-icon-plus"
                >添加</el-button
              >
              <ht-delete-button :url="formDeleteUrl" :htTable="$refs.htTable"
                >删除</ht-delete-button
              >
            </el-button-group>
          </template>
          <template>
            <ht-table-column
              type="index"
              width="50"
              align="center"
              label="序号"
            />
            <ht-table-column
              prop="name"
              label="名称"
              :sortable="true"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="scope">
                <el-link
                  type="primary"
                  @click="edit(scope.row)"
                  title="查看详情"
                  >{{ scope.row.name }}</el-link
                >
              </template>
            </ht-table-column>
            <ht-table-column prop="alias" label="别名" :sortable="true" />
            <ht-table-column
              prop="boDefAlias"
              label="业务对象别名"
              :sortable="true"
            />
            <ht-table-column prop="typeName" label="分类" />
            <ht-table-column prop="subject" label="绑定流程名称" />
            <ht-table-column width="150" label="操作">
              <template v-slot="{ row }">
                <el-button icon="el-icon-view" @click="preview(row)"
                  >预览</el-button
                >
              </template>
            </ht-table-column>
          </template>
        </ht-table>
      </el-main>
    </el-container>

    <!-- 添加数据报表 开始 -->
    <el-dialog
      width="50%"
      title="选择表单"
      :visible="selectFormVisible"
      :before-close="handleFormSelectClose"
    >
      <template>
        <ht-table
          @load="loadFormData"
          :data="formData"
          :pageResult="formPageResult"
          :selectable="false"
          :show-export="false"
          :show-custom-column="false"
          quick-search-props="name,alias"
          v-if="selectFormVisible"
        >
          <!-- :defaultQuerys="[
            { property: 'boCount', value: '2', operation: 'LESS' }
          ]" -->
          <template>
            <ht-table-column
              type="index"
              width="50"
              align="center"
              label="序号"
            />
            <ht-table-column
              prop="name"
              label="名称"
              :show-overflow-tooltip="true"
              :sortable="true"
            >
              <template slot-scope="scope">
                <el-link
                  type="primary"
                  @click="addFormTemplate(scope.row)"
                  title="选择"
                  >{{ scope.row.name }}</el-link
                >
              </template>
            </ht-table-column>
            <ht-table-column prop="formKey" label="表单key" :sortable="true" />
            <ht-table-column prop="version" label="版本" :sortable="true" />
            <ht-table-column prop="typeName" label="分类" :sortable="true" />
          </template>
        </ht-table>
      </template>
    </el-dialog>
    <!-- 添加数据报表 结束 -->

    <!-- 编辑数据报表  开始-->
    <ht-sidebar-dialog
      width="100%"
      :show-close="false"
      :close-on-click-modal="false"
      :visible="datatemplateEditVisible"
      :before-close="handleClose"
      class="dt-edit__dialog"
    >
      <template v-slot:title>
        <div class="flex" style="justify-content: space-between">
          <el-page-header
            @back="datatemplateEditVisible = false"
            :content="dataTemplateName"
          ></el-page-header>
          <el-button-group>
            <el-button
              @click="handleTemplateDataSave"
              type="primary"
              icon="el-icon-check"
              >保存</el-button
            >
            <el-button
              v-if="
                currentDataTemplateData.data && currentDataTemplateData.data.id
              "
              @click="handleTemplateDataPreview"
              icon="el-icon-view"
              >预览</el-button
            >
            <el-button
              v-if="
                currentDataTemplateData.data && currentDataTemplateData.data.id
              "
              @click="handleTemplateEdit"
              icon="el-icon-edit"
              >编辑模板</el-button
            >
            <el-button
              v-if="
                currentDataTemplateData.data && currentDataTemplateData.data.id
              "
              @click="addToMenu('manage')"
              icon="el-icon-plus"
              >添加到后端菜单</el-button
            >
            <el-button
              v-if="
                currentDataTemplateData.data && currentDataTemplateData.data.id
              "
              @click="addToMenu('front')"
              icon="el-icon-plus"
              >添加到前端菜单</el-button
            >
          </el-button-group>
        </div>
      </template>
      <template>
        <el-tabs
          v-if="datatemplateEditVisible"
          type="card"
          style="height: 100%;"
          v-model="activeName"
          @tab-click="handlePaneClick"
        >
          <el-tab-pane label="基本信息" name="baseSetting">
            <BaseSetting
              ref="BaseSetting"
              :focusAlias="focusAlias"
              :data.sync="currentDataTemplateData"
            />
          </el-tab-pane>

          <el-tab-pane label="显示字段" name="displaySetting">
            <DisplaySetting
              ref="DisplaySetting"
              :data.sync="currentDataTemplateData"
            />
          </el-tab-pane>

          <el-tab-pane label="查询字段" name="conditionSetting">
            <ConditionSetting
              ref="ConditionSetting"
              :data.sync="currentDataTemplateData"
            />
          </el-tab-pane>

          <el-tab-pane label="排序字段" name="sortSetting">
            <SortSetting
              ref="SortSetting"
              :data.sync="currentDataTemplateData"
            />
          </el-tab-pane>

          <el-tab-pane label="数据过滤" name="filterSetting">
            <FilterSetting
              ref="FilterSetting"
              :data.sync="currentDataTemplateData"
            />
          </el-tab-pane>

          <el-tab-pane label="功能按钮" name="manageSetting">
            <ManageSetting
              ref="ManageSetting"
              :data.sync="currentDataTemplateData"
            />
          </el-tab-pane>
        </el-tabs>
      </template>
    </ht-sidebar-dialog>
    <!-- 编辑数据报表  结束-->

    <!-- 数据报表预览 开始 -->
    <ht-sidebar-dialog
      width="100%"
      title="报表预览"
      :visible="previewDialogVisible"
      :before-close="handlePreviewClose"
    >
      <TemplatePreviewDialog
        ref="TemplatePreviewDialog"
        :alias="currentPreviewTemplateAlias"
      />
    </ht-sidebar-dialog>
    <!-- 数据报表预览 结束 -->
  </el-container>
</template>
<script>
import form from "@/api/form.js";
import $ from "jquery";
import { mapState, mapActions } from "vuex";
import { Base64 } from "js-base64";
const htAsideTree = () => import("@/components/common/HtAsideTree.vue");
const BaseSetting = () =>
  import("@/components/form/dataTemplate/BaseSetting.vue");
const DisplaySetting = () =>
  import("@/components/form/dataTemplate/DisplaySetting.vue");
const ConditionSetting = () =>
  import("@/components/form/dataTemplate/ConditionSetting.vue");
const SortSetting = () =>
  import("@/components/form/dataTemplate/SortSetting.vue");
const FilterSetting = () =>
  import("@/components/form/dataTemplate/FilterSetting.vue");
const ManageSetting = () =>
  import("@/components/form/dataTemplate/ManageSetting.vue");
const TemplatePreviewDialog = () =>
  import("@/components/form/dataTemplate/TemplatePreviewDialog.vue");

export default {
  components: {
    htAsideTree,
    BaseSetting,
    DisplaySetting,
    ConditionSetting,
    SortSetting,
    FilterSetting,
    ManageSetting,
    TemplatePreviewDialog
  },
  data() {
    return {
      asideShow: true,
      treeData: [],
      defaultProps: {
        children: "children",
        label: "name"
      },
      pageResult: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      data: [],
      selectTypeIds: "",
      datatemplateEditVisible: false,
      selectFormVisible: false,
      formEditorDialogVisible: false,
      previewDialogVisible: false,
      templateId: null,
      selectFormKey: null,
      formData: [],
      formPageResult: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      currentDataTemplateData: {},
      activeName: "baseSetting",
      currentPreviewTemplateAlias: "",
      focusAlias: false
    };
  },

  computed: mapState({
    frontUrl: function(state) {
      return (
        window.context.front +
        "/statement/template/preview/" +
        this.currentPreviewTemplateAlias +
        "?token=" +
        Base64.encode(state.login.currentUser.account)
      );
    },
    formDeleteUrl: function() {
      return `${window.context.form}/form/dataTemplate/v1/remove`;
    },
    dataTemplateName: function() {
      return this.currentDataTemplateData.bpmDataTemplate &&
        this.currentDataTemplateData.bpmDataTemplate.name
        ? this.currentDataTemplateData.bpmDataTemplate.name
        : "";
    }
  }),
  mounted() {},
  methods: {
    handleNodeClick(node) {
      if (node.id == "7") {
        this.selectTypeIds = "";
      } else {
        this.selectTypeIds = node.id;
      }
      this.$refs.htTable.load();
    },
    check(data, checkObj) {
      this.selectTypeIds = checkObj.checkedKeys.join(",");
      this.$refs.htTable.load();
    },
    loadData(param, cb) {
      if (this.selectTypeIds) {
        param.querys = param.querys || [];
        let hasTypeQuery = false;
        for (const query of param.querys) {
          if (query.property == "typeId") {
            query.value = this.selectTypeIds;
            hasTypeQuery = true;
            break;
          }
        }
        if (!hasTypeQuery) {
          param.querys.push({
            group: "main",
            operation: "IN",
            property: "typeId",
            relation: "AND",
            value: this.selectTypeIds
          });
        }
      }
      param.sorter = [
        {
          direction: "DESC",
          property: "updateTime"
        }
      ];
      form
        .getDataTemplateData(param)
        .then(response => {
          this.data = response.rows;

          this.pageResult = {
            page: response.page,
            pageSize: response.pageSize,
            total: response.total
          };
        })
        .finally(() => cb());
    },
    loadFormData(param, cb) {
      form
        .getFormData(param)
        .then(response => {
          this.formData = response.rows;

          this.formPageResult = {
            page: response.page,
            pageSize: response.pageSize,
            total: response.total
          };
        })
        .finally(() => cb());
    },
    handleCommand(params) {
      switch (params.command) {
        case "edit":
          this.templateId = params.row.id;
          this.editFormTemplate(this.templateId);
          break;
        case "delete":
          break;
        case "preview":
          this.currentPreviewTemplateAlias = params.row.alias;
          this.handleTemplateDataPreview();
          break;
        case "assignMenu":
          break;
        default:
          break;
      }
    },
    edit(params) {
      this.templateId = params.id;
      this.editFormTemplate(this.templateId);
    },
    preview(params) {
      this.currentPreviewTemplateAlias = params.alias;
      this.handleTemplateDataPreview();
    },
    //报表预览
    handleTemplateDataPreview() {
      window.open(this.frontUrl, "_blank");
      //this.previewDialogVisible = true;
    },
    //编辑报表模板
    handleTemplateEdit() {
      this.$refs.BaseSetting.showHtmlEditDialog();
    },
    //数据报表添加到菜单
    addToMenu(type) {
      this.$refs.BaseSetting.showAddToMenuDialog(type);
    },
    handlePreviewClose() {
      this.previewDialogVisible = false;
      this.currentPreviewTemplateId = "";
    },
    handleClose() {
      this.dialogVisible = false;
    },
    handleFormSelectOpen() {
      this.selectFormVisible = true;
      this.selectFormKey = null;
    },
    handleFormSelectClose() {
      this.selectFormVisible = false;
    },
    addFormTemplate(row) {
      this.selectFormKey = row.formKey;
      this.selectFormVisible = false;
      form.getBpmDataTemplate(row.formKey).then(response => {
        this.currentDataTemplateData = response;
        this.currentPreviewTemplateAlias = response.data.alias;
        this.datatemplateEditVisible = true;
      });
    },
    editFormTemplate: function(templateId) {
      form.getBpmDataTemplateById(templateId).then(response => {
        this.currentDataTemplateData = response;
        this.currentPreviewTemplateAlias = response.data.alias;
        this.datatemplateEditVisible = true;
      });
    },
    handlePaneClick: function(data) {
      if (data.alias) {
        this.currentTabComponent = data.alias;
      }
      if (data.name == "defConfig") {
        this.flowConfigShouldRefresh = false;
      }
    },
    //保存数据视图
    handleTemplateDataSave: function() {
      let this_ = this;
      this.$refs.BaseSetting.validateForm(function() {
        this_.saveTemolate();
      });
    },
    saveTemolate() {
      this.$refs.DisplaySetting.saveDisplayField(); //保存显示列数据
      let result = this.$refs.ConditionSetting.saveConditionField(); //保存查询条件数据
      if ("false" == result) {
        return;
      }
      this.$refs.SortSetting.saveSortField(); //保存排序数据
      this.$refs.FilterSetting.saveFilterField(); //保存按钮数据
      this.$refs.ManageSetting.saveManageField(); //保存按钮数据
      let templateData = this.currentDataTemplateData.bpmDataTemplate;
      if (!templateData.alias) {
        this.$message.error("报表别名不能为空，请输入报表别名！");
        return;
      }
      if (!templateData.name) {
        this.$message.error("报表名称不能为空，请输入报表名称！");
        return;
      }
      if (templateData.resetTemp == 1 && !templateData.templateAlias) {
        this.$message.error("请选择数据模板！");
        return;
      }
      //判断是否添加模糊查询
      let isIndistinct = "hide";
      let conditionAllName = "";
      let conditionAllDesc = "";
      let conditionFields = this.$refs.ConditionSetting.conditionFields;
      for (var i = 0; i < conditionFields.length; i++) {
        if (conditionFields[i].mg) {
          isIndistinct = "show";
          conditionAllName += conditionFields[i].na + ",";
          conditionAllDesc += conditionFields[i].cm + "/";
        }
      }
      if (conditionAllName != "") {
        conditionAllName = conditionAllName.substring(
          0,
          conditionAllName.length - 1
        );
      }
      if (conditionAllDesc != "") {
        conditionAllDesc = conditionAllDesc.substring(
          0,
          conditionAllDesc.length - 1
        );
      }
      templateData.isIndistinct = isIndistinct;
      templateData.conditionAllName = conditionAllName;
      templateData.conditionAllDesc = conditionAllDesc;
      let _this = this;
      form.saveTemplateData(JSON.stringify(templateData)).then(response => {
        if (response.state) {
          this.$message.success(response.message);
          this.datatemplateEditVisible = false;
          this.currentDataTemplateData = {};
          _this.$refs.htTable.load(true);
          this.focusAlias = false;
        } else {
          this.focusAlias = true;
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.form-editor-dialog >>> .el-dialog__header {
  display: none;
}

.form-editor-dialog >>> .el-dialog__body {
  padding: 0;
  height: 100%;
}

div >>> .el-dialog__body {
  height: calc(100% - 10px);
  padding: 10px;
}

.dt-edit__dialog ::v-deep > .el-dialog > .el-dialog__header {
  padding: 8px 20px;
}
</style>
