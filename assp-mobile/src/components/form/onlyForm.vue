<template>
  <el-main className="base-main">
    <div style="width:100%;">
      <HeaderBar>
        <span slot="title">{{ title }}表单</span>
      </HeaderBar>
      <div class="formContent">
        <div className="form-content">
          <form v-if="html" data-vv-scope="custom-form" v-form>
            <online-form
              className="custom-form"
              :html="html"
              :data="data"
              :permission="permission"
              :isView="isView"
            />
          </form>
        </div>
      </div>
      <div class="formBtn">
        <van-button color="#fd8a2c" block @click="submit()">提交</van-button>
      </div>
    </div>
  </el-main>
</template>
<script>
import OnlineForm from "@/components/flow/OnlineForm.vue";
import form from "@/api/formContent.js";
import utils from "@/utils.js";

export default {
  name: "previewForm",
  data() {
    return {
      title: "表单",
      dataInstId: "",
      html: null,
      data: null,
      permission: null,
      isView: true
    };
  },
  components: { OnlineForm },
  created() {
    var $ = require("jquery");
    let _me = this;
    let handlerJs = function(rep) {
      const currentUser = _me.$store.state.login.currentUser;

      let data = _me.data;
      eval(rep.diyJs);
    };

    let handler = function(rep) {
      console.log(rep);
      _me.title = rep.bpmForm.name;
      form.preview(rep.bpmForm.id, handlerJs);
      _me.data = rep.data;
      if (rep.permission) {
        _me.permission = rep.permission;
      }
      _me.html = rep.bpmForm.formHtml;
    };
    if (this.$route.query.formId) {
      form.previewDesignVue(this.$route.query.formId, handler);
    }
  },
  methods: {
    submit() {
      console.log(this.data);
      this.saveFormData();
    },
    //保存数据1
    saveFormData() {
      utils.getOnlineFormData(true).then(
        formDataStr => {
          console.log(formDataStr);
          let jsonData = {};
          jsonData.proInstId = this.instId;
          jsonData.data = Base64.encode(formDataStr);
          jsonData.expression = "";
          this.disabled = true;
          this.$confirm("确认修改表单数据?", "提示", {
            cancelButtonText: "取消",
            confirmButtonText: "确定",
            type: "warning",
            closeOnClickModal: false
          })
            .then(() => {
              this.$store
                .dispatch("storeProcess/saveFormData", jsonData)
                .then(resp => {
                  if (resp && resp.state) {
                    this.$message.success("修改成功");
                    this.$router.go(-1);
                  } else {
                    let message =
                      resp && resp.message ? resp.message : "修改失败";
                    this.$message.error(message);
                  }
                });
            })
            .finally(() => {
              this.disabled = false;
            });
        },
        reason => {
          //TODO iframe表单
          if (reason == 3) {
            let formElementAry = document.getElementsByName("online-form");
            if (formElementAry && formElementAry.length == 1) {
              let frmInst = formElementAry[0].__vue__;

              let erritems = frmInst.$root.$validator.errors.items;
              let msg = "";
              for (let item of erritems) {
                let fieldLabel = "";
                if (item.field) {
                  fieldLabel = item.field;
                }
                if (item.field && item.field.indexOf("-") != -1) {
                  fieldLabel = item.field.substr(item.field.indexOf("-") + 1);
                }
                msg += fieldLabel + " " + item.msg + "<br/>";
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
          }
        }
      );
    }
  }
};
</script>

<style lang="scss" scoped>
>>> .form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

>>> .form-table > thead > tr > th,
>>> .form-table > tbody > tr > th {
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

>>> .form-table > tbody > tr > th > span,
>>> .form-table > thead > tr > th > span {
  color: #f00;
}

>>> .form-table > tbody > tr > th,
>>> .form-table > tbody > tr > td,
>>> .form-table > tfoot > tr > td,
>>> .form-table > thead > tr > th {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}

>>> .form-table-noBorder {
  border-top: 0px solid #ebeef5;
  border-left: 0px solid #ebeef5;
}

>>> .form-table-noBorder > tbody > tr > th,
>>> .form-table-noBorder > tbody > tr > td,
>>> .form-table-noBorder > tfoot > tr > td,
>>> .form-table-noBorder > thead > tr > th {
  border-right: 0px solid #ebeef5;
  border-bottom: 0px solid #ebeef5;
}

>>> .form-table > tfoot > tr > td {
  padding: 5px 10px;
}

.form-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 8px;
}

.form-container > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.formContent {
  height: calc(100vh - 46px - 50px);
  overflow-x: hidden;
  overflow-y: scroll;
}
.formBtn button {
  height: 50px;
}
.form-content {
  padding: 20px 0;
}

>>> div[aria-invalid="true"] + small,
>>> small.error-message {
  display: block;
  margin-top: 8px;
  color: #f56c6c;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
}
</style>
