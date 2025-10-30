export default {
  data() {
    return {
      tableData: [],
      params: {
        pageNo: 1,
        pageSize: 50,
      },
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
  },
};
