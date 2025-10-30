<template>
  <el-dialog
    :title="form.id ? '编辑建店关系' : '添加建店关系'"
    :visible.sync="dialogVisible"
    append-to-body
    :before-close="onCancel"
    :close-on-click-modal="false"
    destroy-on-close
    top="3vh"
    width="1000px"
    :loading="loading"
  >
    <el-form ref="form" :model="form" label-width="180px" :rules="rules">
      <el-row>
        <el-col :span="14" v-if="!form.id"
          ><el-form-item label="事业部:" prop="belongMarketClassify">
            <ht-select
              class="ht"
              v-model="form.belongMarketClassify"
              :options="marketClassify"
              :props="{ key: 'businessLineId', value: 'businessLine' }"
              filterable
              placeholder="选择事业部"
              @change="changeClassify()"
            /> </el-form-item
        ></el-col>
        <el-col :span="14" v-else
          ><el-form-item label="事业部:">
            {{ form.belongMarketClassifyName }}
          </el-form-item></el-col
        >
        <el-col :span="10"
          ><el-form-item label="事业部编码:">
            {{ form.belongMarketClassify }}
          </el-form-item></el-col
        >
      </el-row>
      <el-row>
        <el-col :span="14"
          ><el-form-item label="主流任务应用:" prop="mainTaskKey">
            <el-select
              class="ht"
              v-model="form.mainTaskKey"
              filterable
              placeholder="请选择主流任务应用"
              @change="
                changeFlowList(
                  'mainTaskKey',
                  'mainTaskName',
                  'mainTaskFormKey',
                  'mainTaskId'
                )
              "
            >
              <el-option
                v-for="item in flowList"
                :key="item.id"
                :label="item.appName"
                :value="item.appKey"
              >
              </el-option>
            </el-select> </el-form-item
        ></el-col>
        <el-col :span="10"
          ><el-form-item label="主流任务应用KEY:" prop="">
            {{ form.mainTaskKey }}
          </el-form-item></el-col
        >
      </el-row>
      <el-row>
        <el-col :span="14"
          ><el-form-item label="主流项目详情应用:" prop="mainDetailKey">
            <el-select
              class="ht"
              v-model="form.mainDetailKey"
              filterable
              placeholder="请选择主流项目详情应用"
              @change="
                changeFlowList(
                  'mainDetailKey',
                  'mainDetailName',
                  'mainDetailFormKey',
                  'mainDetailId'
                )
              "
            >
              <el-option
                v-for="item in flowList"
                :key="item.id"
                :label="item.appName"
                :value="item.appKey"
              >
              </el-option>
            </el-select> </el-form-item
        ></el-col>
        <el-col :span="10"
          ><el-form-item label="主流项目详情应用KEY:" prop="">
            {{ form.mainDetailKey }}
          </el-form-item></el-col
        >
      </el-row>
      <el-row>
        <el-col :span="14"
          ><el-form-item label="支流任务应用:" prop="sideTaskKey">
            <el-select
              class="ht"
              v-model="form.sideTaskKey"
              filterable
              placeholder="请选择支流任务应用"
              @change="
                changeFlowList(
                  'sideTaskKey',
                  'sideTaskName',
                  'sideTaskFormKey',
                  'sideTaskId'
                )
              "
            >
              <el-option
                v-for="item in flowList"
                :key="item.id"
                :label="item.appName"
                :value="item.appKey"
              >
              </el-option>
            </el-select> </el-form-item
        ></el-col>
        <el-col :span="10"
          ><el-form-item label="支流任务应用KEY:" prop="">
            {{ form.sideTaskKey }}
          </el-form-item></el-col
        >
      </el-row>
      <el-row>
        <el-col :span="14"
          ><el-form-item label="支流项目详情应用:" prop="sideDetailKey">
            <el-select
              class="ht"
              v-model="form.sideDetailKey"
              filterable
              placeholder="请选择支流项目详情应用"
              @change="
                changeFlowList(
                  'sideDetailKey',
                  'sideDetailName',
                  'sideDetailFormKey',
                  'sideDetailId'
                )
              "
            >
              <el-option
                v-for="item in flowList"
                :key="item.id"
                :label="item.appName"
                :value="item.appKey"
              >
              </el-option>
            </el-select> </el-form-item
        ></el-col>
        <el-col :span="10"
          ><el-form-item label="支流项目详情应用KEY:">
            {{ form.sideDetailKey }}
          </el-form-item></el-col
        >
      </el-row>
      <el-row>
        <el-col :span="14">
          <el-form-item label="关联点将流程:" prop="flowDefKey">
            <el-select
              class="ht"
              v-model="form.flowDefKey"
              filterable
              placeholder="请选择关联点将流程"
            >
              <el-option
                v-for="item in djFlowList"
                :key="item.flowDefKey"
                :label="item.flowDefName"
                :value="item.flowDefKey"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="10"
          ><el-form-item label="关联点将流程KEY:">
            {{ form.flowDefKey }}
          </el-form-item></el-col
        >
      </el-row>
      <el-row>
        <el-col :span="14">
          <el-form-item label="选择同步节点" prop="flowTaskNode">
            <el-select
              class="ht"
              v-model="form.flowTaskNode"
              filterable
              placeholder="请选择同步节点"
              multiple
            >
              <el-option
                v-for="item in taskNodeList"
                :key="item.key"
                :label="item.value"
                :value="item.key"
              >
              </el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="10"
          ><el-form-item label="同步节点node:">
            {{ form.flowTaskNode && form.flowTaskNode.join(",") }}
          </el-form-item></el-col
        >
      </el-row>
      <el-row>
        <el-col :span="24">
          <el-form-item label="扩展字段:">
            <el-input
              :rows="16"
              type="textarea"
              v-model="form.expandJson"
              placeholder="请输入"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button type="primary" @click="onSubmit">{{
        this.form.id ? "保存编辑" : "立即创建"
      }}</el-button>
      <el-button @click="onCancel">取消</el-button>
    </span>
  </el-dialog>
</template>
<script>
import req from "@/request.js";
export default {
  props: { marketClassify: Array, refresh: Function },
  components: {},
  data() {
    return {
      dialogVisible: false,
      flowList: [],
      taskNodeList: [],
      allDjFlowList: [],
      form: {
        id: "",
        belongMarketClassify: "",
        belongMarketClassifyName: "",
        mainTaskKey: "",
        mainTaskFormKey: "",
        mainTaskId: "",
        mainTaskName: "",
        mainDetailKey: "",
        mainDetailFormKey: "",
        mainDetailId: "",
        mainDetailName: "",
        sideTaskKey: "",
        sideTaskFormKey: "",
        sideDetailId: "",
        sideTaskName: "",
        sideDetailKey: "",
        sideDetailFormKey: "",
        sideTaskId: "",
        sideDetailName: "",
        flowDefKey: "",
        flowDefName: "",
        flowTaskNode: "",
        expandJson: "",
        firstChange: false
      },
      rules: {
        belongMarketClassify: [
          { required: true, message: "请选择事业部", trigger: "change" }
        ],
        mainTaskKey: [
          { required: true, message: "请选择主流任务应用", trigger: "change" }
        ],
        mainDetailKey: [
          {
            required: true,
            message: "请选择主流项目详情应用",
            trigger: "change"
          }
        ]
        // sideTaskKey: [
        //   { required: true, message: "请选择支流任务应用", trigger: "change" }
        // ],
        // sideDetailKey: [
        //   {
        //     required: true,
        //     message: "请选择支流项目详情应用",
        //     trigger: "change"
        //   }
        // ],
        // flowDefKey: [
        //   {
        //     required: true,
        //     message: "请选择关联点将流程",
        //     trigger: "change"
        //   }
        // ],
        // flowTaskNode: [
        //   {
        //     required: true,
        //     message: "请选择同步节点",
        //     trigger: "change"
        //   }
        // ]
      },
      loading: false
    };
  },
  computed: {
    djFlowList: function() {
      let belongMarketClassify = this.form.belongMarketClassify;
      if (!belongMarketClassify) return [];
      var list = [];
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
    "form.flowDefKey": {
      handler: function(val) {
        this.getTaskNodeList(val);
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    openDialog(data) {
      this.getflowList();
      this.getDjFlow();
      this.firstChange = false;
      if (data) {
        for (var key in this.form) {
          if (key == "flowTaskNode" && data[key]) {
            this.form[key] = data[key].split(",");
          } else {
            this.form[key] = data[key];
          }
        }
      }
      this.dialogVisible = true;
    },
    getflowList() {
      if (this.flowList.length) return;
      let param = {
        pageBean: { page: 1, pageSize: 500 },
        querys: [
          {
            group: "defaultQueryGroup",
            operation: "EQUAL",
            relation: "AND",
            property: "isMain",
            value: "Y"
          }
        ]
      };
      req
        .post("${portal}/assp/commonFormAppRel/v1/listJson", param)
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.flowList = res.data.rows;
          }
        });
    },
    changeClassify() {
      var value = this.form.belongMarketClassify;
      this.marketClassify.find(item => {
        if (item.businessLineId == value) {
          this.form.belongMarketClassifyName = item.businessLine;
          if (this.form.flowDefKey) this.form.flowDefKey = "";
          return true;
        }
        return false;
      });
    },
    changeFlowList(attr, attrName, attrName1, attrName2) {
      var value = this.form[attr];
      this.flowList.find(item => {
        if (item.appKey == value) {
          this.form[attrName] = item.appName;
          this.form[attrName1] = item.formKey;
          this.form[attrName2] = item.id;
          return true;
        }
        return false;
      });
    },
    getDjFlow() {
      if (this.allDjFlowList && this.allDjFlowList.length) return;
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
    getTaskNodeList(flowKey) {
      if (flowKey) {
        req
          .get(
            "${portal}/flow/node/v1/getNodeByDefKey?defKey=" +
              flowKey +
              "&topDefKey="
          )
          .then(response => {
            var list = response && response.data && response.data.nodes;
            var taskNodeList = [];
            if (list && list.length) {
              taskNodeList = list.map(obj => {
                return { key: obj.nodeId, value: obj.nodName };
              });
            }
            this.setTaskNodeList(taskNodeList);
          });
      } else {
        this.setTaskNodeList([]);
      }
    },
    setTaskNodeList(taskNodeList) {
      this.taskNodeList = taskNodeList;
      this.taskNodeList.push({ key: "EndEvent1", value: "结束" });
      if (this.form.flowTaskNode && this.firstChange)
        this.form.flowTaskNode = "";
      this.firstChange = true;
    },
    onSubmit() {
      var that = this;
      this.$refs.form.validate(valid => {
        if (valid) {
          that.handleSubmit();
        }
      });
    },
    handleSubmit() {
      this.loading = true;
      const url = this.form.id
        ? "${ssms}/projectTemplateApp/update"
        : "${ssms}/projectTemplateApp/create";
      const ajaxParams = Object.assign({}, this.form);
      ajaxParams.flowTaskNode = ajaxParams.flowTaskNode.join(",");
      req.post(url, ajaxParams).then(res => {
        if (res && res.data) {
          if (res.data.status) {
            this.$message.success(res.data.message);
            this.refresh();
            this.onCancel();
          } else {
            this.$message.warning(res.data.message);
          }
        } else {
          this.$message.warning("操作失败，请重新尝试");
        }
      });
    },
    onCancel() {
      this.dialogVisible = false;
      for (var key in this.form) {
        this.form[key] = "";
      }
    }
  }
};
</script>
<style scoped>
.ht {
  width: 360px;
}
</style>
