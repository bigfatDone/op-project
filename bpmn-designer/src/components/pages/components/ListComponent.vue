<template>
  <el-container class="h-full overflow-hidden" style="height: 100%;">
    <op-aside-tree
      @node-click="handleNodeClick"
      @delete="$refs.listWrap.load()"
      :default-expanded-keys="[0]"
      :supportEdit="supportEdit"
      @check="check"
    />
    <list-wrap :searchFields="searchFields"
               ref="listWrap"
               :table-data="tableData"
               :show-reset="showReset"
               @load="loadData"
               :pageSizes="pageSizes">
      <template #tools>
        <slot name="tools"></slot>
      </template>
      <slot></slot>
    </list-wrap>
  </el-container>
</template>

<script>
export default {
  name: 'list-component',
  props: {
    load: {
      type: Function,
      default: () => {},
    },
    supportEdit: {
      type: Boolean,
      default: false,
    },
    searchFields: {
      type: Array,
      default: () => [],
    },
    showReset: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      tableData: [],
      params: {
        pageNo: 1,
        pageSize: 20,
      },
      pageSizes: [20, 50, 100],
    };
  },
  methods: {
    // 左侧分类选中监听
    handleNodeClick(node) {
      this.params = {};
      if (node.appCode) this.params.tenantId = node.appCode;
      if (node.code) this.params.category = node.code;
      this.$refs.listWrap.load();
    },
    check(data, checkObj) {
      this.selectTypeIds = checkObj.checkedKeys.join(',');
      this.$refs.listWrap.load();
    },
    async loadData(param) {
      param = Object.assign(this.params, param);
      const resp = await this.load(param);
      if (!resp) return;
      this.tableData = resp.records;
      this.$refs.listWrap.pageInfo.total = resp.total;
    },
    reload() {
      this.$refs.listWrap.load();
    },
  },
};
</script>

<style lang="scss">
.flow_conf {
  .el-dialog__header,
  .el-dialog__body {
    //padding: 0 !important;
  }
  .el-dialog__body {
    height: 100% !important;
  }
}
</style>

<style lang="scss" scoped>
//@import '../style';
.form-item {
  display: flex;
  align-items: center;
  justify-content: space-around;
  span {
    color: #999999;
    width: 20%;
    text-align: left;
    margin-right: 10px;
  }
  .user-input {
    width: 80%;
  }
}
</style>
