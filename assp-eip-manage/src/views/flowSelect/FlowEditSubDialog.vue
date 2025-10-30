<template>
  <el-dialog
    :title="title"
    :visible.sync="visible"
    width="500px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    append-to-body
  >
    <el-form :model="form" ref="form" label-width="110px">
      <el-form-item label="触发节点:" prop="triggerNodeCode">
        <ht-select
          v-model="form.triggerNodeCode"
          :options="nodeList"
          placeholder="请选择触发节点"
        />
      </el-form-item>
      <el-form-item label="触发节点ID:"
        >{{ form.triggerNodeCode }}
      </el-form-item>
      <el-form-item label="流程名称:" prop="flowName">
        <el-input
          v-model="form.flowName"
          readonly
          placeholder="请选择流程名称"
          @focus="seleFlow()"
        />
      </el-form-item>
      <el-form-item label="流程key:">
        {{ form.flowCode }}
      </el-form-item>
      <el-form-item label="是否自动触发:">
        <el-radio v-model="form.automatic" :label="1">是</el-radio>
        <el-radio v-model="form.automatic" :label="0">否</el-radio>
      </el-form-item>
      <el-form-item label="是否影响原流程:">
        <el-radio v-model="form.concurrency" :label="1">是</el-radio>
        <el-radio v-model="form.concurrency" :label="0">否</el-radio>
      </el-form-item>
    </el-form>
    <FlowPumaList
      ref="flowList"
      v-model="pumaFlow"
      @onConfirm="handleSeleFlow"
      appendToBody
    />
    <div slot="footer" class="dialog-footer">
      <el-button @click="updateData" type="primary">{{
        $t("eip.common.save")
      }}</el-button>
    </div>
  </el-dialog>
</template>
<script>
import FlowPumaList from "./FlowPumaList.vue";
import req from "@/request.js";
export default {
  name: "FlowEditSubDialog",
  components: {
    FlowPumaList
  },
  data() {
    return {
      title: "编辑绑定辅助流程",
      visible: false,
      form: {
        id: "",
        flowSelectId: "",
        triggerNode: "",
        triggerNodeCode: "",
        flowCode: "",
        flowName: "",
        automatic: 0,
        concurrency: 0
      },
      nodeList: [
        { value: "商场发起点将", key: "initiate" },
        { value: "点将师接单", key: "receive" },
        { value: "点将师确认结算", key: "settle" },
        { value: "商场满意度评价", key: "evaluate" }
      ],
      pumaFlow: []
    };
  },
  methods: {
    seleFlow() {
      this.$refs.flowList.showDialog();
    },
    handleSeleFlow(data) {
      if (data && data[0]) {
        this.form.flowCode = data[0].modelKey;
        this.form.flowName = data[0].name;
      }
    },
    openPage(id, data) {
      console.log(id, data);
      if (data) {
        this.form = data;
        this.title = "编辑绑定辅助流程";
        this.pumaFlow = [{ name: data.flowName, modelKey: data.flowCode }];
      } else {
        this.form = {
          flowSelectId: id,
          triggerNode: "",
          triggerNodeCode: "",
          flowCode: "",
          flowName: "",
          automatic: 0,
          concurrency: 0,
          seqNo: 1
        };
        this.pumaFlow = [];
        this.title = "新增绑定辅助流程";
      }
      this.visible = true;
    },
    updateData() {
      if (!this.form.flowCode || !this.form.triggerNodeCode) {
        this.$message({
          message: "请选择流程和触发节点",
          type: "warning"
        });
        return;
      }
      this.nodeList.find(item => {
        if (item.key == this.form.triggerNodeCode) {
          this.form.triggerNode = item.value;
          return true;
        }
      });
      req.post("${portal}/assp/djRelateFlow/v1/save", this.form).then(res => {
        console.log(res);
        if (res.data && res.data.success) {
          this.$message({
            message: "保存成功",
            type: "success"
          });
          this.visible = false;
          this.$emit("refresh");
        } else {
          this.$message({
            message: res.data.message || "保存失败!",
            type: "warning"
          });
        }
      });
    }
  }
};
</script>
