<template>
  <div calss="start-container">
    <HeaderBar>
      <span slot="title">{{ subject || "ASSP点将" }}</span>
    </HeaderBar>
    <el-scrollbar
      :style="'height:' + formContentHeight + 'px;'"
      id="resultScroll"
      ref="celia"
    >
      <div style="padding-bottom: 40px;" calss="msglistbody">
        <FormContent :defId="defId" :proInstId="proInstId" ref="formContent" />
      </div>
    </el-scrollbar>
    <div class="footer">
      <el-button
        icon="passed"
        @click="start"
        type="primary"
        size="small"
        :disabled="disabled"
        >提交申请</el-button
      >
      <el-button
        size="small"
        @click="saveDraft"
        icon="coupon-o"
        :disabled="disabled"
        v-if="isReturnAssignUrl"
        >保存</el-button
      >
      <!-- 选择路径跳转 -->
      <TaskSelectDestination
        ref="taskSelectDestination"
        taskId=""
        :defId="defId"
        :instId="instId"
        :leaderId="leaderId"
      />
    </div>
  </div>
</template>

<script>
import { mapState, mapActions } from "vuex";
import FormContent from "@/components/flow/FormContent.vue";
import TaskSelectDestination from "@/components/flow/task/TaskSelectDestination.vue";
import utils from "@/utils.js";
import { Base64 } from "js-base64";
import { debuglog } from "util";
import { Notify } from "vant";
import req from "@/request.js";
import { Cell } from "vant";

export default {
  name: "start",
  components: {
    FormContent,
    Notify,
    TaskSelectDestination,
    [Cell.name]: Cell
  },
  props: ["defId", "instId", "leaderId"],
  data() {
    return {
      disabled: false,
      nodeDef: {},
      flowId: "",
      proInstId: "",
      isShowStartBtn: true,
      formContentHeight: 500,
      afterJumpNodes: null,
      extraConfig: {
        noPersonSelect: false,
        exceptSelectNodeIds: []
      },
      maxHeight: null,
      subject: "",
      isReturnAssignUrl: true
    };
  },
  computed: mapState({
    curOrgPost: state => state.user.postCharge
  }),
  mounted() {
    let _this = this;
    //如果该字段的校验受另一个字段影响。则监听另一个字段控件发布的值改变事件
    this.$root.$on("startFlowBtnChange", function(value) {
      _this.isShowStartBtn = value;
    });
    if (this.getQueryString("subject")) {
      this.subject =
        this.getQueryString("subject") === "0" ? "主动报名" : "申请新增人员";
      this.isReturnAssignUrl = false;
    }
    this.$nextTick(() => {
      document
        .querySelector("#resultScroll .el-scrollbar__wrap")
        .addEventListener("scroll", _this.handleScroll, true);
    });
    setTimeout(() => {
      window.addEventListener("resize", () => {
        this.initHeight();
      });
      window.addEventListener("focusin", () => {
        //软键盘弹起事件 console.log("键盘弹起")
      });
      // 苹果
      window.addEventListener("focusout", () => {
        this.initHeight();
      });
    }, 1000);
  },
  methods: {
    handleScroll() {
      if (document.querySelector(".el-tooltip__popper.is-light")) {
        document.querySelector(".el-tooltip__popper.is-light").style.display =
          "none";
      }
    },
    getQueryString(name) {
      var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)", "i");
      var r = window.location.search.substr(1).match(reg);
      if (r != null) return decodeURI(r[2]);
      return null;
    },
    initHeight() {
      if (window.innerHeight) {
        this.formContentHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.formContentHeight = document.body.clientHeight;
      }
      this.formContentHeight = this.formContentHeight - 50;
      if (!this.maxHeight) {
        this.maxHeight = this.formContentHeight;
      }
      if (this.maxHeight) {
        this.formContentHeight = this.maxHeight;
      }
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
      if (this.instId) {
        data.proInstId = this.instId;
      }
      data.supportMobile = 1;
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
      let item = utils.indexOfList(this.nodeDef.buttons, "alias", "startFlow");
      let beforeScript = item.beforeScript; //前置脚本
      this.$loading({ fullscreen: true });
      let scriptResult = await this.tempScript(beforeScript);
      this.$loading().close();
      if (scriptResult) {
        utils.getOnlineFormData(true).then(
          formDataStr => {
            if (
              !this.nodeDef.localProperties.jumpType &&
              !this.nodeDef.localProperties.choiceExcutor
            ) {
              let data = this.handleData(formDataStr);
              this.disabled = true;
              this.$loading({ fullscreen: true });
              this.$store
                .dispatch("storeProcess/start", data)
                .then(() => {
                  this.$loading().close();
                  // this.$router.push("/home");
                  if (this.isReturnAssignUrl) {
                    this.$router.push("/home");
                  } else {
                    let meetingInfoId = sessionStorage.getItem("meetingInfo");
                    this.$router.push(
                      "/closetEnrollDetail?id=" + meetingInfoId + "&active=1"
                    );
                  }
                })
                .catch(() => {
                  this.$loading().close();
                  this.disabled = false;
                });
            } else {
              this.$loading({ fullscreen: true });
              this.$store
                .dispatch("storeProcess/getAfterJumpNodes", {
                  taskId: "",
                  data: Base64.encode(formDataStr),
                  defId: this.defId || "",
                  instId: this.instId || ""
                })
                .then(data => {
                  this.afterJumpNodes = data;
                  this.$loading().close();
                  if (
                    this.extraConfig.noPersonSelect ||
                    data.afterNodes.length == 0 ||
                    (data.afterNodes.length == 1 &&
                      data.afterNodes[0].excutorList != undefined &&
                      data.afterNodes[0].excutorList.length == 1)
                  ) {
                    let data = this.handleData(formDataStr);
                    this.disabled = true;
                    this.$store
                      .dispatch("storeProcess/start", data)
                      .then(() => {
                        this.$router.push("/home");
                      })
                      .catch(() => {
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
                });
            }
          },
          reason => {
            //TODO iframe表单
            if (reason == 1) {
              Notify({ type: "warning", message: "未获取到表单信息" });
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
              Notify({ type: "warning", message: "请正确的填写表单内容" });
            } else if (reason == 5) {
              Notify({ type: "warning", message: "处理业务数据超时" });
            }
          }
        );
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
            if (JSON.stringify(this.$route.query) == "{}") {
              this.$router.go(-1);
            } else {
              this.$router.push("/home");
            }
          });
        },
        reason => {
          if (reason == 1) {
            Notify({ type: "warning", message: "未获取到表单信息" });
          } else if (reason == 5) {
            Notify({ type: "warning", message: "处理业务数据超时" });
          }
        }
      );
    },
    //返回
    back() {
      if (JSON.stringify(this.$route.query) == "{}") {
        this.$router.go(-1);
      } else {
        this.$router.push("/home");
      }
    }
  },
  created() {
    this.proInstId = this.instId || "";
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
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      vm.initHeight(true);
    });
  },
  beforeRouteUpdate(to, from, next) {
    // 在当前路由改变，但是该组件被复用时调用
    // 举例来说，对于一个带有动态参数的路径 /foo/:id，在 /foo/1 和 /foo/2 之间跳转的时候，
    // 由于会渲染同样的 Foo 组件，因此组件实例会被复用。而这个钩子就会在这个情况下被调用。
    // 可以访问组件实例 `this`
    next(vm => {
      vm.initHeight(true);
    });
  }
};
</script>
<style lang="scss" scoped>
div >>> .van-grid-item__icon {
  font-size: 15px;
}

div >>> .van-grid-item__content {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-direction: normal;
  -ms-flex-direction: column;
  flex-direction: column;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  height: 50px;
  padding: 16px 8px;
  background-color: #f5f5f5;
}

.footer {
  text-align: center;
  height: 50px;
  position: fixed;
  bottom: 0;
  width: 100%;
  background-color: #f5f5f5;
  z-index: 2;
}

.footer button {
  margin-top: 10px;
}

div >>> .el-scrollbar .el-scrollbar__wrap {
  overflow-y: scroll;
  -webkit-overflow-scrolling: touch;
}
</style>
