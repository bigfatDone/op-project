<template>
  <el-main class="base-main">
    <div
      style="width:1080px;margin: 0px auto 0;background-color: #fff;padding:20px;"
    >
      <div class="form-container"><span>表单内容</span></div>
      <div class="form-content">
        <form v-if="html" data-vv-scope="custom-form">
          <online-form
            class="custom-form"
            :html="html"
            :data="data"
            :permission="permission"
            :isView="isView"
          />
        </form>
      </div>
      <div style="wdith:100%;text-align :center;padding-top:20px;">
        <el-button
          type="success"
          v-if="startFlow && startFlow != 'false'"
          @click="start"
          :disabled="disabled"
          >发起流程</el-button
        >
        <el-button type="primary" @click="boSave" :disabled="disabled"
          >保存</el-button
        >
        <el-button type="error" @click="close">返回</el-button>
      </div>
    </div>
  </el-main>
</template>
<script>
import OnlineForm from "@/components/flow/OnlineForm.vue";
import form from "@/api/formContent.js";
import utils from "@/utils.js";

export default {
  name: "formContent",
  props: ["templateKey", "action"],
  data() {
    return {
      html: null,
      data: null,
      permission: null,
      isView: true,
      disabled: false,
      boAlias: "",
      id: "",
      startFlow: false,
      defKey: "",
      formKey: ""
    };
  },
  components: { OnlineForm },
  methods: {
    //启动
    start() {
      utils.getOnlineFormData(true).then(formDataStr => {
        let data = { flowKey: this.defKey };
        data.data = Base64.encode(formDataStr);
        this.disabled = true;
        this.$store
          .dispatch("storeProcess/start", data)
          .then(() => {
            this.close(true);
          })
          .catch(() => {
            this.disabled = false;
          });
      });
    },
    //保存
    boSave() {
      utils.getOnlineFormData(false).then(formDataStr => {
        let _me = this;
        let data = {
          boAlias: this.boAlias,
          boData: utils.parseToJson(formDataStr)
        };
        this.disabled = true;
        this.$store.dispatch("form/boSave", data).then(result => {
          if (result.state) {
            this.$message.success(result.message);
            this.close(true);
          } else {
            this.disabled = false;
          }
        });
      });
    },
    //关闭窗口
    close(isDelay) {
      let _me = this;
      if (isDelay === true) {
        setTimeout(function() {
          _me.$router.go(-1);
        }, 2000);
      } else {
        _me.$router.go(-1);
      }
    }
  },
  created() {
    var $ = require("jquery");
    this.id = utils.getUrlKey("id");
    let _me = this;
    let handlerJs = function(rep) {
      const currentUser = _me.$store.state.login.currentUser;

      let data = _me.data;
      eval(rep.diyJs);
    };

    let handler = function() {
      let data = {
        formKey: _me.formKey,
        boAlias: _me.boAlias,
        id: _me.id ? _me.id : "",
        action: _me.action
      };
      _me.$store.dispatch("form/getTemplateForm", data).then(rep => {
        if (rep.result) {
          _me.data = rep.data;
          if (rep.permission) {
            _me.permission = rep.permission;
          }
          _me.html = rep.form.formHtml;
        }
      });
    };

    this.$store
      .dispatch("form/getBpmDataTemplateInfo", {
        templateKey: this.templateKey
      })
      .then(result => {
        if (result.state) {
          _me.boAlias = result.value.boDefAlias;
          _me.defKey = result.value.defId;
          _me.formKey = result.value.formKey;
          if (result.value.manageField) {
            let re = JSON.parse(result.value.manageField);
            re.forEach(item => {
              if (item.name == "startFlow") {
                this.startFlow = true;
              }
            });
          } else {
            this.startFlow = true;
          }
          handler();
        }
      });
  }
};
</script>

<style lang="stylus" scoped>
.base-main {
  background-color: #e9eef3;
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

>>> .form-table > tfoot > tr > td {
  padding: 5px 10px;
}

.form-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 10px;
}

.form-container > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.form-content {
  padding: 11px 0;
}

>>> div[aria-invalid='true'] + small, >>> small.error-message {
  display: block;
  margin-top: 8px;
  color: #f56c6c;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
}
</style>
