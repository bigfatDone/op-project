<template>
  <div class="temp_warp">
    <div class="temp_block">
      <div class="temp_title">
        <div class="temp_title_text">项目基本设置</div>
      </div>
      <el-form ref="tempForm" :model="tempData" :inline="true" :rules="rules">
        <el-row>
          <el-col :span="12">
            <el-form-item prop="name" label="项目模版名称" label-width="150px">
              <ht-input
                v-model="tempData.name"
                class="ht"
                placeholder="请输入项目模版名称"
                autocomplete="off"
              ></ht-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              prop="belongMarketClassify"
              label="所属事业部"
              label-width="150px"
            >
              <BSClassifySelector
                ref="calssify"
                className="ht"
                v-model="tempData.belongMarketClassify"
                defaultShow="0"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item
              prop="planDays"
              label="项目周期天数"
              label-width="150px"
            >
              <el-input
                :max="9999"
                :min="1"
                class="ht"
                v-model.number="tempData.planDays"
                placeholder="请输入项目周期天数"
                ><template slot="append">天</template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item
              label="版本号"
              v-if="tempData.version"
              label-width="150px"
            >
              <ht-input
                class="ht"
                v-model="tempData.version"
                disabled
              ></ht-input>
            </ht-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item
              prop="autoGenerateInstance"
              label="是否自动创建项目"
              label-width="150px"
            >
              <ht-select
                class="ht"
                v-model="tempData.autoGenerateInstance"
                :options="[
                  { key: 'POSITIVE', value: '是' },
                  { key: 'NEGATIVE', value: '否' }
                ]"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              prop="relatedProcessType"
              label="关联点将流程"
              label-width="150px"
            >
              <ht-select
                class="ht"
                v-model="tempData.relatedProcessType"
                :options="djFlowList"
                :props="{ key: 'flowDefKey', value: 'flowDefName' }"
                @change="changeFlowDef"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <ht-form-item label="适用整改类型" label-width="150px">
              <UCSelectDic
                class="ht"
                v-model="tempData.applicableRectificationType"
                dickey="ROOT_Rectification"
                placeholder="请选择适用整改类型"
                :getChange="true"
                :multiple="true"
                @change="changeApplicableRectification"
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item label="适用店面类型" label-width="150px">
              <UCSelectDic
                class="ht"
                v-model="tempData.applicableShopType"
                dickey="ROOT_STORE_TYPE"
                placeholder="请选择适用店面类型"
                :getChange="true"
                :multiple="true"
                @change="changeApplicableShopType"
              />
            </ht-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <ht-form-item label="适用店面渠道" label-width="150px">
              <UCSelectDic
                class="ht"
                v-model="tempData.applicableShopChannel"
                dickey="ROOT_ASSP_shop_channel"
                placeholder="请选择适用店面渠道"
                :getChange="true"
                :multiple="true"
                @change="changeApplicableShopChannel"
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item label="适用设计师类别" label-width="150px">
              <HtSelectDic
                class="ht"
                v-model="tempData.applicableDesignerType"
                :dickey="speciality"
                placeholder="请选择适用设计师类别"
                :getChange="true"
                :multiple="true"
                @change="changeApplicableDesignerType"
              />
            </ht-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <ht-form-item label="适用卖场类型" label-width="150px">
              <UCSelectDic
                class="ht"
                v-model="tempData.applicableMarketType"
                dickey="ROOT_ASSP_market_type"
                placeholder="请选择适用卖场类型"
                :getChange="true"
                :multiple="true"
                @change="changeApplicableMarketType"
              />
            </ht-form-item>
          </el-col>
          <el-col :span="12">
            <ht-form-item label="适用点将面积" label-width="150px">
              <div class="ht" style="display: inline-block">
                <op-intervals-select
                  class="el-input--small"
                  v-model="tempData.applicableAreaExp"
                  :max="10000"
                />
              </div>
              （单位：m²）
            </ht-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <div class="temp_block">
      <div class="temp_title">
        <div class="temp_title_text">
          主流设置
          <el-button
            icon="el-icon-plus"
            v-if="!mainFlow || !mainFlow.length"
            type="text"
            @click="editFlowData(1)"
            >创建主流</el-button
          >
        </div>
      </div>
      <div class="temp_table_warp">
        <el-table :data="mainFlow || []" style="width: 100%" stripe>
          <el-table-column prop="name" label="主流名称" />
          <el-table-column prop="totalDuration" label="主流流总时长（天）">
            <template v-slot="{ row }">
              <span class="table_col_class">{{ row.totalDuration }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="主流描述">
            <template v-slot="{ row }">
              <span class="table_col_class">{{ row.description }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150px" align="center">
            <template v-slot="{ row, $index }">
              <el-button type="text" @click="editFlowData(3, row, $index)"
                >编辑
              </el-button>
              <el-button
                class="overDate"
                type="text"
                @click="deleDetail(row, $index, 1)"
                >删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <div class="temp_block">
      <div class="temp_title">
        <div class="temp_title_text">
          支流设置
          <el-button
            icon="el-icon-plus"
            v-if="!sideFlow || sideFlow.length < 10"
            type="text"
            @click="editFlowData(2)"
            >创建支流</el-button
          >
        </div>
      </div>
      <div class="temp_table_warp">
        <el-table :data="sideFlow" style="width: 100%" stripe>
          <el-table-column prop="name" label="支流名称" />
          <el-table-column prop="totalDuration" label="支流流总时长（天）">
            <template v-slot="{ row }">
              <span class="table_col_class">{{ row.totalDuration }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="支流描述">
            <template v-slot="{ row }">
              <span class="table_col_class">{{ row.description }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150px" align="center">
            <template v-slot="{ row, $index }">
              <el-button type="text" @click="editFlowData(4, row, $index)"
                >编辑
              </el-button>
              <el-button
                class="overDate"
                type="text"
                @click="deleDetail(row, $index)"
                >删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
    <div class="dialog-footer" style="text-align: center">
      <el-button @click="onCancel()">返回</el-button>
      <el-button @click="handleUpdate(true)" type="primary">保存草稿</el-button>
      <el-button @click="handleUpdate(false)" type="primary"
        >发布上线</el-button
      >
    </div>
    <EditNodeDialog
      ref="editNode"
      :updateData="updateFlow"
      :classify="tempData.belongMarketClassify"
    />
    <NodeDicDialog ref="nodeDic" />
  </div>
</template>
<script>
import req from "@/request.js";
import utils from "@/utils.js";
import EipDjRelatSelector from "@/components/eipControl/EipDjRelatSelector.vue";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import UCSelectDic from "@/components/dialog/UCSelectDic.vue";
import EditNodeDialog from "./EditNodeDialog.vue";
import NodeDicDialog from "./NodeDicDialog.vue";
import BSClassifySelector from "../Components/BSClassifySelector.vue";
export default {
  components: {
    EipDjRelatSelector,
    HtSelectDic,
    UCSelectDic,
    EditNodeDialog,
    NodeDicDialog,
    BSClassifySelector
  },
  data() {
    var validatePlanDays = (rule, value, callback) => {
      if (value < 1 || value > 9999) {
        callback(new Error("只能输入1~9999之间的数字"));
      } else {
        callback();
      }
    };
    return {
      isEditPage: false,
      allDjFlowList: [],
      tempData: {
        id: null,
        mid: "", //"主版本ID",
        name: "", //"东部试点-全新装修/局部整改-80天(200≤S＜400㎡)",
        planDays: null,
        belongMarketClassify: "", // "OP-OBL0",
        belongMarketClassifyName: "",
        relatedProcessType: "", // "zssjdj",
        relatedProcessName: "",
        applicableRectificationType: "", // "适用整改类型",
        applicableRectificationName: "", // "适用整改类型",
        applicableShopType: "", // "适用店面类型",
        applicableShopTypeName: "", // "适用店面类型",
        applicableShopChannel: "", // "适用店面渠道",
        applicableShopChannelName: "", // "适用店面渠道",
        applicableDesignerType: "", // "适用设计师类别",
        applicableDesignerName: "", // "适用设计师类别",
        applicableMarketType: "", // "适用卖场类型",
        applicableMarketName: "", // "适用卖场类型",
        projectDuration: null, //主流总时长
        applicableAreaExp: "", //适用点将面积表达式
        autoGenerateInstance: "POSITIVE", //是否自动创建项目 POSITIVE NEGATIVE
        draft: "POSITIVE", //是否草稿 NEGATIVE, POSITIVE
        status: "", //"项目模板状态",
        versionType: "MASTER", //版本类型 MASTER 主版本 SLAVER 从版本
        // projectFlowConfig: "项目流配置",
        draftSubmit: false, //是否草稿提交
        version: "" //版本号
      },
      //主流
      mainFlow: [],
      sideFlow: [],
      rules: {
        name: [
          { required: true, message: "请输入项目模版名称", trigger: "blur" }
        ],
        belongMarketClassify: [
          { required: true, message: "请选择所属事业部", trigger: "change" }
        ],
        autoGenerateInstance: [
          { required: true, message: "是否自动创建项目", trigger: "change" }
        ],
        // relatedProcessType: [
        //   { required: true, message: "关联点将流程", trigger: "change" }
        // ],
        planDays: [
          { required: true, message: "请输入项目周期天数", trigger: "blur" },
          { type: "number", message: "周期天数必须为数字", trigger: "blur" },
          { validator: validatePlanDays, trigger: "blur" }
        ]
      }
    };
  },
  computed: {
    speciality: function () {
      return this.tempData.belongMarketClassify + "_ZSSJDJ";
    },
    djFlowList: function () {
      var list = [];
      let belongMarketClassify =
        this.tempData.belongMarketClassify == "OP-WY0"
          ? "OP-CG0"
          : this.tempData.belongMarketClassify;
      list = this.allDjFlowList.filter(item => {
        return (
          item.businessOnlineId == belongMarketClassify &&
          ["ZSSJDJ", "ZSSJDJ2"].includes(item.djType)
        );
      });
      return list;
    }
  },
  watch: {
    "tempData.belongMarketClassify": function (newVal, oldVal) {
      if (this.isEditPage) {
        this.isEditPage = false;
        return;
      }
      if (newVal != oldVal) {
        this.$nextTick(() => {
          var classify = this.$refs.calssify.getSelectData();
          this.tempData.belongMarketClassifyName =
            classify.orgBelongMarketClassifyName;
          this.tempData.relatedProcessType = "";
          this.tempData.relatedProcessName = "";
          this.tempData.applicableDesignerType = "";
          this.tempData.applicableDesignerName = "";
        });
      }
    }
  },
  mounted() {
    this.id = this.$route.params.id || null;
    this.getDjFlow();
    if (this.id) {
      this.isEditPage = true;
      const loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      req
        .get("${ssms}/projectTemplate/" + this.id + "/get")
        .then(res => {
          if (res && res.data && res.data.data) {
            this.tempData = res.data.data;
            if (res.data.data.projectFlowConfig) {
              var projectFlowConfig = JSON.parse(
                res.data.data.projectFlowConfig
              );
              this.mainFlow = this.formatFlowConfig(
                projectFlowConfig.MAINSTREAM
              );
              this.sideFlow = this.formatFlowConfig(
                projectFlowConfig.TRIBUTARY
              );
            }
          }
        })
        .finally(() => {
          loading.close();
        });
    }
  },
  methods: {
    formatFlowConfig(configList) {
      configList.forEach(item => {
        item.nodes.forEach(obj => {
          obj.task.forEach(tar => {
            if (
              !tar.projectTaskProcessBiz ||
              !tar.projectTaskProcessBiz.length
            ) {
              tar.projectTaskProcessBiz = [
                {
                  type: tar.projectTaskProcessBizType,
                  id: tar.projectTaskProcessBizId,
                  name: tar.projectTaskProcessBizName
                }
              ];
            }
          });
        });
      });
      return configList;
    },
    editFlowData(type, data, index) {
      if (!this.tempData.belongMarketClassify) {
        this.$message.warning("请先选择所属事业部");
        return;
      }
      var mainFlowTasks =
        type == 2 || type == 4 ? this.getMainStreamTask() : null;
      if (type == 1 || type == 2) {
        var that = this;
        this.$refs.nodeDic.openPage(type, null, function (data) {
          var newData = {
            name: "",
            description: "",
            totalDuration: null,
            nodes: that.formatNodeData(data)
          };
          that.$refs.editNode.openPage(type, newData, null, mainFlowTasks);
        });
      } else this.$refs.editNode.openPage(type, data, index, mainFlowTasks);
    },
    formatNodeData(data) {
      var list = [];
      data.forEach((item, index) => {
        list.push({
          sortGroupNo: index,
          name: item.value + item.label,
          estimatedDurationDays: null,
          description: "",
          code: item.value,
          task: []
        });
      });
      return list;
    },
    updateFlow(type, data, index) {
      if (type == 1) {
        this.mainFlow.push(data);
      } else if (type == 2) {
        this.sideFlow.push(data);
      } else if (type == 3) {
        this.mainFlow.splice(index, 1, data);
      } else if (type == 4) {
        this.sideFlow.splice(index, 1, data);
      }
    },
    deleDetail(row, index, type) {
      var text = type
        ? "请确认是否需要删除主流，无主流将无法发布上线！"
        : `是否要删除支流${row.name}?`;
      this.$confirm(text, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        if (type) {
          this.mainFlow = [];
        } else {
          this.sideFlow.splice(index, 1);
        }
        this.$message({
          type: "success",
          message: "删除成功!"
        });
      });
    },
    onCancel() {
      // start 关闭 路由 tag
      let crumbsList = JSON.parse(sessionStorage.getItem("crumbsList"));
      let list = crumbsList.filter(item => {
        return item.name != "AddTemplate" && item.name != "EditTemplate";
      });
      sessionStorage.setItem("crumbsList", JSON.stringify(list));
      // end 关闭 路由 tag
      this.$router.push("/ProTemplateSet");
    },
    handleSubmit(type) {
      let attrList = [
        "name",
        "planDays",
        "belongMarketClassify",
        "belongMarketClassifyName",
        "relatedProcessType",
        "relatedProcessName",
        "autoGenerateInstance",
        "applicableRectificationType",
        "applicableRectificationName",
        "applicableShopType",
        "applicableShopTypeName",
        "applicableShopChannel",
        "applicableShopChannelName",
        "applicableDesignerType",
        "applicableDesignerName",
        "applicableMarketType",
        "applicableMarketName",
        "applicableAreaExp"
      ];
      if (this.tempData.id) {
        attrList = attrList.concat(["id", "mid", "draft", "versionType"]);
      }
      var queryData = {
        draftSubmit: type,
        projectFlowConfig: {
          MAINSTREAM: this.mainFlow,
          TRIBUTARY: this.sideFlow
        }
      };
      var that = this;
      attrList.forEach(item => {
        queryData[item] = that.tempData[item];
      });
      queryData.mainStreamDay =
        this.mainFlow && this.mainFlow[0]
          ? this.mainFlow[0].totalDuration
          : null;
      queryData.projectDuration =
        this.getProjectDuration(this.mainFlow) +
        this.getProjectDuration(this.sideFlow);
      var title = type ? "保存" : "发布";
      const loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      var url = this.tempData.id
        ? "${ssms}/projectTemplate/update"
        : "${ssms}/projectTemplate/create";
      req
        .post(url, queryData)
        .then(res => {
          if (res && res.data && res.data.status) {
            this.$message.success(title + "成功！");
            this.onCancel();
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    getProjectDuration(list) {
      if (!list || !list.length) return 0;
      var total = 0;
      list.forEach(item => {
        total += parseFloat(item.totalDuration || 0);
      });
      return total;
    },
    handleUpdate(type) {
      this.$refs.tempForm.validate(valid => {
        if (valid) {
          if (!type && this.validateNodeData()) return;
          this.handleSubmit(type);
        } else {
          return false;
        }
      });
    },
    validateNodeData() {
      if (!this.mainFlow || !this.mainFlow.length) {
        this.$message.warning("发布前请创建主流");
        return true;
      }
      if (!this.mainFlow[0].nodes || this.mainFlow[0].nodes.length < 2) {
        this.$message.warning("请在主流中创建节点");
        return true;
      }
      var errorText = this.handleValidate(this.mainFlow, "主流");
      if (this.sideFlow && this.sideFlow.length)
        errorText = errorText.concat(
          this.handleValidate(this.sideFlow, "支流")
        );
      if (errorText.length) {
        errorText.forEach((item, index) => {
          errorText[index] = "(" + (index + 1) + ") " + item;
        });
        this.$alert(errorText.join(";</br>"), "数据校验", {
          confirmButtonText: "确定",
          dangerouslyUseHTMLString: true
        });
        return true;
      }
      return false;
    },
    handleValidate(flow, text) {
      var errorText = [];
      flow.forEach(item => {
        if (item.nodes && item.nodes.length) {
          item.nodes.forEach(obj => {
            if (obj.code != "MF100") {
              if (!obj.code || !obj.name) {
                errorText.push(
                  "请在" + text + "【" + item.name + "】中完善节点信息"
                );
              } else if (!obj.task || !obj.task.length) {
                errorText.push(
                  "请在" +
                    text +
                    "【" +
                    item.name +
                    "】的节点【" +
                    obj.name +
                    "】中添加任务信息"
                );
              } else {
                obj.task.find(tar => {
                  let flag = false;
                  if (
                    !tar.name ||
                    !tar.estimatedDurationDays ||
                    !tar.taskLableCode ||
                    (text == "主流" && !tar.completedDays) ||
                    !tar.projectTaskProcessBiz ||
                    !tar.projectTaskProcessBiz.length
                  ) {
                    flag = true;
                  } else {
                    let nullItem = tar.projectTaskProcessBiz.find(
                      processBiz => {
                        return !processBiz.type || !processBiz.id;
                      }
                    );
                    if (nullItem) flag = true;
                  }
                  if (flag) {
                    errorText.push(
                      "请在" +
                        text +
                        "【" +
                        item.name +
                        "】的节点【" +
                        obj.name +
                        "】中完善任务信息"
                    );
                  }
                  return flag;
                });
              }
            }
          });
        } else {
          errorText.push("请在" + text + "【" + item.name + "】中添加节点信息");
        }
      });
      return errorText;
    },
    getDjFlow() {
      req
        .post("${portal}/assp/flowSelect/v1/listJson", {
          pageBean: { page: 1, pageSize: 500 },
          querys: [
            {
              group: "defaultQueryGroup",
              operation: "IN",
              relation: "AND",
              property: "djType",
              value: ["ZSSJDJ", "ZSSJDJ2"]
            }
          ]
        })
        .then(response => {
          this.allDjFlowList = response.data.rows;
        });
    },
    changeApplicableRectification(data) {
      this.tempData.applicableRectificationName = this.getDicName(data);
    },
    changeApplicableShopType(data) {
      this.tempData.applicableShopTypeName = this.getDicName(data);
    },
    changeApplicableShopChannel(data) {
      this.tempData.applicableShopChannelName = this.getDicName(data);
    },
    changeApplicableDesignerType(data) {
      this.tempData.applicableDesignerName = this.getDicName(data, "name");
    },
    changeApplicableMarketType(data) {
      this.tempData.applicableMarketName = this.getDicName(data);
    },
    getDicName(list, attr) {
      if (!list || !list.length) return "";
      attr = attr || "label";
      var nameList = list.map(item => {
        return item[attr];
      });
      return nameList.join(",");
    },
    changeFlowDef(value) {
      var choItem = this.djFlowList.find(item => {
        return item.flowDefKey == value;
      });
      this.tempData.relatedProcessName = choItem ? choItem.flowDefName : "";
    },
    getMainStreamTask() {
      let taskList = [
        {
          taskName: "MF100点将",
          taskCode: "MF100"
        }
      ];
      if (
        !this.mainFlow ||
        !this.mainFlow[0] ||
        !this.mainFlow[0].nodes ||
        !this.mainFlow[0].nodes.length
      ) {
        return taskList;
      }
      this.mainFlow[0].nodes.forEach(item => {
        if (item.task && item.task.length) {
          item.task.forEach(obj => {
            taskList.push({
              taskName: `${obj.name}(节点:${item.name})`,
              taskCode: `${item.code}-${obj.taskLableCode}`
            });
          });
        }
      });
      return taskList;
    }
  }
};
</script>
<style lang="scss" scoped>
.ht {
  width: 360px;
}
.overDate {
  color: #d9001b;
}
.table_col_class {
  color: #999;
}
.temp_warp {
  box-sizing: border-box;
  width: 100%;
  padding: 0 15px;
  .temp_block {
    padding-top: 15px;
    margin-bottom: 30px;
    .temp_title {
      padding-bottom: 10px;
      margin-bottom: 30px;
      border-bottom: 1px solid #dcdfe6;
      .temp_title_text {
        height: 20px;
        line-height: 20px;
        padding-left: 12px;
        border-left: 3px solid #02a7f0;
        font-size: 14px;
        .el-button {
          margin-left: 30px;
          padding: 0;
          color: #02a7f0;
          .el-icon-plus {
            font-weight: bolder !important;
          }
        }
        .el-button:active {
          opacity: 0.7;
        }
      }
    }
  }
}
.temp_table_warp {
  padding: 0 15px;
}
.dialog-footer {
  .el-button {
    width: 140px;
    margin: 10px 20px;
  }
}
</style>
