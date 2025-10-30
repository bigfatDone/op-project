<template>
  <div class="form-inline">
    <label class="control-label">{{ node.name }}({{ node.nodeId }})</label>
    <el-button type="primary" size="mini" @click="editTaskScript"
      >设置事件脚本</el-button
    ><br />
    <div
    >
      <label class="control-label">前置事件：</label>
      <label
        v-if="!eventScriptData.CREATE"
        class="control-label"
        style="color:#dd6161;"
        >尚未配置前置事件</label
      >
      <div v-if="eventScriptData.CREATE">
        <label style="display: block;text-align: left;" class="control-label">{{
          eventScriptData.CREATE
        }}</label>
      </div>
    </div>
    <div
    >
      <label class="control-label">后置事件：</label>
      <label
        v-if="!eventScriptData.COMPLETE"
        class="control-label"
        style="color:#dd6161;"
        >尚未配置后置事件</label
      >
      <div v-if="eventScriptData.COMPLETE">
        <label style="display: block;text-align: left;" class="control-label">{{
          eventScriptData.COMPLETE
        }}</label>
      </div>
    </div>
    <el-dialog
      width="70%"
      :title="titleSetting"
      :visible="dialogVisibleSetting"
      :before-close="close"
      :close-on-click-modal="false"
      append-to-body
      top="8vh"
    >
      <div style="width:100%;height: 550px;overflow: auto;">
        <div style="margin-bottom: 10px;">
          <el-button
            type="success"
            size="mini"
            @click="saveScript"
            icon="el-icon-check"
            >保 存</el-button
          >
          <el-button
            type="danger"
            size="mini"
            @click="close"
            icon="el-icon-close"
            >关 闭</el-button
          >
        </div>
        <el-tabs v-model="tabType" type="border-card">
          <el-tab-pane
            label="前置事件"
            name="create"
          >
            <el-form v-model="eventScriptMap" data-vv-scope="settingSave">
              <table
                class="form-table"
                cellspacing="0"
                cellpadding="0"
                border="0"
              >
                <tbody>
                  <tr>
                    <th width="130px">脚本描述:</th>
                    <td>
                      <label
                        >该事件在 启动该任务 时执行，用户可以使用 task 做操作。
                        例如设置流程变量:task.setVariable("total", 100);
                        注：撤回发起人时不能用task这个变量。</label
                      >
                    </td>
                  </tr>
                  <tr>
                    <th width="130px">脚本内容:</th>
                    <td>
                      <!-- 常用脚本选择对话框  -->
                      <eip-script-dialog
                        ref="eipScriptDialogCreate"
                        v-model="eventScriptMap.CREATE"
                        append-to-body
                      />
                      <el-button @click="showDialog('eipScriptDialogCreate')"
                        >常用脚本</el-button
                      >
                      <!-- 条件脚本 -->
                      <el-button @click="showConditionBuild" size="small"
                        >条件脚本</el-button
                      >
                      <!-- 可选变量对话框 -->
                      <FlowVarSelector
                        type="1"
                        :boData="boData"
                        @node-click="varTreeOnConfirmCreate"
                      /><br /><br />
                      <codemirror
                        ref="mycode"
                        v-model="eventScriptMap.CREATE"
                        :options="cmOptions2"
                        class="code"
                        style="width: 99%;"
                      ></codemirror>
                    </td>
                  </tr>
                </tbody>
              </table>
            </el-form>
          </el-tab-pane>
          <el-tab-pane
            label="后置事件"
            name="complete"
          >
            <el-form v-model="eventScriptMap" data-vv-scope="settingSave">
              <table
                class="form-table"
                cellspacing="0"
                cellpadding="0"
                border="0"
              >
                <tbody>
                  <tr>
                    <th width="130px">脚本描述:</th>
                    <td>
                      <label
                        >该事件在 任务完成 时执行，用户可以使用 task 做操作。
                        例如设置流程变量:task.setVariable("total", 100);</label
                      >
                    </td>
                  </tr>
                  <tr>
                    <th width="130px">脚本内容:</th>
                    <td>
                      <!-- 常用脚本选择对话框  -->
                      <eip-script-dialog
                        ref="eipScriptDialogComplete"
                        v-model="eventScriptMap.COMPLETE"
                        append-to-body
                      />
                      <el-button @click="showDialog('eipScriptDialogComplete')"
                        >常用脚本</el-button
                      >
                      <!-- 条件脚本 -->
                      <el-button @click="showConditionBuild" size="small"
                        >条件脚本</el-button
                      >
                      <!-- 可选变量对话框 -->
                      <FlowVarSelector
                        type="1"
                        :boData="boData"
                        @node-click="varTreeOnConfirmComplete"
                      /><br /><br />
                      <codemirror
                        ref="mycode"
                        v-model="eventScriptMap.COMPLETE"
                        :options="cmOptions2"
                        class="code"
                        style="width: 99%;"
                      ></codemirror>
                    </td>
                  </tr>
                </tbody>
              </table>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </div>
      <!-- 条件脚本对话框 -->
      <ConditionBuildDialog
        @onConfirm="conditionDialogConfirm"
        :boTree="boTree"
        ref="flowConditionBuildDialog"
      />
    </el-dialog>
  </div>
</template>

<script>
import req from "@/request.js";
import { mapState, mapActions } from "vuex";
import { Message } from "element-ui";
const eipScriptDialog = () => import("@/components/dialog/EipScriptDialog.vue"); // 常用脚本选择对话框
const FlowVarSelector = () => import("@/components/form/FormVarSelector.vue");  // 可选变量对话框
const ConditionBuildDialog = () =>
  import("@/components/form/appConfig/conditionBuildDialog.vue"); // 条件脚本对话框
export default {
  name: "FlowNodeScript",
  components: {
    eipScriptDialog,
    FlowVarSelector,
    ConditionBuildDialog
  },
  props: ["node", "boData", "boTree", "initEventScriptData"],
  data() {
    return {
      tabType: "create", //start：开始事件配置；end：结束事件配置；complete：后置事件配置；create：前置事件配置；
      dialogVisibleSetting: false,
      titleSetting: "设置事件脚本", //某个节点事件脚本的标题
      eventScriptDataCopy: {}, //复制一份最开始的事件脚本配置的信息
      eventScriptMap: { CREATE: "", COMPLETE: "" }, //初始化事件脚本信息
      cmOptions2: {
        value: "",
        mode: "groovy",
        readOnly: false,
        smartIndent: true,
        tabSize: 1,
        theme: "base16-light",
        lineNumbers: true,
        line: true
      },
      eventScriptData: {
        COMPLETE: "",
        CREATE: ""
      },
    };
  },
  watch: {
    initEventScriptData: {
      handler: function() {
        this.setInitEventScriptData();
      },
      immediate: true
    }
  },
  methods: {
    setInitEventScriptData() {
      if (this.initEventScriptData) {
        this.eventScriptData = Object.assign({}, this.initEventScriptData);
      }
    },
    //监听条件脚本确认事件
    conditionDialogConfirm(data) {
      if (this.tabType == "end") {
        //如果是结束事件点击的条件脚本，返回结果则绑定给结束事件
        this.eventScriptMap.END = this.eventScriptMap.END + data;
      } else if (this.tabType == "start") {
        //如果是开始事件点击的条件脚本，返回结果则绑定给开始事件
        this.eventScriptMap.START = this.eventScriptMap.START + data;
      } else if (this.tabType == "create") {
        //如果是前置事件点击的条件脚本，返回结果则绑定给前置事件
        this.eventScriptMap.CREATE = this.eventScriptMap.CREATE + data;
      } else if (this.tabType == "complete") {
        //如果是后置事件点击的条件脚本，返回结果则绑定给后置事件
        this.eventScriptMap.COMPLETE = this.eventScriptMap.COMPLETE + data;
      }
    },
    //显示条件脚本对话框
    showConditionBuild() {
      this.$refs.flowConditionBuildDialog.showDialog();
    },
    //监督可选变量的返回值(开始事件)
    varTreeOnConfirmStart(data) {
      this.eventScriptMap.START = this.eventScriptMap.START + data.pathValue;
    },
    //监督可选变量的返回值(结束事件)
    varTreeOnConfirmEnd(data) {
      this.eventScriptMap.END = this.eventScriptMap.END + data.pathValue;
    },
    //监督可选变量的返回值(前置事件)
    varTreeOnConfirmCreate(data) {
      this.eventScriptMap.CREATE = this.eventScriptMap.CREATE + data.fieldName;
    },
    //监督可选变量的返回值(后置事件)
    varTreeOnConfirmComplete(data) {
      this.eventScriptMap.COMPLETE =
        this.eventScriptMap.COMPLETE + data.fieldName;
    },
    //显示常用脚本
    showDialog(action) {
      this.$refs[action].showDialog();
    },
    //设置事件脚本
    editTaskScript() {
      // this.eventScriptMap = { START: "", END: "", CREATE: "", COMPLETE: "" };
      // this.eventScriptDataCopy = JSON.parse(
      //   JSON.stringify(this.eventScriptData)
      // );
      // if (this.eventScriptDataCopy.eventScriptMap.START) {
      //   this.eventScriptMap.START = this.eventScriptDataCopy.eventScriptMap.START;
      // }
      // if (this.eventScriptDataCopy.eventScriptMap.END) {
      //   this.eventScriptMap.END = this.eventScriptDataCopy.eventScriptMap.END;
      // }
      if (this.eventScriptData.CREATE) {
        this.eventScriptMap.CREATE = this.eventScriptData.CREATE;
      }
      if (this.eventScriptData.COMPLETE) {
        this.eventScriptMap.COMPLETE = this.eventScriptData.COMPLETE;
      }
      this.dialogVisibleSetting = true;
    },
    //保存事件脚本
    saveScript() {
      const this_ = this;
      let eventScriptArray = [];
      if (JSON.stringify(this_.eventScriptMap) == "{}") {
        Message.warning("请至少添加一个事件脚本");
        return;
      }
      for (let key in this_.eventScriptMap) {
        let object = { scriptType: key, content: this_.eventScriptMap[key] };
        eventScriptArray.push(object);
      }
      this_.eventScriptDataCopy.eventScriptMap = this_.eventScriptMap;
      this_.eventScriptData = this_.eventScriptMap;
      this_.$emit("updateNodeScript", this_.eventScriptData); //子组件更新父组件的值
      this_.dialogVisibleSetting = false;
    },
    //关闭设置节点事件脚本列弹框
    close() {
      this.dialogVisibleSetting = false;
    }
  },
  mounted() {
    this.$validator = this.$root.$validator;
  }
};
</script>

<style lang="scss" scoped>
div >>> .el-dialog__body {
  padding: 10px 20px;
  color: #606266;
  font-size: 14px;
  word-break: break-all;
}
.ht_ce {
  margin-top: -10px !important;
}
.div_list {
  height: 30px;
  background: #e2e2e2;
  line-height: 30px;
  font-weight: bold;
  padding-left: 10px;
  margin-bottom: 10px;
}
>>> label.el-checkbox {
  margin: 5px 10px 0 0;
}
.ht {
  width: 100%;
}
.form-inline {
  float: left;
  width: 100%;
}
.left-label {
  width: 18%;
  float: left;
}
.control-label {
  word-break: break-all;
  text-align: right;
  color: #545252;
  font-size: 12px;
  padding: 0px 10px !important;
  font-weight: bold;
  line-height: 35px;
}
div >>> .box-card {
  margin-bottom: 20px;
}

div >>> .box-card .clearfix {
  padding-top: 20px;
}

div >>> .el-collapse-item__header {
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  font-weight: bold;
}

div >>> .el-button {
  padding: 7px;
  margin-right: 10px;
  margin-left: 0px !important;
}
</style>
