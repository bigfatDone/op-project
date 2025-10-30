<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="项目延期"
    :close-on-click-modal="false"
    :before-close="dialogCancel"
    append-to-body
    width="1080px"
    destroy-on-close
    top="3vh"
  >
    <div
      style="padding: 0 30px;margin-bottom: 10px;"
      v-if="isCompalate || isTrCompalate"
    >
      <div
        style="font-size: 16px;font-weight: bold;padding-bottom: 10px;"
        v-if="isCompalate"
      >
        {{ pageType ? "支流名称:" : "主流名称:" }}
        {{ mainFlowInfo.name }}
      </div>
      <el-table :data="nodeList" height="300" v-if="isCompalate">
        <el-table-column type="index" label="序号" width="50" align="center" />
        <el-table-column prop="name" label="节点名称" align="center">
          <template v-slot="{ row }">
            <ht-input v-model="row.name" disabled />
          </template>
        </el-table-column>
        <el-table-column
          prop="flowDuration"
          label="节点时长（天）"
          align="center"
        >
          <template v-slot="{ row }">
            <ht-input
              class="alignCenter"
              v-model="row.estimatedDurationDays"
              disabled
            />
          </template>
        </el-table-column>
        <el-table-column type="expand">
          <template v-slot="{ row }">
            <div
              class="widget-panel"
              v-if="row.taskCOList && row.taskCOList.length"
              style="padding-left: 30px;"
            >
              <div class="task_title_warp">
                <div style="width: 20%">任务名称</div>
                <div style="width: 20%">任务时长（天）</div>
                <div style="width: 20%">延期时长(天)</div>
                <div style="width: 20%">提前催办天数</div>
                <div style="width: 20%">任务责任人</div>
              </div>
              <div
                class="task_item_warp"
                v-for="(element, index) in row.taskCOList"
                :key="'task_item' + index"
                :style="element.isLastSort ? 'margin-bottom: 10px' : ''"
              >
                <div style="width: 20%">{{ element.name }}</div>
                <div style="width: 20%">
                  {{ element.estimatedDurationDays }}
                </div>
                <div style="width: 20%">
                  {{ element.postponeDays ? element.postponeDays + " + " : "" }}
                  <ht-input
                    type="number"
                    :key="'postponeDay' + index"
                    class="alignCenter postponeDays"
                    v-model.number="element.postponeDays1"
                    :max="999.9"
                    :min="0"
                    :precision="1"
                  />
                </div>
                <div style="width: 20%">{{ element.urgeAdvanceDays }}</div>
                <div style="width: 20%">
                  {{ element.UserName }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <div
        style="font-size: 16px;font-weight: bold;padding: 15px 0 10px;"
        v-if="isTrCompalate"
      >
        {{ "支流名称:" }}
        <span v-if="isTrCompalate.length == 1">{{ trFlowInfo[0].name }}</span>
        <ht-select
          v-else
          class="ht inlineBlock"
          v-model="curTrId"
          :options="trFlowInfo"
          :props="{ key: 'id', value: 'name' }"
          @change="changeTrFlow"
        />
      </div>
      <el-table :data="trNodeList" height="300" v-if="isTrCompalate">
        <el-table-column type="index" label="序号" width="50" align="center" />
        <el-table-column prop="name" label="节点名称" align="center">
          <template v-slot="{ row }">
            <ht-input v-model="row.name" disabled />
          </template>
        </el-table-column>
        <el-table-column
          prop="flowDuration"
          label="节点时长（天）"
          align="center"
        >
          <template v-slot="{ row }">
            <ht-input
              class="alignCenter"
              v-model="row.estimatedDurationDays"
              disabled
            />
          </template>
        </el-table-column>
        <el-table-column type="expand">
          <template v-slot="{ row }">
            <div
              class="widget-panel"
              v-if="row.taskCOList && row.taskCOList.length"
              style="padding-left: 30px;"
            >
              <div class="task_title_warp">
                <div style="width: 20%">任务名称</div>
                <div style="width: 20%">任务时长（天）</div>
                <div style="width: 20%">延期时长(天)</div>
                <div style="width: 20%">提前催办天数</div>
                <div style="width: 20%">任务责任人</div>
              </div>
              <div
                class="task_item_warp"
                v-for="(element, index) in row.taskCOList"
                :key="'task_item' + index"
                :style="element.isLastSort ? 'margin-bottom: 10px' : ''"
              >
                <div style="width: 20%">{{ element.name }}</div>
                <div style="width: 20%">
                  {{ element.estimatedDurationDays }}
                </div>
                <div style="width: 20%">
                  {{ element.postponeDays ? element.postponeDays + " + " : "" }}
                  <ht-input
                    type="number"
                    :key="'postponeDay' + index"
                    class="alignCenter postponeDays"
                    v-model.number="element.postponeDays1"
                    :max="999.9"
                    :min="0"
                    :precision="1"
                  />
                </div>
                <div style="width: 20%">{{ element.urgeAdvanceDays }}</div>
                <div style="width: 20%">
                  {{ element.UserName }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-form
      ref="form"
      :class="isCompalate || isTrCompalate ? 'elFormWarp' : 'elFormWarp1'"
      :rules="rules"
      :model="form"
    >
      <el-form-item
        v-if="!isCompalate && !isTrCompalate"
        :label="pageType ? '支流延期天数' : '总延期天数'"
        prop="totalDays"
        label-width="150px"
      >
        <ht-input
          v-model="form.totalDays"
          class="ht"
          placeholder="请输入延期天数"
          :maxlength="6"
        ></ht-input>
      </el-form-item>
      <el-form-item label="延期原因:" prop="reasons" label-width="150px">
        <ht-select
          class="ht"
          v-model="form.reasons"
          :options="reasonList"
          multiple
        />
      </el-form-item>
      <el-form-item
        label="延期情况说明:"
        prop="description"
        label-width="150px"
      >
        <ht-input
          v-model="form.description"
          type="textarea"
          class="ht"
          placeholder="请输入延期情况说明"
          :rows="3"
          :maxlength="500"
          show-word-limit
        ></ht-input>
      </el-form-item>
      <el-form-item label="延期审批文件:" label-width="150px" required>
        <p class="tips">
          (支持jpg,png,ico,jpeg,doc,docx,xls,xlsx,ppt,pptx,pdf,rar,zip格式。单个不能超过20M，限制5个。)
        </p>
        <op-file-upload
          key="uploadfile"
          appCode="ASSP"
          accept="jpg,png,ico,jpeg,doc,docx,xls,xlsx,ppt,pptx,pdf,rar,zip"
          subAppCode="ASSPPC001"
          sysPlatForm="ASSP"
          businessType="Public"
          :multiple="true"
          v-model="approvalFile"
          :maxLength="5"
          :maxSize="20"
          size="small"
        ></op-file-upload>
      </el-form-item>
    </el-form>
    <div class="dialog-footer" style="text-align: center">
      <el-button @click="dialogCancel" plain>取消</el-button>
      <el-button type="primary" @click="submitForm('form')">保存</el-button>
    </div>
  </el-dialog>
</template>
<script>
import req from "@/request.js";
import utils from "@/utils.js";

export default {
  data() {
    var validatePass = (rule, value, callback) => {
      if (value === "" && this.form.reasons.indexOf("其他") != -1) {
        callback(new Error("请输入延期情况说明"));
      } else {
        callback();
      }
    };
    return {
      dialogVisible: false,
      approvalFile: [],
      pageType: 0,
      form: {
        projectInstanceId: "",
        totalDays: "",
        reasons: "",
        description: "",
        approvalFile: []
      },
      reasonList: [
        {
          key: "自然灾害：疫情，洪涝、火灾、地震等",
          value: "自然灾害：疫情，洪涝、火灾、地震等"
        },
        { key: "公司原因导致下单晚", value: "公司原因导致下单晚" },
        { key: "经销商和商场产生合同纠纷", value: "经销商和商场产生合同纠纷" },
        { key: "经销商资金不足", value: "经销商资金不足" },
        { key: "经销商为业绩延迟进场", value: "经销商为业绩延迟进场" },
        { key: "店面交付问题", value: "店面交付问题" },
        { key: "施工面积过大或同时施工", value: "施工面积过大或同时施工" },
        {
          key: "公司/ 供应商原因导致物料未到货",
          value: "公司/ 供应商原因导致物料未到货"
        },
        { key: "装企公司延迟进场", value: "装企公司延迟进场" },
        { key: "门头或消防问题", value: "门头或消防问题" },
        { key: "政府或商场不允许施工", value: "政府或商场不允许施工" },
        { key: "原品牌撤场晚", value: "原品牌撤场晚" },
        { key: "其他", value: "其他" }
      ],
      oriNodeList: [],
      nodeList: [],
      mainFlowInfo: {},
      trNodeList: [],
      trFlowInfo: [],
      curTrId: "",
      allTrNodeList: [],
      rules: {
        totalDays: [
          { required: true, message: "请输入延期天数", trigger: "blur" }
        ],
        reasons: [
          { required: true, message: "请选择延期原因", trigger: "change" }
        ],
        description: [{ validator: validatePass, trigger: "blur" }],
        approvalFile: [
          { required: true, message: "请添加延期审批文件", trigger: "change" }
        ]
      }
    };
  },
  computed: {
    isTrCompalate: function() {
      return this.allTrNodeList && this.allTrNodeList.length;
    },
    isCompalate: function() {
      return this.nodeList && this.nodeList.length;
    }
  },
  watch: {
    "form.totalDays": function(nval, oval) {
      var reg = /^(0|(^[1-9]{1}\d*))(\.\d?)?$/;
      if (nval && (!reg.test(nval) || parseFloat(nval) >= 1000)) {
        this.form.totalDays = oval;
      }
    }
  },
  methods: {
    openPage(data, pageType) {
      this.pageType = pageType;
      this.form = {
        projectInstanceId: data.id,
        totalDays: "",
        reasons: "",
        description: "",
        approvalFile: [],
        flowList: []
      };
      this.approvalFile = [];
      this.trNodeList = [];
      this.trFlowInfo = [];
      this.allTrNodeList = [];
      this.oriNodeList = [];
      this.curTrId = "";
      if (pageType) {
        this.oriNodeList = data.flowCOList[0].nodeCOList;
        this.mainFlowInfo = {
          name: data.flowCOList[0].name,
          id: data.flowCOList[0].id
        };
        this.nodeList = this.formatNodeList(this.oriNodeList);
      } else {
        this.nodeList = [];
        this.mainFlowInfo = {};
        this.getListDetail(data.id);
      }
      this.dialogVisible = true;
      this.$refs.form && this.$refs.form.resetFields();
    },
    getListDetail(id) {
      var form = {
        projectInstanceId: id
      };
      req.post("${ssms}/projectInstance/projectDetail", form).then(res => {
        if (res && res.data && res.data.data) {
          this.oriNodeList = res.data.data.records[0].flowCOList;
          this.oriNodeList.forEach(item => {
            if (item.projectFlowType == "TRIBUTARY") {
              this.allTrNodeList.push(this.formatNodeList(item.nodeCOList));
              this.trFlowInfo.push({ name: item.name, id: item.id });
            } else {
              this.nodeList = this.formatNodeList(item.nodeCOList);
              this.mainFlowInfo = { name: item.name, id: item.id };
            }
          });
          if (this.allTrNodeList && this.allTrNodeList[0]) {
            this.curTrId = this.trFlowInfo[0].id;
            this.trNodeList = this.allTrNodeList[0];
          }
        }
      });
    },
    formatNodeList(list) {
      var newList = [];
      list.forEach(item => {
        if (
          item.status != "COMPLETED" &&
          item.taskCOList &&
          item.taskCOList.length
        ) {
          var taskCOList = [];
          item.taskCOList.forEach((obj, index) => {
            if (obj.status != "COMPLETED") {
              let nextObj = item.taskCOList[index + 1];
              if (!nextObj || nextObj.sortGroupNo != obj.sortGroupNo) {
                obj.isLastSort = true;
              }
              obj.postponeDays1 = 0;
              taskCOList.push(obj);
            }
          });
          if (taskCOList.length) {
            item.taskCOList = taskCOList;
            newList.push(item);
          }
        }
      });
      return newList;
    },
    changeTrFlow(id) {
      this.trFlowInfo.some((item, index) => {
        if (item.id == id) {
          this.trNodeList = this.allTrNodeList[index];
          return true;
        }
      });
    },
    dialogCancel() {
      this.dialogVisible = false;
    },
    submitForm() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.handleSubmit();
        } else {
          return false;
        }
      });
    },
    getTaskList(oriNodeList) {
      var taskList = [];
      var nodeList = utils.deepClone(oriNodeList);
      nodeList.forEach(item => {
        if (item.taskCOList && item.taskCOList.length) {
          item.taskCOList.forEach(obj => {
            obj.postponeDays =
              parseFloat(obj.postponeDays || 0) +
              parseFloat(obj.postponeDays1 || 0);
            taskList.push({
              postponeDays1: obj.postponeDays1,
              postponeDays: obj.postponeDays,
              status: obj.status,
              id: obj.id,
              projectFlowNodeId: obj.projectFlowNodeId
            });
          });
        }
      });
      return taskList;
    },
    getFlowList() {
      var flowList = [];
      if (this.isCompalate) {
        flowList.push({
          projectFlowId: this.mainFlowInfo.id,
          taskList: this.getTaskList(this.nodeList)
        });
      }
      if (this.isTrCompalate) {
        this.allTrNodeList.forEach((item, index) => {
          flowList.push({
            projectFlowId: this.trFlowInfo[index].id,
            taskList: this.getTaskList(item)
          });
        });
      }
      return flowList;
    },
    handleSubmit() {
      if (!this.approvalFile || !this.approvalFile.length) {
        this.$message.warning("请上传延期审批文件！");
        return;
      }
      this.form.approvalFile = JSON.stringify(this.approvalFile);
      this.form.flowList =
        this.isCompalate || this.isTrCompalate ? this.getFlowList() : [];
      const loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      req
        .post("${ssms}/projectInstance/delay", this.form)
        .then(res => {
          if (res && res.data && res.data.status) {
            this.$message.success("项目延期成功！");
            this.$emit("refresh");
            this.dialogCancel();
          }
        })
        .finally(() => {
          loading.close();
        });
    }
  }
};
</script>
<style lang="stylus" scoped>
.ht {
  width: 600px;
}
.task_title_warp {
  padding: 10px 0;
  margin: 0 8px;
  color: #aaa;
  border-bottom: 1px dashed #ccc;
  div {
    display: inline-block;
    text-align: center;
  }
}
.task_item_warp {
  padding: 10px 0;
  border-bottom: 1px solid #ccc;
  background-color: rgba(255, 153, 0, 0.345);
  div {
    display: inline-block;
    text-align: center;
  }
}
.task_item_warp:hover {
  background-color: rgba(255, 153, 0, 0.1);
  color: #f90;
}
.postponeDays {
  display: inline-block;
  width: 100px;
}
.postponeDays >>> .el-input-number__decrease,
.postponeDays >>> .el-input-number__increase {
  display: none !important;
}
.postponeDays >>> .el-input__inner {
  padding-right: 15px;
}
.tips {
  font-size: 12px;
  color: gray;
  margin: 0;
}
.elFormWarp {
  height: 390px;
  margin-bottom: 10px;
  overflow: auto;
}
.elFormWarp1 {
  height: 420px;
  margin-bottom: 10px;
  overflow: auto;
}
.inlineBlock {
  display: inline-block;
}
</style>
