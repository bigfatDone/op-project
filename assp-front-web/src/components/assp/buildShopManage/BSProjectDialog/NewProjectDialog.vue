<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="创建项目"
    :close-on-click-modal="false"
    :before-close="dialogCancel"
    append-to-body
    width="600px"
  >
    <el-form ref="form" :model="form" :rules="rules">
      <el-form-item
        label="所属事业部:"
        prop="belongMarketClassify"
        label-width="150px"
      >
        <BSClassifySelector
          ref="calssify"
          className="ht"
          v-model="form.belongMarketClassify"
          defaultShow="0"
        />
      </el-form-item>
      <el-form-item
        label="项目模板:"
        prop="projectTemplateId"
        label-width="150px"
      >
        <ht-select
          class="ht"
          v-model="form.projectTemplateId"
          :options="allModels"
          :props="{ key: 'id', value: 'name' }"
          clearable
        />
      </el-form-item>
      <el-form-item
        label="关联点将流程:"
        prop="relatedProcessType"
        label-width="150px"
      >
        <ht-select
          class="ht"
          v-model="form.relatedProcessType"
          :options="djFlowList"
          :props="{ key: 'flowDefKey', value: 'flowDefName' }"
        />
      </el-form-item>
      <el-form-item
        label="关联点将单:"
        prop="relatedProcessBizName"
        label-width="150px"
      >
        <el-input
          v-model="form.relatedProcessBizName"
          @focus="editRelated"
          class="ht"
          size="small"
          placeholder="请选择关联点将单"
          readonly
        ></el-input>
      </el-form-item>
      <el-form-item>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="dialogCancel" plain>取消</el-button>
          <el-button type="primary" @click="submitForm('form')">保存</el-button>
        </div>
      </el-form-item>
    </el-form>
    <DJListDialog ref="djsList" />
  </el-dialog>
</template>
<script>
import req from "@/request.js";
import DJListDialog from "./DJListDialog.vue";
import BSClassifySelector from "../Components/BSClassifySelector.vue";

export default {
  components: { DJListDialog, BSClassifySelector },
  data() {
    return {
      dialogVisible: false,
      allModels: [],
      allDjFlowList: [],
      form: {
        belongMarketClassify: "",
        projectTemplateId: "",
        relatedProcessType: "",
        relatedProcessBizId: "",
        relatedProcessBizName: "",
        manualCreate: true
      },
      rules: {
        belongMarketClassify: [
          { required: true, message: "请选择所属事业部", trigger: "change" }
        ],
        projectTemplateId: [
          { required: true, message: "请选择项目模板", trigger: "change" }
        ],
        relatedProcessType: [
          { required: true, message: "请选择关联点将流程", trigger: "change" }
        ],
        relatedProcessBizName: [
          { required: true, message: "请选择关联点将单", trigger: "change" }
        ]
      }
    };
  },
  computed: {
    djFlowList: function() {
      var list = [];
      list = this.allDjFlowList.filter(item => {
        return (
          item.businessOnlineId == this.djBelongMarketClassify &&
          item.djType == "ZSSJDJ"
        );
      });
      return list;
    },
    djBelongMarketClassify: function() {
      return this.form.belongMarketClassify == "OP-WY0"
        ? "OP-CG0"
        : this.form.belongMarketClassify;
    }
  },
  watch: {
    "form.belongMarketClassify": function(nval, oval) {
      if (nval != oval) {
        this.form.projectTemplateId = "";
        this.form.relatedProcessType = "";
        this.form.relatedProcessBizId = "";
        this.form.relatedProcessBizName = "";
        this.getAllModels(nval);
      }
    }
  },
  methods: {
    openPage() {
      this.form = {
        belongMarketClassify: "",
        projectTemplateId: "",
        relatedProcessType: "",
        relatedProcessBizId: "",
        relatedProcessBizName: "",
        manualCreate: true
      };
      this.getDjFlow();
      this.dialogVisible = true;
      this.$refs.form && this.$refs.form.resetFields();
    },
    getAllModels() {
      if (!this.form.belongMarketClassify) {
        this.allModels = [];
        return;
      }
      let queryFilter = {
        belongMarketClassify: this.form.belongMarketClassify,
        versionType: "MASTER",
        draft: "NEGATIVE"
      };
      req
        .post("${ssms}/projectTemplate/selectProjectTemplate", queryFilter)
        .then(res => {
          this.allModels =
            res && res.data && res.data.data ? res.data.data : [];
        });
    },
    getDjFlow() {
      if (this.allDjFlowList && this.allDjFlowList.length) return;
      req
        .post("${portal}/assp/flowSelect/v1/listJson", {
          pageBean: { page: 1, pageSize: 500 },
          querys: [
            {
              group: "defaultQueryGroup",
              operation: "EQUAL",
              relation: "AND",
              property: "djType",
              value: "ZSSJDJ"
            }
          ]
        })
        .then(response => {
          this.allDjFlowList = response.data.rows;
        });
    },
    editRelated() {
      if (!this.form.belongMarketClassify) {
        this.$message.warning("未选择所属事业部!");
        return;
      }
      if (!this.form.relatedProcessType) {
        this.$message.warning("未选择关联点将流程!");
        return;
      }
      var that = this;
      this.$refs.djsList.openPage(
        {
          businessOnlineId: this.djBelongMarketClassify,
          proc_def_key_: this.form.relatedProcessType,
          first_complete: 1
        },
        {
          bpmProInstId: this.form.relatedProcessBizId,
          bpmProInstSubject: this.form.relatedProcessBizName
        },
        function(data) {
          that.form.relatedProcessBizId = data.bpmProInstId;
          that.form.relatedProcessBizName = data.bpmProInstSubject;
        }
      );
    },
    dialogCancel() {
      this.dialogVisible = false;
    },
    submitForm() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.handleSubmit();
        } else {
          return false;
        }
      });
    },
    handleSubmit() {
      const loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      var updateAttr = {};
      for (let key in this.form) {
        if (key == "relatedProcessBizName" || key == "belongMarketClassify")
          continue;
        updateAttr[key] = this.form[key];
      }
      req
        .post("${ssms}/projectInstance/create", updateAttr)
        .then(res => {
          if (res && res.data && res.data.status) {
            this.$message.success("新建项目成功！");
            this.$emit("refresh");
            this.dialogCancel();
          }
        })
        .finally(() => {
          loading.close();
        });
    }
  }
};
</script>
<style lang="scss" scoped>
.ht {
  width: 360px;
}
</style>
