<template>
  <ht-sidebar-dialog
    width="100%"
    :show-close="false"
    :close-on-click-modal="false"
    :visible="datatemplateEditVisible"
    :before-close="handleClose"
    class="dt-edit__dialog"
    destroy-on-close
  >
    <template v-slot:title>
      <div class="flex" style="justify-content: space-between">
        <el-page-header
          @back="datatemplateEditVisible = false"
          content="编辑通用报表"
        ></el-page-header>
        <el-button-group>
          <el-button
            @click="handleTemplateDataSave"
            type="primary"
            icon="el-icon-check"
            >保存</el-button
          >
          <el-button @click="handleTemplateDataPreview" icon="el-icon-view"
            >预览</el-button
          >
          <el-button @click="handleTemplateEdit" icon="el-icon-edit"
            >编辑模板</el-button
          >
          <el-button @click="addToMenu('manage')" icon="el-icon-plus"
            >添加到后端菜单</el-button
          >
          <el-button @click="addToMenu('front')" icon="el-icon-plus"
            >添加到前端菜单</el-button
          >
        </el-button-group>
      </div>
    </template>
    <template>
      <el-tabs
        v-if="datatemplateEditVisible"
        type="card"
        style="height: 100%"
        v-model="activeName"
        @tab-click="handlePaneClick"
      >
        <el-tab-pane label="基本信息" name="baseSetting">
          <new-chart-dialog
            ref="baseSetting"
            :dataSourceList="dataSourceList"
            :dataSource="dataSource"
            :queryMethodList="queryMethodList"
            :chargePostGet="chargePostGet"
          />
        </el-tab-pane>

        <el-tab-pane label="查询条件" name="conditionSetting">
          <search-param
            :selectDisplayField="selectDisplayField"
            :settingList="conditionSetting"
            :oriPermissionList="permissionList"
            :permissionList="newPermissionList"
            :isPostGet="isPostGet"
            ref="conditionSetting"
          />
        </el-tab-pane>

        <el-tab-pane label="显示字段" name="displaySetting">
          <show-param
            ref="displaySetting"
            :selectDisplayField="selectDisplayField"
            :settingList="displaySetting"
            :oriPermissionList="permissionList"
            :permissionList="newPermissionList"
            :getCondition="getCondition"
          />
        </el-tab-pane>

        <el-tab-pane label="单行操作按钮" name="singleManageSetting">
          <single-button-manage
            ref="singleManageSetting"
            :settingList="singleManageSetting"
            :oriPermissionList="permissionList"
            :permissionList="newPermissionList"
          />
        </el-tab-pane>

        <el-tab-pane label="全局功能按钮" name="allManageSetting">
          <all-button-manage
            ref="allManageSetting"
            :settingList="allManageSetting"
            :oriPermissionList="permissionList"
            :permissionList="newPermissionList"
          />
        </el-tab-pane>

        <el-tab-pane label="全局排序" name="sortSetting">
          <default-sort
            :selectDisplayField="selectDisplayField"
            ref="sortSetting"
            :settingList="sortSetting"
          ></default-sort>
        </el-tab-pane>
      </el-tabs>
    </template>
  </ht-sidebar-dialog>
  <!-- 编辑数据报表  结束-->
</template>
<script>
import form from "@/api/form.js";
import newChartDialog from "./newChartDialog.vue";
import searchParam from "./searchParam.vue";
import showParam from "./showParam.vue";
import singleButtonManage from "./singleButtonManage.vue";
import allButtonManage from "./allButtonManage.vue";
import defaultSort from "./defaultSort.vue";

export default {
  components: {
    newChartDialog,
    searchParam,
    showParam,
    singleButtonManage,
    allButtonManage,
    defaultSort
  },
  props: {
    dataSource: Array,
    queryMethodList: Array,
    refreshList: Function
  },
  data() {
    return {
      dataSourceList: {},
      conditionSetting: [],
      displaySetting: [],
      singleManageSetting: [],
      allManageSetting: [],
      sortSetting: [],
      selectDisplayField: [],
      datatemplateEditVisible: false,
      activeName: "baseSetting",
      permissionList: {
        everyone: "所有人",
        none: "无",
        org: "组织",
        pos: "岗位",
        role: "角色",
        script: "脚本",
        user: "用户"
      },
      settings: [
        "conditionSetting",
        "displaySetting",
        "singleManageSetting",
        "allManageSetting",
        "sortSetting"
      ],
      dataAttr: [
        "queryCriteria",
        "displayField",
        "rowOperation",
        "globalButton",
        "sortField"
      ],
      isPostGet: false
    };
  },
  computed: {
    newPermissionList: function () {
      var permissionList = [];
      if (this.permissionList) {
        for (let key in this.permissionList) {
          permissionList.push({
            type: key,
            title: this.permissionList[key]
          });
        }
      }
      return permissionList;
    }
  },
  methods: {
    handleOpen(data) {
      console.log(data);
      data = data || {};
      this.activeName = "baseSetting";
      this.dataSourceList = data;
      this.settings.forEach((item, index) => {
        this[item] = this.initAttrData(data[this.dataAttr[index]]);
      });
      this.selectDisplayField = this.initSelectDisplayField(
        data.selectDisplayField
      );
      this.datatemplateEditVisible = true;
    },
    initSelectDisplayField(data) {
      if (!data) return [];
      data = JSON.parse(data);
      return data.fields ? JSON.parse(data.fields) : data;
    },
    initAttrData(data) {
      return data ? JSON.parse(data) : [];
    },
    initAttrData1(data) {
      return data ? JSON.stringify(data) : null;
    },
    handleClose() {
      this.refreshList(1);
      this.dataSourceList = {};
      this.settings.forEach(item => {
        this[item] = [];
      });
      this.selectDisplayField = [];
      this.datatemplateEditVisible = false;
    },
    handleTemplateDataSave() {
      var data = this.$refs.baseSetting.getUpdateData();
      this.dataAttr.forEach((item, index) => {
        data[item] = this.initAttrData1(
          this.$refs[this.settings[index]].saveField()
        );
      });
      form.saveGeneralReport(data).then(response => {
        console.log(response);
        if (response && response.status) {
          this.$message({
            message: response.message || "操作成功",
            showClose: true,
            type: "success"
          });
        } else {
          this.$message({
            message: response.message || "操作失败",
            showClose: true,
            type: "error"
          });
        }
      });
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
    handlePaneClick() {},
    getCondition() {
      return this.$refs.conditionSetting.searchParamFields;
    },
    chargePostGet: function (data) {
      console.log(data);
      if (data.queryMethod == "interface" && data.requestType != "POST") {
        this.isPostGet = true;
      } else {
        this.isPostGet = false;
      }
    }
  }
};
</script>
