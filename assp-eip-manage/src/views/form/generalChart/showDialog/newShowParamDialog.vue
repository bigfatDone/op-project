<template>
  <el-dialog
    width="1040px"
    top="8vh"
    title="设置显示表头"
    :visible="dialogVisible"
    :before-close="handleClose"
    :close-on-click-modal="false"
    append-to-body
  >
    <el-form
      ref="addForm"
      :style="'width:1200px;height: 500px'"
      :model="tableList"
      data-vv-scope="editSearchDate"
    >
      <ht-form-item label="表头名称" label-width="140px">
        <ht-input
          v-model="tableList.title"
          class="ht"
          placeholder="请输入表头名称"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="显示条件" label-width="140px">
        <ht-input
          v-model="tableList.showCondition"
          class="ht"
          placeholder="请输入显示条件"
        ></ht-input>
      </ht-form-item>
      <ht-form-item label="显示前置脚本" label-width="140px">
        <custom-script
          ref="mycode"
          v-model="tableList.script"
          id="showParamScript"
          className="dialog_code_class"
        ></custom-script>
      </ht-form-item>
    </el-form>
    <div
      slot="footer"
      class="dialog-footer"
      style="margin-right: 30px; text-align: right"
    >
      <ht-save-button
        scope-name="editSearchDate"
        @before-save-data="handleUpdate"
        >保 存</ht-save-button
      >
      <el-button @click="handleClose">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import utils from "@/utils.js";
const CustomScript = () => import("@/components/common/CustomScript");
export default {
  components: { CustomScript },
  data() {
    return {
      dialogVisible: false,
      tableList: {},
      updateData: null
    };
  },
  methods: {
    openDialog(data, updateData) {
      this.updateData = updateData;
      this.tableList = data
        ? data
        : {
            title: "",
            showCondition: "",
            script: "",
            fields: []
          };
      this.dialogVisible = true;
    },
    handleUpdate() {
      this.updateData && this.updateData(this.tableList);
      this.dialogVisible = false;
    },
    handleClose() {
      this.dialogVisible = false;
    }
  }
};
</script>

<style lang="scss" scoped>
.ht {
  width: 620px;
}
.dialog_code_class >>> .CodeMirror {
  font-family: monospace;
  height: 400px !important;
  width: 820px !important;
  line-height: 16px;
}
</style>
