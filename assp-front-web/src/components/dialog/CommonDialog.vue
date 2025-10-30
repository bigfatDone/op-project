<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto 50px">
      <el-main class="base-main">
        <form v-if="html" data-vv-scope="custom-form" v-form>
          <online-form
            class="custom-form"
            :html="html"
            :data="data"
            :permission="permission"
            :isView="isView"
          />
        </form>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="center">
          <el-button @click="onCancel()">返回</el-button>
          <el-button @click="onConfirm()" v-if="!isRead" type="primary"
            >确定</el-button
          >
        </el-row>
      </el-footer>
    </el-container>
  </div>
</template>
<script>
import utils from "@/utils";
import OnlineForm from "@/components/flow/OnlineForm.vue";
import form from "@/api/formContent.js";

export default {
  name: "commonDialog",
  props: ["formKey", "cancelBtn", "confirmBtn", "read"],
  data() {
    var query,
      formKey,
      cancelBtn = "返回",
      confirmBtn = "确定",
      isRead = false;
    if (this.formKey) {
      formKey = this.formKey;
      query = this;
    } else if (this.$route.params && this.$route.params.formKey) {
      var params = this.$route.params;
      formKey = params.formKey;
      query = this.$route.query;
    }
    if (query && query.formKey) {
      if (query.cancelBtn) cancelBtn = query.cancelBtn;
      if (query.confirmBtn) confirmBtn = query.confirmBtn;
      if (query.read) isRead = query.read;
    }
    return {
      formDicKey: formKey,
      cancelBtnName: cancelBtn,
      confirmBtnName: confirmBtn,
      dataInstId: "",
      html: null,
      data: null,
      permission: null,
      isView: true,
      isRead: isRead,
      fullscreenLoading: false,
      beforeScript: null,
      saveData: null
    };
  },
  components: { OnlineForm },
  created() {
    if (!this.formDicKey) {
      this.$message.warning("未配置表单key");
      return;
    }
    var $ = require("jquery");
    let _me = this;
    let formHtml;
    let handlerJs = function(rep) {
      const currentUser = _me.$store.state.login.currentUser;

      let data = _me.data;
      eval(rep.diyJs);
      _me.html = formHtml;
      _me.beforeScript && _me.beforeScript();
    };

    let handler = function(rep) {
      form.preview(rep.bpmForm.id, handlerJs);
      _me.data = rep.data;
      if (rep.permission) {
        // for (let key in rep.permission.fields) {
        //   for (let id in rep.permission.fields[key]) {
        //     rep.permission.fields[key][id] = "b";
        //   }
        // }
        _me.permission = rep.permission;
      }
      formHtml = rep.bpmForm.formHtml;
    };
    form.getFormListVersions(
      {
        pageBean: { page: 1, pageSize: 1000, total: 0 },
        sorter: [{ direction: "DESC", property: "createTime" }],
        querys: [
          {
            group: "defaultQueryGroup",
            operation: "EQUAL",
            relation: "AND",
            property: "formKey",
            value: this.formDicKey
          },
          {
            group: "defaultQueryGroup",
            operation: "EQUAL",
            relation: "AND",
            property: "isMain",
            value: "Y"
          }
        ]
      },
      function(res) {
        if (res && res.rows && res.rows.length) {
          var formId = res.rows[0].id;
          if (!formId) {
            this.$message.warning("未配置表单ID");
            return;
          }
          form.previewDesignVue(formId, handler);
        }
      }
    );
  },
  methods: {
    onCancel() {
      // start 关闭 路由 tag
      let crumbsList = JSON.parse(sessionStorage.getItem("crumbsList"));
      let list = crumbsList.filter(item => {
        return item.name != this.$route.name;
      });
      sessionStorage.setItem("crumbsList", JSON.stringify(list));
      // end 关闭 路由 tag
      this.$router.go(-1);
    },
    onConfirm() {
      utils.getOnlineFormData(true).then(
        async () => {
          if (this.saveData) {
            await this.saveData();
            this.$router.go(-1);
          }
        },
        reason => {
          if (reason == 1) {
            this.$message.warning("未获取到表单信息.");
          }
          if (reason == 3) {
            let formElementAry = document.getElementsByName("online-form");
            if (formElementAry && formElementAry.length == 1) {
              let frmInst = formElementAry[0].__vue__;

              let erritems = frmInst.$root.$validator.errors.items;
              let msg = "";
              for (let item of erritems) {
                if (item.field && item.field.indexOf("-") != -1) {
                  let fieldLabel = item.field.substr(
                    item.field.indexOf("-") + 1
                  );
                  msg += fieldLabel + " " + item.msg + "<br/>";
                }
              }
              if (msg) {
                this.$notify.error({
                  title: this.$t("common.errTip"),
                  dangerouslyUseHTMLString: true,
                  message: msg
                });
                return;
              }
            }
            this.$message.warning("请正确的填写表单内容.");
          } else if (reason == 5) {
            this.$message.warning("处理业务数据超时！");
          }
        }
      );
    }
  }
};
</script>

<style lang="stylus" scoped>
.base-main {
  background: #fff;
  padding: 0 50px;
}

>>> .form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

>>> .form-table > thead > tr > th, >>> .form-table > tbody > tr > th {
  text-align: right;
  color: #666;
  font-weight: normal;
}

>>> .form-table > tbody > tr > th.group-th {
  text-align: left;
  background: #f9f9f9;
  font-weight: bold;
}

>>> .form-table > thead > tr.sub-table-header > th {
  text-align: center;
  background: #fafafa;
}

>>> .form-table > tbody > tr > th > span, >>> .form-table > thead > tr > th > span {
  color: #f00;
}

>>> .form-table > tbody > tr > th, >>> .form-table > tbody > tr > td, >>> .form-table > tfoot > tr > td, >>> .form-table > thead > tr > th {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}

>>> .form-table-noBorder{
  border-top: 0px solid #ebeef5;
  border-left: 0px solid #ebeef5;
}
>>> .form-table-noBorder > tbody > tr > th, >>> .form-table-noBorder > tbody > tr > td, >>> .form-table-noBorder > tfoot > tr > td, >>> .form-table-noBorder > thead > tr > th {
  border-right: 0px solid #ebeef5;
  border-bottom: 0px solid #ebeef5;
}

>>> .form-table > tfoot > tr > td {
  padding: 5px 10px;
}

>>> div[aria-invalid='true'] + small, >>> small.error-message {
  display: block;
  margin-top: 8px;
  color: #f56c6c;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
}
.el-button {
  width: 120px;
  margin: 20px 30px;
}
</style>
