<template>
  <div>
    <div
      :class="[defId == undefined ? 'form-container' : 'form-container-not']"
      v-if="
        (urgentStateConf.conf && urgentStateConf.conf.length > 0) ||
          (formHelpFile && formHelpFile.length > 0)
      "
    >
      <!-- <span>审批内容</span> -->
      <div
        class="urgent_state_div"
        v-if="urgentStateConf.conf && urgentStateConf.conf.length > 0"
      >
        <span>紧急状态:</span>
        <span v-if="urgentStateConf.right == 'w'">
          <label
            :style="'color:' + c.color"
            class="radio-inline"
            v-for="c in urgentStateConf.conf"
            :key="c.state"
          >
            <input
              :value="c.state"
              type="radio"
              v-model="urgentStateConf.value"
            />
            {{ c.name }}
          </label>
        </span>
        <span v-if="urgentStateConf.right != 'w'">
          <span
            v-show="c.state == urgentStateConf.value"
            :style="'color:' + c.color"
            v-for="c in urgentStateConf.conf"
            :key="c.state"
            >{{ c.name }}</span
          >
        </span>
      </div>
      <div
        class="urgent_state_div"
        v-if="formHelpFile && formHelpFile.length > 0"
      >
        <el-button
          class="help"
          icon="el-icon-question"
          type="text"
          @click="previewHelpFile"
          >帮助</el-button
        >
      </div>
    </div>
    <div class="form-content">
      <form v-if="html && formType == 'INNER'" data-vv-scope="custom-form">
        <online-form
          class="custom-form"
          :html="html"
          :data="data"
          :permission="permission"
          :isView="isView"
          :nodeId="nodeId"
          :nodeName="nodeName"
          :collapseOpen="collapseOpen"
        />
      </form>
      <iframe
        v-if="htmlSrc && formType == 'FRAME'"
        v-iframetrigger
        id="frmFrame"
        frameborder="0"
        name="frmFrame"
        scrolling="no"
        width="100%"
        height="100%"
        :src="htmlSrc"
      ></iframe>
    </div>
    <!-- 预览压缩文件-->
    <FileTree ref="fileTreeSearch" :fileTree="fileTree" :fileId="fileId" />
    <!-- 预览pdf.word等文件格式 -->
    <Pdf ref="pdfSearch" :src="src" :fileId="fileId" />
    <!-- 预览excel.jpg.png.txt等文件格式 -->
    <IframeSrc ref="iframeSrcSearch" :iframeSrc="iframeSrc" :fileId="fileId" />
  </div>
</template>
<script>
import OnlineForm from "@/components/flow/OnlineForm.vue";
import form from "@/api/formContent.js";
import { Message } from "element-ui";
import { Loading } from "element-ui";
import Pdf from "@/components/common/pdf.vue";
import IframeSrc from "@/components/common/iframeSrc.vue";
import FileTree from "@/components/common/fileTree.vue";
import req from "@/request.js";
export default {
  name: "formContent",
  props: [
    "handleShowStartBtn",
    "instId",
    "taskId",
    "defId",
    "proInstId",
    "type",
    "readId",
    "readDoneId",
    "getFormData",
    "myReadType",
    "leaderId",
    "nodeId",
    "nodeName"
  ],
  data() {
    return {
      dataInstId: "",
      html: null,
      data: null,
      permission: null,
      isView: true,
      formType: "INNER",
      htmlSrc: null,
      urgentStateConf: {},
      formHelpFile: "",
      src: "",
      iframeSrc: "",
      files: [],
      fileId: "",
      fileTree: "",
      formData: "",
      portal: req.getContext().portal,
      collapseOpen: []
    };
  },
  watch: {
    urgentStateValue: function(newVal, oldVal) {
      if (window.urgentStateValue) {
        window.urgentStateValue.new = newVal;
      }
    }
  },
  methods: {
    previewHelpFile() {
      var id = this.formHelpFile[0].id;
      this.$store.dispatch("menu/onlinePreview", id).then(data => {
        this.fileId = id;
        if (data.result == "html") {
          this.iframeSrc = req.getContext().portal + data.pdfUrl;
          this.$refs.iframeSrcSearch.handleOpen();
        } else if (data.result == "txt") {
          this.iframeSrc = req.getContext().portal + data.TxtUrl;
          this.$refs.iframeSrcSearch.handleOpen();
        } else if (data.result == "picture") {
          this.iframeSrc = req.getContext().portal + data.currentUrl;
          this.$refs.iframeSrcSearch.handleOpen();
        } else if (data.result == "compress") {
          this.fileTree = JSON.parse(data.fileTree).childList;
          this.$refs.fileTreeSearch.handleOpen();
        } else {
          this.src = req.getContext().portal + data.pdfUrl;
          this.$refs.pdfSearch.handleOpen();
        }
      });
    },
    setFlowClassifyCode(res) {
      this.$store.dispatch("oftenFlow/setFlowClassifyCode", "");
      sessionStorage.removeItem("webformSession");
      let webformSession = { flowClassifyCode: "" };
      for (let key in res) {
        if (res[key]["classify_code"]) {
          this.$store.dispatch(
            "oftenFlow/setFlowClassifyCode",
            res[key]["classify_code"]
          );
          sessionStorage.setItem(
            "webformSession",
            JSON.stringify(webformSession)
          );
        }
      }
    }
  },
  computed: {
    urgentStateValue: function() {
      return this.urgentStateConf.value;
    }
  },
  components: { OnlineForm, Pdf, IframeSrc, FileTree },
  created() {
    let loadingInstance = Loading.service({ fullscreen: true }); //开始
    var $ = require("jquery");
    let _me = this;
    let handlerJs = function(rep) {
      const currentUser = _me.$store.state.login.currentUser;

      let data = _me.data;
      if (rep && rep.diyJs) {
        eval(rep.diyJs);
        _me.setFlowClassifyCode(_me.data);
        // djs子表
        if (
          _me.nodeId === "UserTask3" &&
          sessionStorage.getItem("eipDjsSelectorStorage")
        ) {
          const djsId = JSON.parse(
            sessionStorage.getItem("eipDjsSelectorStorage")
          )[0].id;
          _me.$store.dispatch("dj/saveStoreDjsId", djsId);
        }
      }
    };

    let handler = function(rep) {
      if (JSON.stringify(rep) == "{}") {
        Message.error("此流程还没有设置全局表单,请先设置全局表单!");
        loadingInstance.close(); // 结束
        return;
      }
      if (rep.resultMsg == "formEmpty" || rep.result == "formEmpty") {
        Message.error("此流程还没有设置表单,请先设置表单!");
        loadingInstance.close(); // 结束
        return;
      }
      _me.getFormData && _me.getFormData(rep);
      //_me.formId=rep.form.formId;
      if (rep.form && rep.form.type == "FRAME") {
        _me.htmlSrc = rep.form.formValue;
        _me.formType = rep.form.type;
      } else {
        form.preview(rep.form.formId, handlerJs);
        if (_me.formData) {
          _me.data = JSON.parse(Base64.decode(_me.formData));
        } else {
          _me.data = rep.data;
        }

        if (rep.permission) {
          const permissionObj = JSON.parse(rep.permission);
          let routeName = _me.$route.name;
          let permissionType;
          //如果是管理端进入，则将页面字段的权限修改为可编辑
          if (_me.type == "manage") permissionType = "w";
          //如果是详情页/传阅进入，则将页面字段的权限修改为只读
          else if (
            ["request", "read"].includes(_me.type) ||
            ["myRead", "defaultInst"].includes(routeName)
          )
            permissionType = "r";
          if (permissionObj.fields && permissionType) {
            for (var key in permissionObj.fields) {
              const bodef = permissionObj.fields[key];
              if (bodef) {
                for (var fname in bodef) {
                  if (permissionType == "w" || bodef[fname] != "n")
                    bodef[fname] = permissionType;
                }
              }
              permissionObj.fields[key] = bodef;
            }
          }
          _me.permission = permissionObj;
        }
        _me.html = rep.form.formHtml;
        if (rep.form.helpFile) {
          _me.formHelpFile = JSON.parse(rep.form.helpFile);
        }

        if (_me.html.split('ref="next_step_check_').length > 1) {
          _me.$root.$emit("startFlowBtnChange", false);
        }
      }
      loadingInstance.close(); // 结束
    };
    this.$store
      .dispatch("storeProcess/getUrgentStateConf", {
        defId: this.defId,
        instId: this.instId,
        taskId: this.taskId
      })
      .then(data => {
        if (data.conf) {
          try {
            data.conf = JSON.parse(data.conf);
          } catch (error) {
            data.conf = eval("(" + data.conf + ")");
          }
          window.urgentStateValue = { old: data.value };
          if (!data.value) {
            for (let index = 0, c; (c = data.conf[index++]); ) {
              if (c.default) {
                data.value = c.state;
                break;
              }
            }
          }
          _me.urgentStateConf = data;
        }
      });
    if (this.taskId) {
      this.$store
        .dispatch("storeProcess/getNotice", this.taskId)
        .then(tasks => {
          if (tasks.bpmTask.bpmnInstId) {
            form.taskDetail(
              { taskId: this.taskId, leaderId: this.leaderId },
              handler
            );
          } else {
            form.getInstFormAndBO(tasks.bpmTask.procInstId, handler);
          }
        });
    } else if (this.instId) {
      this.isView = false;
      if ("request" == this.type) {
        form.getInstFormAndBO(
          { instId: this.instId, getStartForm: true },
          handler
        );
      } else if ("read" == this.type || this.myReadType) {
        const this_ = this;
        if (this.readId) {
          //知会待办
          //根据待办知会任务主键ID获取任务ID
          this.$store
            .dispatch("storeProcess/getBpmTaskNoticeById", this_.readId)
            .then(row => {
              if (row.taskId) {
                //根据任务Id获取审批历史数据（只有一条）
                this.$store
                  .dispatch("storeProcess/getTaskKeyByTaskId", row.taskId)
                  .then(res => {
                    if (res.formData) {
                      this_.formData = res.formData;
                    }
                    let isIncludData = res.formData ? false : true;
                    form.getInstFormAndBO(
                      {
                        instId: this_.instId,
                        nodeId: res.taskKey,
                        includData: isIncludData
                      },
                      handler
                    );
                  });
              } else if (row.nodeId) {
                let data = { nodeId: row.nodeId, instId: this_.instId };
                //根据任务节点ID和流程实例ID获取审批历史数据（只有一条）
                this.$store
                  .dispatch("storeProcess/getTaskKeyByNodeId", data)
                  .then(res => {
                    if (res.formData) {
                      this_.formData = res.formData;
                    }
                    let isIncludData = res.formData ? false : true;
                    form.getInstFormAndBO(
                      {
                        instId: this_.instId,
                        nodeId: res.taskKey,
                        includData: isIncludData
                      },
                      handler
                    );
                  });
              } else {
                form.getInstFormAndBO(this_.instId, handler);
              }
            });
        } else if (this.readDoneId) {
          //知会已办
          //根据已办知会任务主键ID获取任务ID
          this.$store
            .dispatch("storeProcess/getBpmTaskNoticeDoneById", this_.readDoneId)
            .then(row => {
              if (row.taskId) {
                //根据任务Id获取审批历史数据（只有一条）
                this.$store
                  .dispatch("storeProcess/getTaskKeyByTaskId", row.taskId)
                  .then(res => {
                    if (res.formData) {
                      this_.formData = res.formData;
                    }
                    let isIncludData = res.formData ? false : true;
                    form.getInstFormAndBO(
                      {
                        instId: this_.instId,
                        nodeId: res.taskKey,
                        includData: isIncludData
                      },
                      handler
                    );
                  });
              } else if (row.taskKey) {
                let data = { nodeId: row.taskKey, instId: this_.instId };
                //根据任务节点ID和流程实例ID获取审批历史数据（只有一条）
                this.$store
                  .dispatch("storeProcess/getTaskKeyByNodeId", data)
                  .then(res => {
                    if (res.formData) {
                      this_.formData = res.formData;
                    }
                    let isIncludData = res.formData ? false : true;
                    form.getInstFormAndBO(
                      {
                        instId: this_.instId,
                        nodeId: res.taskKey,
                        includData: isIncludData
                      },
                      handler
                    );
                  });
              } else {
                form.getInstFormAndBO(this_.instId, handler);
              }
            });
        }
      } else if (this.type == "formModify") {
        form.getInstFormAndBO(
          { instId: this.instId, getStartForm: true, insPermission: true },
          handler
        );
      } else {
        form.getInstFormAndBO(
          { instId: this.instId, getStartForm: true },
          handler
        );
      }
    } else if (this.defId) {
      if (this.proInstId != undefined) {
        form.getFormAndBO(
          { defId: this.defId, proInstId: this.proInstId },
          res => {
            if (
              res &&
              res.bpmDefinition &&
              res.bpmDefinition.isMain == "Y" &&
              res.form &&
              res.form.isMain == "Y"
            ) {
              handler(res);
            } else {
              this.$confirm("当前流程已不是最新，请重新发起！", "提示", {
                confirmButtonText: "确定",
                cancelButtonText: "取消",
                type: "warning"
              })
                .then(() => {
                  loadingInstance.close(); // 结束
                  this.$router.back();
                })
                .catch(() => {
                  this.handleShowStartBtn && this.handleShowStartBtn(false);
                  handler(res);
                });
            }
          }
        );
      } else {
        form.getFormAndBO({ defId: this.defId }, handler);
      }
    }
  }
};
</script>

<style lang="stylus" scoped>
>>> .form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
  margin-bottom: 20px;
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

>>> .form-table-noBorder {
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

.form-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 10px;
  padding-top: 30px;
}

.form-container-not {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 10px;
}

.form-container-not > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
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

.urgent_state_div {
  display: inline-block;
  float: right;
}

.urgent_state_div > span {
  font-weight: bold;
  font-size: 14px;
  color: #666;
  padding-right: 5px;
}

>>>.el-radio__label {
  padding-left: 5px;
}

>>>.el-radio__input.is-checked + .el-radio__label {
  color: none !important;
}

>>>.text-fixed p {
  margin: 0;
  margin-bottom: -2px;
}
</style>
