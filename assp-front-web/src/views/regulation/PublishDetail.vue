<template>
  <el-main class="activity-page">
    <div style="min-width:1080px; margin: 0px auto 0; background-color: #fff;">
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
        <!-- <el-button
          type="success"
          v-if="startFlow && startFlow != 'false'"
          @click="start"
          :disabled="disabled"
          >发起流程</el-button
        > -->
        <el-button
          v-if="!$route.path.includes('/view')"
          type="primary"
          @click="boSave"
          :disabled="disabled"
          >发布</el-button
        >
        <el-button type="error" @click="close">返回</el-button>
      </div>
    </div>
  </el-main>
</template>
<script>
import { mapState } from "vuex";
import OnlineForm from "@/components/flow/OnlineForm.vue";
import utils from "@/utils.js";

export default {
  name: "formContent",
  props: ["action"],
  data() {
    return {
      id: "",
      html: null,
      data: null,
      permission: null,
      isView: true,
      disabled: false,
      startFlow: false,
      defKey: "",
      isShowForm: false,
      isEdit: false,
      formData: null,
      formKey: "",
      boAlias: ""
    };
  },
  components: { OnlineForm },
  computed: mapState({
    postMap: state => state.user.postMap || {},
    currentUser: state => {
      return state.login.currentUser ? state.login.currentUser : {};
    },
    curUser: state => state.user.currentUserDetail || {},
    curOrg: state => state.user.currentOrgDetail || {}
  }),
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
      utils.getOnlineFormData(true).then(formDataStr => {
        const formData = JSON.parse(formDataStr);
        let data = {
          // boAlias: this.boAlias,
          // boData: utils.parseToJson(formDataStr)
          id: this.id,
          classifySalesId: formData.zdfb.classify_sales_id,
          classifySalesName: formData.zdfb.classify_sales_name,
          type: formData.zdfb.type,
          year: formData.zdfb.year,
          receiver: JSON.stringify(formData.zdfb.receiver)
        };
        this.disabled = true;
        this.$http
          .post("${portal}/assp/institution/v1/publish", data)
          .then(res => {
            if (res.status) {
              this.$message.success("操作成功");
              this.$router.go(-1);
            }
          })
          .catch(err => {
            console.log(err);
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
    },
    // 获取子组件传值
    receiveFormInfo(val) {
      if (val.form_key && val.bo_alias) {
        this.boAlias = val.bo_alias;
        this.formKey = val.form_key;
        this.isShowForm = false;
        this.getForm(val);
      }
    },
    // 获取编辑的数据
    getRouterData() {
      if (this.$route.query) {
        let query = this.$route.query;
        this.id = query.id;
        this.formKey = query.formKey;
        this.boAlias = query.boAlias;
      }
    },
    getForm(val) {
      let _me = this;
      let data = {
        formKey: val ? val.form_key : _me.formKey,
        boAlias: val ? val.bo_alias : _me.boAlias,
        id: this.id,
        action: "add"
      };
      _me.$store.dispatch("form/getTemplateForm", data).then(rep => {
        if (rep.result) {
          _me.data = rep.data;
          // this.getData();
          if (rep.permission) {
            _me.permission = rep.permission;
          }
          _me.html = rep.form.formHtml;
          if (val) {
            _me.data.yxhdjbxx = Object.assign(_me.data.yxhdjbxx, val);
            _me.data.yxhdjbxx.process_key !== ""
              ? (_me.isShowForm = true)
              : (_me.isShowForm = false);
          } else {
            _me.isShowForm = true;
          }
          eval(rep.form.diyJs); //打开debugger
        }
      });
    },
    getData() {
      this.loading = true;
      this.$http
        .get("${portal}/assp/institution/v1/getJson?id=" + this.id)
        .then(res => {
          this.loading = false;
          if (res.status) {
            this.data.jtzdfb = Object.assign(this.data.jtzdfb, res.data);
          }
        })
        .catch(err => {
          console.log(err);
        });
    }
  },
  created() {
    this.getRouterData();
  },
  mounted() {
    if (this.id !== "") {
      this.getForm();
    }
  }
};
</script>

<style lang="stylus" scoped>
.activity-page {
  padding-top: 0;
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
