<template>
  <div class="appForm" :style="appFormStyle">
    <div v-if="onlineForm.showOnlineForm">
      <div class="formContent" :style="formContentStyle">
        <OnlineForm
          ref="onlineForm"
          class="custom-form"
          :html="onlineForm.html"
          :data="onlineForm.data"
          :permission="onlineForm.permission"
        />
      </div>
      <div class="formBtn" v-if="onlineForm.btns.length">
        <van-button
          v-for="(item, index) in onlineForm.btns"
          color="#ff976a"
          :key="index"
          @click="clickBtn(item)"
          >{{ item.name }}</van-button
        >
      </div>
    </div>
  </div>
</template>

<script>
import OnlineForm from "@/components/flow/OnlineForm.vue";
import utils from "@/utils.js";
import req from "@/request.js";
const wx = window["wx"];
export default {
  name: "appForm",
  props: [
    "statusId",
    "statusCode",
    "dataId",
    "viewDetail",
    "noSetScrollHeight",
    "flowId",
    "type",
    "appId",
    "formKey",
    "version",
    "projectDetail",
    "allAppInfo",
    "taskDetail",
    "formAndBo",
    "tributaryTaskData"
  ],
  components: { OnlineForm },
  data() {
    return {
      onlineForm: {
        showOnlineForm: false,
        diyJs: "",
        html: "",
        permission: "",
        data: ""
      },
      formScrollbar: 0,
      btnHeight: 50,
      formLoading: null,
      appConfig: {
        appId: "",
        formKey: "",
        version: ""
      },
      appIdList: [],
      formAndBOList: []
    };
  },
  computed: {
    formContentStyle() {
      let overflowX = "hidden";
      let overflowY = "scroll";
      if (this.noSetScrollHeight) {
        overflowX = "unset";
        overflowY = "unset";
      }
      return `overflowX: ${overflowX}; overflowY: ${overflowY}`;
    },
    appFormStyle() {
      if (this.noSetScrollHeight) {
        return `height: unset`;
      } else {
        return `height: calc(100vh - ${this.formScrollbar}px);`;
      }
    },
    userInfo() {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    },
    statusIdCode() {
      if (this.statusCode) {
        return this.statusCode;
      } else {
        return this.statusId;
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.formScrollbar = document.getElementsByClassName(
        "appForm"
      )[0].offsetTop;
    });
  },
  methods: {
    getAppInfo() {
      return new Promise((resolve, reject) => {
        if (this.type === "mainStreamTask") {
          this.appConfig.appId = this.allAppInfo.mainTaskId;
          this.appConfig.formKey = this.allAppInfo.mainTaskFormKey;
          this.appConfig.version = this.allAppInfo.mainTaskVersion;
        } else if (this.type === "tributaryTask") {
          this.appConfig.appId = this.allAppInfo.sideTaskId;
          this.appConfig.formKey = this.allAppInfo.sideTaskFormKey;
          this.appConfig.version = this.allAppInfo.sideTaskVersion;
        } else if (this.type === "mainStreamProject") {
          this.appConfig.appId = this.allAppInfo.mainDetailId;
          this.appConfig.formKey = this.allAppInfo.mainDetailFormKey;
          this.appConfig.version = this.allAppInfo.mainDetailVersion;
        } else if (this.type === "tributaryProject") {
          this.appConfig.appId = this.allAppInfo.sideDetailId;
          this.appConfig.formKey = this.allAppInfo.sideDetailFormKey;
          this.appConfig.version = this.allAppInfo.sideDetailVersion;
        } else {
          this.appConfig.appId = this.appId;
          this.appConfig.formKey = this.formKey;
          this.appConfig.version = this.version;
        }
        const key = ["appId", "formKey", "version"];
        let hadAppKey = true;
        let noAppKey = [];
        key.forEach(item => {
          if (!this.appConfig[item]) {
            hadAppKey = false;
            noAppKey.push(item);
          }
        });
        if (!hadAppKey) {
          this.$message(`当前${noAppKey.join(",")}不存在，请联系管理员`);
          reject(false);
        } else {
          resolve(true);
        }
      });
    },
    async showForm() {
      await this.getAppInfo();
      this.formLoading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      await this.getFormAndBO();
      await this.getCurrentFormAndBO();
      if (this.onlineForm.diyJs) {
        let _me = this;
        for (let key in window.context) {
          this[key] = window.context[key];
        }
        this.allAppInfo = this.allAppInfo;
        this.allAppInfo.currentTributaryFlowId = this.flowId;
        this.data = this.onlineForm.data;
        this.permission = this.onlineForm.permission;
        eval(this.onlineForm.diyJs);
      }
      this.onlineForm.showOnlineForm = true;
      if (!this.onlineForm.btns.length) {
        this.btnHeight = 0;
      }
      if (!this.noSetScrollHeight) {
        this.$nextTick(() => {
          document.getElementsByClassName(
            "formContent"
          )[0].style.height = `calc(100vh - ${this.formScrollbar}px - ${this.btnHeight}px)`;
        });
      }
      this.$nextTick(() => {
        this.formLoading.close();
      });
    },
    getFormAndBO() {
      return new Promise(resolve => {
        if (this.formAndBo) {
          this.formAndBOList = this.formAndBOList.concat(this.formAndBo);
          resolve(true);
          return;
        }
        let ajaxParams = {
          id: this.appConfig.appId,
          pcForm: false
        };
        if (this.dataId) {
          ajaxParams.dataId = this.dataId;
        }
        ajaxParams.appVersion = this.appConfig.version;
        this.$http
          .post(
            window.context.portal + `/assp/commonFormAppRel/v1/getFormAndBO`,
            ajaxParams
          )
          .then(res => {
            this.formAndBOList.push(res.data.data);
            resolve(true);
          });
      });
    },
    getCurrentFormAndBO() {
      return new Promise(resolve => {
        let currentFormAndBO = {};
        this.formAndBOList.forEach(item => {
          for (let key in item) {
            if (key === this.appConfig.appId) {
              currentFormAndBO = item[key];
            }
          }
        });
        const { form, data, appConfig } = currentFormAndBO;
        this.onlineForm.html = form.formHtml;
        this.onlineForm.diyJs = form.diyJs;
        this.onlineForm.data = data;
        if (this.dataId && data[this.dataId]) {
          this.onlineForm.data = data[this.dataId];
        }
        this.onlineForm.btns = [];
        if (Array.isArray(this.statusIdCode)) {
          // 支流详情表单
          this.onlineForm.btns = [];
          let permissionList = [];
          appConfig.statusList.forEach(status => {
            this.statusIdCode.forEach(statusIdCode => {
              if (
                status.id === statusIdCode ||
                status.statusCode === statusIdCode
              ) {
                permissionList.push(status.permission);
              }
            });
          });
          this.setPermissionList(permissionList);
        } else if (!this.statusIdCode) {
          // 主流详情表单
          if (appConfig.statusList[0].buttonConf) {
            this.onlineForm.btns = JSON.parse(
              appConfig.statusList[0].buttonConf
            );
          }
          this.onlineForm.permission = appConfig.statusList[0].permission;
          if (this.viewDetail) {
            this.setPermission("r");
            if (this.viewDetailNeedBackBtn) {
              this.onlineForm.btns = [{ name: "返回", alias: "backLastPage" }];
            } else {
              this.onlineForm.btns = [];
            }
          }
        } else {
          appConfig.statusList.forEach(item => {
            if (
              item.id === this.statusIdCode ||
              item.statusCode === this.statusIdCode
            ) {
              this.onlineForm.btns = JSON.parse(item.buttonConf);
              this.onlineForm.permission = item.permission;
              if (this.isAdmin) {
                this.setPermission("w");
              } else if (this.viewDetail) {
                this.setPermission("r");
                if (this.viewDetailNeedBackBtn) {
                  this.onlineForm.btns = [
                    { name: "返回", alias: "backLastPage" }
                  ];
                } else {
                  this.onlineForm.btns = [];
                }
              }
            }
          });
        }
        resolve(true);
      });
    },
    setPermission() {
      for (let key in this.onlineForm.permission.fields) {
        for (let keyChildren in this.onlineForm.permission.fields[key]) {
          if (this.onlineForm.permission.fields[key][keyChildren] !== "n") {
            this.onlineForm.permission.fields[key][keyChildren] = "r";
          }
        }
      }
    },
    setPermissionList(data) {
      data.forEach(item => {
        for (let key in item.fields) {
          for (let keyChildren in item.fields[key]) {
            if (item.fields[key][keyChildren] !== "n") {
              item.fields[key][keyChildren] = "r";
            }
          }
        }
      });
      let targetPermission = data[0];
      data.forEach((item, index) => {
        if (index > 0) {
          for (let key in item.fields) {
            for (let keyChildren in item.fields[key]) {
              if (item.fields[key][keyChildren] === "r") {
                targetPermission.fields[key][keyChildren] = "r";
              }
            }
          }
        }
      });
      this.onlineForm.permission = targetPermission;
    },
    async clickBtn(item) {
      if (item.alias === "backLastPage") {
        this.goBackFn();
        return;
      }
      let beforeScript = item.beforeScript; //前置脚本
      let scriptResult = await this.tempScript(beforeScript);
      if (scriptResult) {
        utils.getOnlineFormData(true).then(
          async () => {
            let afterScript = item.afterScript; //后置接口脚本
            if (afterScript) {
              this.tempScript(afterScript);
            } else {
              if (item.alias === "agree") {
                await this.testTaskIsHandle();
                await this.saveData();
                await this.submitTask();
              }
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
          }
        );
      }
    },
    testTaskIsHandle() {
      return new Promise((resolve, reject) => {
        req
          .get(
            `${req.getContext().ssms}/projectTask/get?id=${
              this.$route.params.id
            }`
          )
          .then(result => {
            const res = result.data;
            if (res.status) {
              let projectTaskProcessBizIdList = [];
              if (res.data.projectTaskProcessBizId) {
                projectTaskProcessBizIdList = res.data.projectTaskProcessBizId.split(
                  ","
                );
              }
              let hadTest = false;
              let message = "";
              if (res.data.instanceStatus === "PAUSE") {
                message = "此项目已暂停，请联系项目管理员！";
              } else if (
                (res.data.projectFlowType === "MAINSTREAM" &&
                  res.data.instanceStatus === "TERMINATED") ||
                (res.data.projectFlowType === "TRIBUTARY" &&
                  res.data.flowStatus === "TERMINATED") ||
                res.data.instanceStatus === "TERMINATED"
              ) {
                message = "此项目已终止，不可处理！";
              } else if (res.data.status !== "未处理") {
                message = `任务${res.data.status}，不能处理`;
              } else if (!projectTaskProcessBizIdList.length) {
                message = `任务未配置责任人，不能处理`;
              } else if (
                !projectTaskProcessBizIdList.includes(this.userInfo.userId)
              ) {
                message = `您不是该任务的责任人，不能处理`;
              } else {
                hadTest = true;
              }
              if (hadTest) {
                resolve(true);
              } else {
                this.$message(message);
                reject(false);
              }
            } else {
              this.$message(res.message);
              reject(false);
            }
          });
      });
    },
    saveData() {
      return new Promise((resolve, reject) => {
        req
          .post(
            `${req.getContext().portal}/form/formBus/v1/saveData?formKey=${
              this.appConfig.formKey
            }&projectInstanceId=${this.dataId}`,
            this.onlineForm.data
          )
          .then(res => {
            if (res.data.state) {
              resolve(true);
            } else {
              this.$message(res.data.message);
              reject(false);
            }
          });
      });
    },
    submitTask() {
      return new Promise((resolve, reject) => {
        req
          .get(
            `${req.getContext().ssms}/projectTask/complete?id=${
              this.$route.params.id
            }`
          )
          .then(taskRes => {
            if (taskRes.data.status) {
              this.goBackFn(true);
              this.$message.success(taskRes.data.message);
              resolve(true);
            } else {
              this.$message(taskRes.data.message);
              reject(false);
            }
          });
      });
    },
    goBackFn(isHandle) {
      if (this.$route.query.toCloseWebview) {
        let wxTime = 0;
        if (isHandle) wxTime = 1000;
        setTimeout(() => {
          wx.closeWindow();
        }, wxTime);
      } else {
        this.$router.go(-1);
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

<style lang="scss" scoped>
.appForm {
  .formContent {
    overflow-x: hidden;
    overflow-y: scroll;
  }
  .formBtn {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    height: 50px;
    background-color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 1px 6px #ddd;
    button {
      margin-right: 30px;
      height: 30px;
    }
    button:last-child {
      margin: unset;
    }
  }
}
</style>
