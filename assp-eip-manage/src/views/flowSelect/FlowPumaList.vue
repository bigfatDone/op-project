<template>
  <ht-dialog
    :single="single"
    :data="data"
    :table-columns="tableColumns"
    :pagination="pagination"
    search-placeholder="流程名称"
    dialog-title="选择puma流程"
    quick-search-props="keyword"
    :append-to-body="appendToBody"
    :destroy-on-close="destroyOnClose"
    @load="handleLoad"
    @onConfirm="onConfirm"
    ref="htDialog"
  />
</template>
<script>
import req from "@/request.js";

export default {
  props: {
    value: Array,
    name: String,
    single: {
      type: Boolean,
      default: true
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    destroyOnClose: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      data: [],
      tableColumns: [
        { prop: "name", label: "流程名称" },
        { prop: "modelKey", label: "流程key" }
      ],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      }
    };
  },
  methods: {
    showDialog() {
      this.$refs.htDialog.showDialog();
    },
    handleLoad(param, cb) {
      console.log(param);
      req
        .post(
          window.apiageway + "/workflow/model/master/pageFindByCriteria",
          this.formatParam(param)
        )
        .then(res => {
          if (res.data && res.data.data) {
            let data = res.data.data;
            this.data = data.records;
            this.pagination.page = data.current;
            this.pagination.pageSize = data.size;
            this.pagination.total = data.total;
          }
          cb();
        })
        .catch(err => {
          cb();
        });
    },
    formatParam(param) {
      let keyword = "";
      if (param && param.querys) {
        param.querys.find(item => {
          if (item.property == "keyword") {
            keyword = item.value;
            return true;
          }
          return false;
        });
      }
      return {
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        orderDescs: [{ col: "last_update_dt", desc: true }],
        keyword: keyword
        // tenantId: "WFMS"
      };
    },
    onConfirm(selection) {
      this.$emit("onConfirm", selection, this.name);
      this.$emit("input", selection);
    }
  }
};
</script>
