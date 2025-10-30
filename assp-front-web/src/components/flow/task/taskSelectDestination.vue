<template>
  <el-dialog
    title="选择目标节点"
    :visible.sync="relatedInformationDialog"
    :close-on-click-modal="false"
    :append-to-body="true"
    width="800px"
  >
    <div class="record-content">
      <div
        v-if="selectDesObj.afterNodes && selectDesObj.afterNodes.length > 1"
        style="color:red;"
      >
        <span v-if="leaveNodeIds.length > 0">{{
          `${leaveNodeName}节点原审核人已离职，请重新选择审核人；不用选择节点，在离职的节点选择处理人即可，未离职的不用选择按照流程图正常流转。`
        }}</span>
        <span v-else
          >可以不选择节点，只配置处理人，不选择节点则按照流程图运行</span
        >
      </div>
      <el-table
        :data="selectDesObj.afterNodes"
        style="width: 100%;max-height:400px;overflow-y: auto;"
        border
        header-cell-class-name="todo-header-row"
        row-class-name="todo-row"
        size="medium"
        :default-sort="{ prop: 'createTime', order: 'descending' }"
      >
        <el-table-column
          v-if="selectDesObj.jumpType"
          label="选择节点"
          align="left"
        >
          <template slot-scope="scope">
            <el-radio
              v-model="selectNodeId"
              :label="scope.row.nodeId"
              :disabled="leaveNodeIds.length > 0"
              >{{ scope.row.nodeName }}</el-radio
            >
          </template>
        </el-table-column>

        <el-table-column
          v-if="!selectDesObj.jumpType"
          label="目标节点"
          align="left"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.nodeName }}</span>
          </template>
        </el-table-column>

        <el-table-column
          v-if="selectDesObj.choiceExcutor"
          width="500"
          label="选择处理人"
          align="left"
          type="index"
        >
          <template slot-scope="scope">
            <!-- 有候选人时 不能选择  <el-select
              style="width:300px"
              v-model="scope.row.selectUserIds"
              v-if="selectDesObj.choiceExcutor == 'candidate' &&  scope.row.excutorList.length!=0"
              clearable
              multiple
              placeholder="请选择"
            >
              <el-option
                v-for="item in scope.row.excutorList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              ></el-option>
            </el-select> -->
            <EipUserSelector
              v-model="scope.row.selectUsernames"
              v-if="
                selectDesObj.choiceExcutor != 'candidate' ||
                  scope.row.excutorList.length == 0
              "
              :single="selectDesObj.single ? true : false"
              :excludeUserNoList="excludeUserNoList"
              :name="scope.row.nodeId"
              @onConfirm="onConfirmUserSelector"
              placeholder="选择处理人"
              result-array
              append-to-body
              permission="w"
            />
            <!-- 显示历史候选人 start -->
            <template v-else>
              <span
                v-for="(item, itemIndex) in scope.row.excutorList"
                :key="itemIndex"
                >{{
                  `${item.name}${
                    itemIndex === scope.row.excutorList.length - 1 ? "" : ","
                  }`
                }}</span
              >
            </template>
            <!-- 显示历史候选人 end -->
          </template>
        </el-table-column>
      </el-table>
    </div>
    <div slot="footer" class="dialog-footer">
      <el-button
        v-if="
          (selectDesObj.help != '' || selectDesObj.helpGlobal != '') &&
            (selectDesObj.jumpType == 'free' ||
              selectDesObj.jumpType == 'select' ||
              selectDesObj.jumpType == 'free,select' ||
              selectDesObj.jumpType == 'select,free')
        "
        class="help"
        icon="el-icon-question"
        type="text"
        @click="help"
        >帮助</el-button
      >
      <el-button
        type="primary"
        @click="confirm"
        size="small"
        :disabled="disabled"
        >确 定</el-button
      >
      <el-button @click="closeDailog" size="small">取 消</el-button>
    </div>
    <el-dialog
      title="帮助"
      :visible.sync="helpDialog"
      width="55%"
      :close-on-click-modal="false"
      append-to-body
    >
      <div style="max-height:600px;overflow: auto;" v-html="valHelp"></div>
    </el-dialog>
  </el-dialog>
</template>

<script>
import { mapState, mapActions } from "vuex";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import utils from "@/utils.js";

export default {
  name: "taskSelectDestination",
  props: ["taskId", "defId", "instId", "leaderId"],
  components: { EipUserSelector },
  data() {
    return {
      relatedInformationDialog: false,
      helpDialog: false,
      disabled: false,
      selectNodeId: "",
      files: "",
      zfiles: "",
      formData: "",
      opinion: "",
      selectDesObj: {},
      token: utils.getUrlKey("token"),
      valHelp: "",
      leaveNodeIds: []
    };
  },
  computed: {
    ...mapState({
      curOrgPost: state => state.user.postCharge
    }),
    leaveNodeName({ leaveNodeIds, selectDesObj }) {
      let _name = [];
      selectDesObj.afterNodes.forEach(node => {
        if (leaveNodeIds.includes(node.nodeId)) {
          _name.push(node.nodeName);
        }
      });
      return _name.join(",");
    },
    excludeUserNoList({ selectDesObj, $currentUser }) {
      let excludeList = selectDesObj.excludeUser
        ? selectDesObj.excludeUser.split(",")
        : [];
      if (
        selectDesObj.excludeSelf &&
        selectDesObj.excludeSelf.indexOf("self") != -1
      ) {
        excludeList.push($currentUser.currentUser().account);
      }
      return excludeList;
    }
  },
  methods: {
    onConfirmUserSelector(resultArray, name) {
      if (resultArray && resultArray.length > 0) {
        this.$nextTick(() => {
          this.selectDesObj.afterNodes.forEach(item => {
            if (name == item.nodeId) {
              item.selectUsers = resultArray;
              item.selectUsernames = resultArray.extractByKey("name").join();
            }
          });
        });
      }
    },
    //帮助
    help() {
      this.helpDialog = true;
    },
    //鼠标点击页面其他其他位置不关闭弹框
    showDailog(formData, files, zfiles, opinion, payloadOptions = {}) {
      const {
        exceptSelectNodeIds,
        leaveNodeIds = [],
        afterJumpNodes
      } = payloadOptions;
      this.files = files;
      this.zfiles = zfiles;
      this.opinion = opinion;
      this.formData = formData;
      this.selectNodeId = "";
      this.selectDesObj = {};
      this.relatedInformationDialog = true;
      this.leaveNodeIds = leaveNodeIds || [];
      let data = afterJumpNodes;
      let Base64 = require("js-base64").Base64;
      data.afterNodes = data.afterNodes.filter(item => {
        if (exceptSelectNodeIds && exceptSelectNodeIds.length > 0) {
          return !exceptSelectNodeIds.some(x => x == item.nodeId);
        } else {
          return true;
        }
      });
      // 过滤可能返回回来的离职人员
      data.afterNodes.forEach(item => {
        if (item.excutorList) {
          item.excutorList = item.excutorList.filter(x => !!x.id);
        }
      });
      this.selectDesObj = data;
      if (
        this.selectDesObj.afterNodes.length == 1 &&
        this.leaveNodeIds.length === 0
      ) {
        this.selectNodeId = this.selectDesObj.afterNodes[0].nodeId;
      }
      if (this.selectDesObj.helpGlobal == "null") {
        this.selectDesObj.helpGlobal = "";
      }
      if (this.selectDesObj.help == "null") {
        this.selectDesObj.help = "";
      }
      if (this.selectDesObj.helpGlobal != "" && this.selectDesObj.help != "") {
        this.valHelp = Base64.decode(this.selectDesObj.help, "utf-8");
      } else if (
        this.selectDesObj.helpGlobal == "" &&
        this.selectDesObj.help != ""
      ) {
        this.valHelp = Base64.decode(this.selectDesObj.help, "utf-8");
      } else if (this.selectDesObj.helpGlobal != "") {
        this.valHelp = Base64.decode(this.selectDesObj.helpGlobal, "utf-8");
      }
    },
    closeDailog() {
      this.relatedInformationDialog = false;
    },
    confirm() {
      let data = {
        data: this.formData.data || this.formData,
        taskId: this.taskId || "",
        defId: this.defId || "",
        proInstId: this.instId || "",
        actionName: "agree",
        files: this.files,
        zfiles: this.zfiles,
        formType: "inner",
        opinion: this.opinion,
        agentLeaderId: this.leaderId,
        isSendNodeUsers: "1"
      };
      if (this.formData.businessKey) {
        data.formType = "frame";
        data.businessKey = this.formData.businessKey;
        data.sysCode = this.formData.sysCode;
        if (this.formData.vars) {
          data.vars = this.formData.vars;
        }
      }
      //如果用户选择看目标节点，则将节点的跳转类也传到后台，仅在非离职情况下执行

      data.destination = this.selectNodeId;
      if (
        !data.destination &&
        this.leaveNodeIds.length === 0 &&
        this.selectDesObj.afterNodes &&
        this.selectDesObj.afterNodes.length == 1
      ) {
        data.destination = this.selectDesObj.afterNodes[0].nodeId;
      }
      if (this.selectDesObj.jumpType) {
        data.jumpType =
          this.selectDesObj.jumpType == "select" ? "select" : "free";
      }

      let nodeUsers = [];
      //遍历所有的节点将其所选择的节点。
      if (this.selectDesObj && this.selectDesObj.choiceExcutor == "candidate") {
        let index;
        for (index = 0; index < this.selectDesObj.afterNodes.length; index++) {
          const node = this.selectDesObj.afterNodes[index];
          const excutorList = node.excutorList;
          const selectusers = [];
          if (node.selectUserIds && node.selectUserIds.length > 0) {
            for (let index = 0; index < excutorList.length; index++) {
              const user = excutorList[index];
              if (user && node.selectUserIds.indexOf(user.id) > -1) {
                selectusers.push(user);
              }
            }
          }
          // 存在离职节点时，非离职节点可以不用选人
          if (this.leaveNodeIds && this.leaveNodeIds.length) {
            if (
              this.leaveNodeIds.includes(node.nodeId) &&
              excutorList.length == 0 &&
              (!node.selectUsers || node.selectUsers.length == 0)
            ) {
              this.$message.warning(node.nodeName + "环节请选择处理人");
              return;
            }
          } else {
            if (
              excutorList.length == 0 &&
              (!node.selectUsers || node.selectUsers.length == 0)
            ) {
              this.$message.warning(node.nodeName + "环节请选择处理人");
              return;
            }
          }

          // 候选人为空则自由选择
          if (node.selectUsers && node.selectUsers.length > 0) {
            const excutorList = node.selectUsers;
            for (let index = 0; index < excutorList.length; index++) {
              const user = excutorList[index];
              selectusers.push({
                id: user.id,
                name: user.name,
                type: "user"
              });
            }
          }
          if (selectusers.length > 0) {
            nodeUsers.push({ nodeId: node.nodeId, executors: selectusers });
          }
        }
      } else if (this.selectDesObj) {
        let index;
        for (index = 0; index < this.selectDesObj.afterNodes.length; index++) {
          const node = this.selectDesObj.afterNodes[index];
          if (node.selectUsers && node.selectUsers.length > 0) {
            const excutorList = node.selectUsers;
            const selectusers = [];
            for (let index = 0; index < excutorList.length; index++) {
              const user = excutorList[index];
              selectusers.push({
                id: user.id,
                name: user.name,
                type: "user"
              });
            }
            if (selectusers.length > 0) {
              nodeUsers.push({ nodeId: node.nodeId, executors: selectusers });
            }
          }
        }
      }

      if (nodeUsers.length > 0) {
        data.nodeUsers = JSON.stringify(nodeUsers);
      }
      if (window.urgentStateValue) {
        data.urgentStateValue = window.urgentStateValue;
      }
      if (this.taskId) {
        this.$confirm("确认办理此任务?", "提示", {
          cancelButtonText: "取消",
          confirmButtonText: "确定",
          type: "warning",
          closeOnClickModal: false
        }).then(() => {
          this.disabled = true;
          this.$loading({ fullscreen: true });
          this.$store
            .dispatch("storeProcess/complete", { data })
            .then(() => {
              this.$loading().close();
              const { sourceFrom } = this.$route.query;
              if (sourceFrom && sourceFrom === "mvue") {
                window.close();
              }
              if (this.token != null) {
                window.close();
              }
              if (sourceFrom && sourceFrom === "oa") {
                this.$router.push("/v-todo");
              } else {
                this.$router.go(-1);
              }
            })
            .catch(e => {
              this.$loading().close();
            });
        });
      } else {
        if (this.curOrgPost && this.curOrgPost.org) {
          data.startOrgId = this.curOrgPost.org.id;
        }
        this.$confirm("确认发起?", "提示", {
          cancelButtonText: "取消",
          confirmButtonText: "确定",
          type: "warning",
          closeOnClickModal: false
        }).then(() => {
          this.disabled = true;
          this.$loading({ fullscreen: true });
          this.$store
            .dispatch("storeProcess/start", data)
            .then(() => {
              this.$loading().close();
              if (this.token != null) {
                window.close();
              }
              const { sourceFrom } = this.$route.query;
              if (sourceFrom && sourceFrom === "oa") {
                this.$router.push("/myDjRequestList");
              } else {
                this.$router.go(-1);
              }
            })
            .catch(e => {
              this.$loading().close();
            });
        });
      }
    }
  }
};
</script>

<style lang="stylus" scoped>
.record-container {
  border-bottom: 1px solid #ebeef5;
  padding: 20px 0 10px;
}

.record-container > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.record-content {
  padding: 10px 0;
}

.form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

.form-table th {
  text-align: right;
  color: #666;
}

.form-table th > span {
  color: #f00;
}

.form-table th, .form-table td {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}
.recordInformation {
  text-align: right;
  width: 15%;
}
.overstriking {
  font-weight: 700;
}
.help{
  float :left;
}
>>>.el-dialog__body {
    padding: 10px 20px;
    color: #606266;
    font-size: 14px;
}
</style>
