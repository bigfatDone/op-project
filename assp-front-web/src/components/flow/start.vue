<template>
  <el-container class="start-container">
    <el-header height="48px" class="task-header">
      <el-row>
        <el-col :span="12" :offset="6" class="top-subject-col">
          <h3>发起{{ flowName }}</h3>
        </el-col>
      </el-row>
    </el-header>
    <el-scrollbar :style="'height:' + formContentHeight + 'px;'">
      <el-main style="margin: 0px auto;width: 100%;overflow: hidden;">
        <FormContent
          :handleShowStartBtn="handleShowStartBtn"
          :defId="defId"
          :proInstId="instId"
          ref="formContent"
        />
      </el-main>
    </el-scrollbar>
    <div
      style="width:100%;text-align :center;padding:20px;position: fixed; bottom: 0px;background-color: #fff;"
    >
      <el-divider></el-divider>
      <el-button
        style="margin-left: -20%;"
        v-if="isShowStartBtn"
        type="success"
        @click="start"
        :disabled="disabled"
        >提交申请</el-button
      >
      <el-button v-if="isShowDraftBtn" type="primary" @click="saveDraft"
        >保存</el-button
      >
      <el-button type="defult" @click="$router.back()">返回</el-button>
    </div>

    <!-- 选择路径跳转 -->
    <TaskSelectDestination
      ref="taskSelectDestination"
      taskId=""
      :defId="defId"
      :instId="instId"
      :leaderId="leaderId"
    />
  </el-container>
</template>

<script>
import { mapState, mapActions } from "vuex";
import TaskSelectDestination from "@/components/flow/task/taskSelectDestination.vue";
import utils from "@/utils.js";
import { Base64 } from "js-base64";
import req from "@/request.js";
import FormContent from "@/components/flow/formContent.vue";

export default {
  name: "start",
  components: {
    FormContent,
    TaskSelectDestination
  },
  props: ["defId", "instId", "leaderId"],
  data() {
    return {
      disabled: false,
      nodeDef: {},
      flowId: "",
      isShowStartBtn: true,
      flowName: "",
      formContentHeight: 300,
      afterJumpNodes: null,
      extraConfig: {
        noPersonSelect: false,
        exceptSelectNodeIds: []
      },
      myDjRequestListRoute: "myDjRequestList"
    };
  },
  computed: {
    ...mapState({
      curOrgPost: state => state.user.postCharge
    }),
    isShowDraftBtn({ nodeDef }) {
      return (
        nodeDef.buttons &&
        nodeDef.buttons.some(_ => {
          return _.alias === "saveDraft";
        })
      );
    }
  },
  mounted() {
    let _this = this;
    //如果该字段的校验受另一个字段影响。则监听另一个字段控件发布的值改变事件
    this.$root.$on("startFlowBtnChange", function(value) {
      _this.isShowStartBtn = value;
    });
  },
  methods: {
    handleShowStartBtn(value) {
      this.isShowStartBtn = value;
    },
    // 准备数据
    handleData(formDataStr) {
      let data = { defId: this.defId };
      if (formDataStr.businessKey) {
        data.businessKey = formDataStr.businessKey;
        data.sysCode = formDataStr.sysCode;
        if (formDataStr.vars) {
          data.vars = formDataStr.vars;
        }
      } else {
        data.data = Base64.encode(formDataStr);
      }
      data.supportMobile = 0;
      if (this.instId) {
        data.proInstId = this.instId;
      }
      if (this.curOrgPost && this.curOrgPost.org) {
        data.startOrgId = this.curOrgPost.org.id;
      }
      if (window.urgentStateValue) {
        data.urgentStateValue = window.urgentStateValue;
      }
      if (this.leaderId && this.leaderId != 0) {
        data.agentLeaderId = this.leaderId;
      }
      return data;
    },

    tempScript(script) {
      if (script == undefined || script == "") {
        return true;
      }
      let _this = this;
      let _req = req;
      let boData = _this.$refs.formContent.data;
      function evil() {
        let Fn = Function("_req", "boData", "_this", script); //一个变量指向Function，防止有些前端编译工具报错
        let result = Fn(_req, boData, _this);
        return result;
      }
      let resultValue = evil();
      return resultValue;
    },

    //启动
    async start() {
      //前置脚本写法 前置脚本有可能异步 需要提前禁用按钮
      this.disabled = true;
      let item = utils.indexOfList(this.nodeDef.buttons, "alias", "startFlow");
      let beforeScript = item.beforeScript; //前置脚本
      let scriptResult = await this.tempScript(beforeScript);
      this.disabled = false;
      if (scriptResult) {
        utils.getOnlineFormData(true).then(
          async formDataStr => {
            let afterScript = item.afterScript; //后置脚本
            let afterScriptResult = await this.tempScript(afterScript);
            if (afterScriptResult) {
              if (
                !this.nodeDef.localProperties.jumpType &&
                !this.nodeDef.localProperties.choiceExcutor
              ) {
                let data = this.handleData(formDataStr);
                this.$loading({ fullscreen: true });
                this.$store
                  .dispatch("storeProcess/start", data)
                  .then(() => {
                    this.$loading().close();
                    if (this.$route.query.name === "changeSent") {
                      this.$router.go(-1);
                    } else {
                      this.$router.push(`/${this.myDjRequestListRoute}`);
                    }
                    /*if (JSON.stringify(this.$route.query) == '{}') {
                      // this.$router.go(-1)
                    } else {
                      this.$router.push('/myDjRequestList')
                    }*/
                  })
                  .catch(() => {
                    this.disabled = false;
                    this.$loading().close();
                  });
              } else {
                this.$loading({ fullscreen: true });
                this.disabled = true;
                this.$store
                  .dispatch("storeProcess/getAfterJumpNodes", {
                    taskId: "",
                    data: Base64.encode(formDataStr),
                    defId: this.defId || "",
                    instId: this.instId || ""
                  })
                  .then(data => {
                    this.disabled = false;
                    this.afterJumpNodes = data;
                    this.$loading().close();
                    if (
                      this.extraConfig.noPersonSelect ||
                      data.afterNodes.length == 0 ||
                      (data.afterNodes.length == 1 &&
                        data.afterNodes[0].excutorList != undefined &&
                        data.afterNodes[0].excutorList.length > 0)
                    ) {
                      let startData = this.handleData(formDataStr);
                      this.disabled = true;
                      this.$loading({ fullscreen: true });
                      this.$store
                        .dispatch("storeProcess/start", startData)
                        .then(() => {
                          /*if (JSON.stringify(this.$route.query) == '{}') {
                          this.$router.go(-1)
                        } else {
                          this.$router.push('/myDjRequestList')
                        }*/
                          this.$loading().close();
                          this.$router.push(`/${this.myDjRequestListRoute}`);
                        })
                        .catch(() => {
                          this.$loading().close();
                          this.disabled = false;
                        });
                    } else {
                      let formData = {};
                      if (formDataStr.businessKey) {
                        formData = formDataStr;
                        formData.data = "";
                      } else {
                        formData.data = Base64.encode(formDataStr);
                      }
                      this.$refs.taskSelectDestination.showDailog(
                        formData,
                        "",
                        "",
                        "",
                        {
                          exceptSelectNodeIds: this.extraConfig
                            .exceptSelectNodeIds,
                          afterJumpNodes: this.afterJumpNodes
                        }
                      ); //父组件调用子组件方法
                    }
                  })
                  .catch(() => {
                    this.disabled = false;
                    this.$loading().close();
                  });
              }
            }
          },
          reason => {
            //TODO iframe表单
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
      } else {
        this.disabled = false;
      }
    },
    //保存
    saveDraft() {
      utils.getOnlineFormData(false).then(
        formDataStr => {
          let data = this.handleData(formDataStr);
          this.$loading({ fullscreen: true });
          this.$store.dispatch("storeProcess/saveDraft", data).then(() => {
            this.$loading().close();
            if (this.$route.query.name === "changeSent") {
              this.$router.go(-1);
            } else {
              this.$router.push(`/${this.myDjRequestListRoute}`);
            }
          });
        },
        reason => {
          if (reason == 1) {
            this.$message.warning("未获取到表单信息.");
          } else if (reason == 5) {
            this.$message.warning("处理业务数据超时！");
          }
        }
      );
    },
    //返回
    back() {
      /*if (JSON.stringify(this.$route.query) == '{}') {
				this.$router.go(-1)
			} else {
				this.$router.push('/myDjRequestList')
			}*/
      this.$router.push(`/${this.myDjRequestListRoute}`);
    }
  },
  created() {
    //取发起节点的属性用于判断是否可以选择路径跳转
    this.$store
      .dispatch("storeProcess/getCurNodeProperties", {
        defId: this.defId || "",
        instId: this.instId || "",
        taskId: ""
      })
      .then(NodeDef => {
        this.nodeDef = NodeDef;
      });
    //根据流程定义id 获取流程名称
    this.$store
      .dispatch("storeProcess/getFlowNameByid", this.defId)
      .then(res => {
        this.flowName = res.name;
        if (
          res.extProperty &&
          res.extProperty.length &&
          res.extProperty[1] &&
          res.extProperty[1].name == "djTask"
        ) {
          this.myDjRequestListRoute = "myDjRequestListNew";
        }
      });

    if (window.innerHeight) {
      this.formContentHeight = window.innerHeight;
    } else if (document.body && document.body.clientHeight) {
      this.formContentHeight = document.body.clientHeight;
    }
    this.formContentHeight = this.formContentHeight - 250;
  }
};
</script>
<style lang="stylus" scoped>
.el-main {
	padding: 0;
}

.el-header {
	padding: 0;
}
.task-header{
	background-color: #e9eef3;
}

.top-subject-col > h3 {
	text-align: center;
	color: #666;
}

.top-btns-col {
	padding-right: 6px;
	height: 48px;
	line-height: 48px;
	text-align: right;
}

.top-btns-col > button {
	color: #666;
}

.top-btns-col > button >>> span {
	margin-left: 3px;
}

.top-btns-col > button:hover {
	color: #2761ff;
}

.text {
	font-size: 14px;
}

.item {
	padding: 18px 0;
}

.start-container ::v-deep .el-scrollbar .el-scrollbar__wrap {
  overflow-x: hidden;
}
</style>
<style lang="scss">
.gongchengDialog {
  width: 70vw;
  height: 90vh;
}
</style>
