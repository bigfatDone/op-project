<template>
  <el-dialog
    title="批量同步流程"
    width="800px"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    :append-to-body="true"
    top="8vh"
  >
    <el-form label-width="100px">
      <el-row>
        <el-col :span="12">
          <el-form-item label="流程名称:">
            <el-input v-model="flowData.name" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="流程key:">
            <el-input v-model="flowData.defKey" readonly />
          </el-form-item>
        </el-col>
      </el-row>
      <div style="padding-left: 40px;color: red;margin-bottom: 25px;">
        提示:流程同步后会升级一个版本，请谨慎操作。
      </div>
      <el-form-item label="被同步流程:">
        <el-button style="margin-right: 10px;" type="primary" @click="handleAdd"
          >选择表单</el-button
        >
        <el-tag
          v-for="(item, index) in flowList"
          :key="index"
          closable
          @close="handledele(index)"
        >
          {{ `${item.name}(${item.defKey})` }}
        </el-tag>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button
        type="primary"
        @click="handleSave"
        v-loading.fullscreen.lock="loading"
        >确 定</el-button
      >
      <el-button @click="dialogVisible = false">取 消</el-button>
    </div>
    <EipFlowDialog
      ref="eipFlowDialog"
      @onConfirm="dialogOnConfirm"
      append-to-body
    />
  </el-dialog>
</template>
<script>
import req from "@/request.js";
import utils from "@/utils.js";
const EipFlowDialog = () => import("@/components/dialog/EipFlowDialog.vue");
export default {
  name: "PublicFLowDialog",
  components: { EipFlowDialog },
  data() {
    return {
      dialogVisible: false,
      loading: false,
      flowData: {},
      flowList: []
    };
  },
  methods: {
    openDialog(data) {
      console.log(data);
      this.flowData = data;
      this.flowList = [];
      this.dialogVisible = true;
    },
    handleSave() {
      if (!this.flowList.length) {
        return this.$message.warning("请选择被同步流程");
      }
      this.loading = true;
      const model = req.getContext().bpmModel;
      req
        .post(model + "/flow/node/v1/overrideDefNode", {
          newVersion: true,
          mainId: this.flowData.defId,
          overrideIds: this.flowList.map(item => item.defId)
        })
        .then(res => {
          console.log(res);
          this.loading = false;
          if (res && res.data && res.data.success) {
            this.$message.success("操作成功");
            this.dialogVisible = false;
          } else {
            this.$message.error("操作失败");
          }
        })
        .catch(err => {
          this.loading = false;
        });
    },
    handleAdd() {
      this.$refs.eipFlowDialog.showDialog();
    },
    handledele(index) {
      this.flowList.splice(index, 1);
    },
    dialogOnConfirm(data) {
      console.log(data);
      data.forEach(item => {
        if (!this.flowList.some(i => i.defKey === item.defKey)) {
          this.flowList.push(item);
        }
      });
    }
  }
};
</script>
<style lang="scss" scoped>
::v-deep .el-tag {
  margin-right: 10px;
}
</style>
