<template>
  <el-container class="fullheight" style="border: 1px solid #eee">
    <el-form v-model="dataTemplate" data-vv-scope="editDataTemplateForm">
      <ht-form-item label="表单别名" prop="formKey" label-width="180px">
        <ht-input
          v-model="dataTemplate.formKey"
          disabled
          :validate="{ required: true }"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="报表名称" prop="name" label-width="180px">
        <ht-input
          v-model="dataTemplate.name"
          :validate="{ required: true }"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="报表别名" prop="alias" label-width="180px">
        <ht-input
          v-model="dataTemplate.alias"
          name="dataAlias"
          :validate="{ required: true, alpha_num: true }"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="绑定流程" prop="subject" label-width="180px">
        <span>{{ dataTemplate.subject }}</span>
        <el-button
          type="primary"
          size="mini"
          icon="el-icon-search"
          @click="showFormFlowDialog()"
          >选择</el-button
        >
        <el-button
          v-if="dataTemplate.defId"
          type="danger"
          size="mini"
          icon="el-icon-delete"
          @click="clearFormFlow()"
          >清除</el-button
        >
        <form-flow-dialog
          ref="formFlowDialog"
          :boCode="dataTemplate.boDefAlias"
          :formKey="dataTemplate.formKey"
          :single="true"
          @onConfirm="formFlowDialogOnConfirm"
          append-to-body
        />
      </ht-form-item>
      <ht-form-item label="是否分页" prop="needPage" label-width="180px">
        <ht-radio
          v-model="dataTemplate.needPage"
          :options="[{ key: 1, value: '分页' }, { key: 2, value: '不分页' }]"
          :validate="{ required: true }"
        />
      </ht-form-item>

      <ht-form-item
        v-if="dataTemplate.needPage == 1"
        label="分页大小"
        label-width="180px"
      >
        <ht-select
          v-model="dataTemplate.pageSize"
          :options="[
            { key: 10, value: 10 },
            { key: 20, value: 20 },
            { key: 50, value: 50 },
            { key: 100, value: 100 },
            { key: 200, value: 200 },
            { key: 300, value: 300 },
            { key: 500, value: 500 }
          ]"
          :validate="{ required: true }"
        />
      </ht-form-item>

      <ht-form-item label="是否需要初始化模板" label-width="180px">
        <ht-select
          v-model="dataTemplate.resetTemp"
          :options="[{ key: 1, value: '是' }, { key: 0, value: '否' }]"
          :validate="{ required: true }"
        />
      </ht-form-item>

      <ht-form-item label="数据模板" label-width="180px">
        <ht-select
          v-model="dataTemplate.templateAlias"
          class="m-r"
          :options="templates"
          :props="{ key: 'alias', value: 'templateName' }"
          :validate="{ required: true }"
        />
      </ht-form-item>
    </el-form>

    <!-- 编辑报表模板对话框  -->
    <template-html-edit
      ref="templateHtmlEdit"
      name="templateHtmlEdit"
      :data="dataTemplate"
      append-to-body
    />

    <!-- 报表添加到菜单对话框  -->
    <template-add-to-menu
      ref="templateAddToMenu"
      name="templateAddToMenu"
      :alias="dataTemplate.alias"
      append-to-body
    />
  </el-container>
</template>

<script>
const FormFlowDialog = () =>
  import("@/components/form/dataTemplate/FormFlowDialog.vue");
const TemplateHtmlEdit = () =>
  import("@/components/form/dataTemplate/TemplateHtmlEdit.vue");
const TemplateAddToMenu = () =>
  import("@/components/form/dataTemplate/TemplateAddToMenu.vue");
import utils from "hotent-ui/src/utils.js";
export default {
  name: "base-setting",
  props: ["data", "focusAlias"],
  components: { FormFlowDialog, TemplateHtmlEdit, TemplateAddToMenu },
  data() {
    return {
      dataTemplate: { alias: "" },
      templates: [],
      isEditable: true
    };
  },
  mounted() {
    this.dataTemplate = this.data.bpmDataTemplate;
    this.templates = this.data.templates;
    this.initData();
  },
  watch: {
    focusAlias: function(newVal, oldVal) {
      if (newVal) {
        document.getElementsByName("dataAlias")[0].focus();
        document.getElementsByName("dataAlias")[0].style.border =
          "1px solid red";
      } else {
        document.getElementsByName("dataAlias")[0].style.border = "";
      }
    }
  },
  methods: {
    //初始化处理
    initData() {
      if (this.dataTemplate.id) {
        this.isEditable = false;
      }
      if (this.dataTemplate.needPage == null) {
        this.dataTemplate.needPage = 1;
        if (this.dataTemplate.pageSize == null) {
          this.dataTemplate.pageSize = 20;
        }
      }
      if (this.dataTemplate.resetTemp == null) {
        this.dataTemplate.resetTemp = 1;
      }
    },
    //显示流程选择器
    showFormFlowDialog() {
      this.$refs.formFlowDialog.showDialog({});
    },
    //回填绑定流程
    formFlowDialogOnConfirm(selection) {
      if (!selection || selection.length == 0) {
        this.dataTemplate.defId = "";
        this.dataTemplate.subject = "";
      } else {
        this.dataTemplate.defId = selection[0].defKey;
        this.dataTemplate.subject = selection[0].name;
      }
    },
    //显示模板编辑器
    showHtmlEditDialog() {
      this.$refs.templateHtmlEdit.showDialog({});
    },
    //显示添加到菜单dialog
    showAddToMenuDialog(type) {
      this.$refs.templateAddToMenu.showDialog(type, "addReport");
    },
    //清除绑定流程
    clearFormFlow() {
      this.dataTemplate.defId = "";
      this.dataTemplate.subject = "";
    },
    validateForm(callback) {
      utils
        .validateForm(this, "editDataTemplateForm")
        .then(r => {
          callback();
        })
        .catch(items => {
          this.$message.error(`请完整填写报表基本信息。`);
        });
    }
  },
  created() {
    this.$validator = this.$root.$validator;
  }
};
</script>
<style scoped></style>
