<template>
  <ht-role-selector
    v-model="value"
    :validate="validate"
    select-label="name"
    :placeholder="placeholder"
    :permission="permission"
    :single="single"
    :config="config"
    :data="data"
    :table-columns="tableColumns"
    :pagination="pagination"
    :append-to-body="appendToBody"
    @load="handleLoad"
    @valueChange="valueChange"
    quick-search-props="name,code"
  />
</template>
<script>
import utils from "hotent-ui/src/utils.js";

export default {
  name: "eip-role-selector",
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      data: [],
      tableColumns: [
        { prop: "name", label: "名称", width: "300" },
        { prop: "code", label: "编码" }
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true
      }
    };
  },
  methods: {
    handleLoad(queryFilter, cb) {
      let searchStr = "";
      if (queryFilter.querys.length > 0) {
        searchStr = queryFilter.querys[0].value;
      }
      let conQry = {
        rolePlatformType: "ASSP",
        searchStr: searchStr,
        pageNo: queryFilter.pageBean.page,
        pageSize: queryFilter.pageBean.pageSize
      };
      let _this = this;
      this.$http
        .post("${ucenterapi}/internal/role/getRolePageListByConToPost", conQry)
        .then(
          response => {
            _this.data = response.data.data.records;
            _this.pagination.page = response.data.data.current;
            _this.pagination.pageSize = response.data.data.size;
            _this.pagination.total = response.data.data.total;
            cb();
          },
          error => {
            cb();
          }
        );
    },
    valueChange(value) {
      this.$emit("input", value);
    }
  }
};
</script>
