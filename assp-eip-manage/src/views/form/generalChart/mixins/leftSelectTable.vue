<template>
  <el-table
    ref="settingListTable"
    border
    :max-height="tabHeight"
    :data="selectDisplayField"
    tooltip-effect="dark"
    @row-dblclick="fillToDisplay"
  >
    <el-table-column type="selection" width="55"></el-table-column>
    <el-table-column
      prop="fieldName"
      label="列名"
      show-overflow-tooltip
    ></el-table-column>
    <el-table-column
      prop="fieldDesc"
      label="注释"
      show-overflow-tooltip
    ></el-table-column>
    <el-table-column
      prop="columnType"
      label="类型"
      width="80"
    ></el-table-column>
  </el-table>
</template>

<script>
export default {
  name: "leftSelectTable",
  props: ["tabHeight", "fillToDisplay", "selectDisplayField"],
  methods: {
    getLeftSelection() {
      return this.$refs.settingListTable.store.states.selection;
    }
  }
};
</script>
<style scoped></style>
