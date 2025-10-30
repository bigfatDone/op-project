<template>
  <el-dialog
    width="520px"
    top="8vh"
    title="设置单行文本框"
    :visible="dialogVisible"
    :before-close="handleClose"
    :close-on-click-modal="false"
    append-to-body
  >
    <el-form
      ref="addForm"
      :style="'width:520px;height: 300px'"
      :model="tableList"
      :inline="true"
      data-vv-scope="editOnetextDate"
    >
      <ht-form-item label="字段名称" label-width="140px">
        <div class="ht">{{ fieldName }}</div>
      </ht-form-item>
      <ht-form-item label="字段描述" label-width="140px">
        <div class="ht">{{ fieldDesc }}</div>
      </ht-form-item>
      <ht-form-item label="文本框绑定字段" label-width="140px">
        <ht-select
          class="ht"
          multiple
          v-model="tableList.textBind"
          :options="textBindOptions"
          validate="required"
        />
      </ht-form-item>
    </el-form>
    <div
      slot="footer"
      class="dialog-footer"
      style="margin-right: 30px; text-align: right"
    >
      <ht-save-button
        scope-name="editOnetextDate"
        @before-save-data="handleUpdate"
        >保 存</ht-save-button
      >
      <el-button @click="handleClose">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import utils from "@/utils.js";
export default {
  props: {
    updateData: Function
  },
  data() {
    return {
      dialogVisible: false,
      textBindOptions: [],
      tableList: {},
      fieldName: "",
      fieldDesc: ""
    };
  },
  methods: {
    openDialog(data, row) {
      this.fieldName = row.fieldName;
      this.fieldDesc = row.fieldDesc;
      this.tableList = row.setting
        ? utils.deepClone(row.setting)
        : {
            textBind: ""
          };
      let textBindOptions = [];
      data.forEach(item => {
        if (
          item.ct == "bindAttr" &&
          item.fieldName &&
          item.fieldName != row.fieldName
        ) {
          textBindOptions.push({
            key: item.fieldName,
            value: item.fieldDesc
              ? item.fieldName + "(" + item.fieldDesc + ")"
              : item.fieldName
          });
        }
      });
      this.textBindOptions = textBindOptions;
      this.dialogVisible = true;
    },
    handleUpdate() {
      this.updateData(utils.deepClone(this.tableList));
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
  width: 320px;
}
</style>
