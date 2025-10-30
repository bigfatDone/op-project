<template>
  <el-main class="base-main">
    <div
      style="width:1280px;margin: 32px auto 0;background-color: #fff;padding:20px;"
    >
      <div class="appForm">
        <el-scrollbar class="elScrollbar">
          <el-main style="margin: 0px auto;width: 100%;overflow: hidden;">
            <div v-if="onlineForm.showOnlineForm">
              <online-form
                ref="onlineForm"
                class="custom-form"
                :html="onlineForm.html"
                :data="onlineForm.data"
                :permission="onlineForm.permission"
              />
            </div>
          </el-main>
        </el-scrollbar>
        <div class="formBtn">
          <el-button v-for="(item, index) in onlineForm.btns" type="primary" :key="index" @click="clickBtn(item)">{{ item.name }}</el-button>
        </div>
      </div>
    </div>
  </el-main>
</template>

<script>
import utils from "@/utils";
import req from "@/request";
import OnlineForm from "@/components/flow/OnlineForm.vue";
export default {
  name: "appForm",
  components: {
    OnlineForm
  },
  data() {
    return {
      onlineForm: {
        showOnlineForm: false,
        diyJs: "",
        html: "",
        permission: "",
        data: ""
      },
      appId: "",
      statusId: "",
      dataId: "",
      formKey: "",
      version: ""
    };
  },
  mounted() {
    const queryArr = ["appId", "statusId", "dataId", "formKey", "version"];
    queryArr.forEach(item => {
      this[item] = this.$route.query[item];
    });
    this.showForm();
  },
  methods: {
    async showForm() {
      await this.getFormAndBO();
      if (this.onlineForm.diyJs) {
        let _me = this;
        this.data = this.onlineForm.data;
        this.permission = this.onlineForm.permission;
        eval(this.onlineForm.diyJs);
      }
      this.onlineForm.showOnlineForm = true;
      this.$nextTick(() => {
        const elScrollbarOffsetTop = document.getElementsByClassName("elScrollbar")[0].offsetTop;
        const elScrollbarOffsetHeight = document.getElementsByClassName("elScrollbar")[0].offsetHeight;
        if (elScrollbarOffsetTop + elScrollbarOffsetHeight + 100 > window.innerHeight) {
          document.getElementsByClassName("elScrollbar")[0].style.height = `calc(100vh - ${elScrollbarOffsetTop}px - 100px)`
        }
      });
    },
    getFormAndBO() {
      return new Promise((resolve) => {
        let ajaxParams = {
          id: this.appId,
          pcForm: true
        };
        if (this.dataId) {
          ajaxParams.dataId = this.dataId;
          ajaxParams.includData = true;
        }
        if (this.version) ajaxParams.appVersion = this.version
        this.$http
          .post(
            window.context.portal +
            `/assp/commonFormAppRel/v1/getFormAndBO`, ajaxParams
          )
          .then(res => {
            this.onlineForm.html = res.data.data.form.formHtml;
            this.onlineForm.diyJs = res.data.data.form.diyJs;
            this.onlineForm.data = res.data.data.data;
            res.data.data.appConfig.statusList.forEach((item) => {
              if(item.id === this.statusId) {
                this.onlineForm.btns = JSON.parse(item.buttonConf);
                this.onlineForm.permission = item.permission;
              }
            });
            resolve(true);
          })
      })
    },
    async clickBtn(item) {
      let beforeScript = item.beforeScript; //前置脚本
      let scriptResult = await this.tempScript(beforeScript);
      if (scriptResult) {
        utils.getOnlineFormData(true).then(
          () => {
            let afterScript = item.afterScript; //后置接口脚本
            if (afterScript) {
              this.tempScript(afterScript);
            } else {
              req
                .post(`${req.getContext().portal}/form/formBus/v1/saveData?formKey=${this.formKey}`, this.onlineForm.data)
                .then(res => {
                  if (res.data.state) {
                    this.$emit("getDataId", res.data.value);
                    this.$message.success(res.data.message);
                  } else {
                    this.$message(res.data.message);
                  }
                });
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
            } else if (reason == 5) {
              this.$message.warning("处理业务数据超时！");
            }
          })
      }
    },
    //执行前置脚本
    tempScript(script) {
      if (script == undefined || script == "") {
        return true;
      }
      let _this = this;
      let _req = req;
      let boData = this.onlineForm.data;
      function evil() {
        let Fn = Function("_req", "boData", "_this", script); //一个变量指向Function，防止有些前端编译工具报错
        let result = Fn(_req, boData, _this);
        return result;
      }

      let resultValue = evil();
      return resultValue;
    }
  }
};
</script>

<style scoped>
.formBtn {
  padding-top: 10px;
  text-align: center;
}
</style>
<style>
.appForm .el-scrollbar__wrap {
  overflow-x: hidden;
}
</style>
