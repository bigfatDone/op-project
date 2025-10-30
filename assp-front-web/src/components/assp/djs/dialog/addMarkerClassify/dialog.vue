<template>
  <el-dialog
    :modal="false"
    v-loading="dialogLoading"
    :close-on-click-modal="false"
    title="开放商场"
    @close="handleClose"
    class="market"
    width="650px"
    :visible.sync="dialogFormVisible"
  >
    <el-checkbox
      :indeterminate="isIndeterminate"
      v-model="checkAll"
      @change="handleCheckAllChange"
      >全部营销线</el-checkbox
    >
    <div style="margin: 15px 0;"></div>
    <el-checkbox-group v-model="checkedList" @change="handleCheckedListChange">
      <el-checkbox
        v-for="market in rootMarketClassify"
        :label="market.value"
        :key="market.id"
        >{{ market.label }}</el-checkbox
      >
    </el-checkbox-group>
    <div slot="footer" class="dialog-footer">
      <el-button @click="dialogFormVisible = false">取 消</el-button>
      <el-button type="primary" @click="onConfirmIcon()">确认</el-button>
    </div>
  </el-dialog>
</template>
<script>
import req from "@/request.js";
export default {
  components: {},
  props: ["value", "rootMarketClassify"],
  data() {
    return {
      dialogLoading: false,
      dialogFormVisible: true,
      checkAll: false,
      isIndeterminate: false,
      checkedList: []
    };
  },
  created() {
    this.checkedList = this.value;
    this.handleCheckedListChange(this.checkedList);
  },
  methods: {
    handleCheckAllChange(val) {
      const allValue = this.rootMarketClassify.reduce((prev, cur) => {
        prev.push(cur.value);
        return prev;
      }, []);
      this.checkedList = val ? allValue : [];
      this.isIndeterminate = false;
    },
    handleCheckedListChange(value) {
      let checkedCount = value.length;
      this.checkAll = checkedCount === this.rootMarketClassify.length;
      this.isIndeterminate =
        checkedCount > 0 && checkedCount < this.rootMarketClassify.length;
    },
    onConfirmIcon() {
      this.$emit("returnValue", this.checkedList);
      this.handleClose();
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    }
  }
};
</script>
<style lang="scss">
.market {
  .el-checkbox-group {
    .el-checkbox {
      margin: 0;
      margin-right: 10px;
      margin-bottom: 10px;
      width: 31%;
    }
  }
}
</style>
