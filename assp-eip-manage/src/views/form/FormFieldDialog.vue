<template>
  <el-dialog
    class="form-field__dialog"
    fullscreen
    height="100%"
    destroy-on-close
    title="表单-建模字段对照表"
    :visible.sync="fieldDialogVisible"
    :close-on-click-modal="false"
  >
    <div style="margin: 5px 0 10px;width: 300px">
      <el-input
        placeholder="请输入字段标题/字段英文检索"
        v-model="searchText"
        class="input-with-select"
      >
        <el-button
          slot="append"
          icon="el-icon-search"
          @click="search"
        ></el-button>
      </el-input>
    </div>
    <div style="height: 100%">
      <el-table
        v-loading="loading"
        :data="data"
        style="width: 100%;"
        :stripe="true"
        :border="true"
        height="100%"
        :header-row-style="{ background: '#eee' }"
      >
        <el-table-column type="index" width="50" align="center">
        </el-table-column>
        <el-table-column
          prop="DESC_"
          label="字段标题"
          width="120"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="DEFAULT_VALUE_"
          label="字段默认值"
          width="120"
          align="center"
        ></el-table-column>
        <el-table-column prop="ALIAS_" label="建模别名" align="center">
        </el-table-column>
        <el-table-column prop="NAME_" label="字段英文" align="center">
        </el-table-column>
        <el-table-column
          prop="ATTR_LENGTH_"
          width="80"
          label="字段长度"
          align="center"
        >
        </el-table-column>
        <el-table-column
          prop="DATA_TYPE_"
          label="字段数据库类型"
          align="center"
        >
        </el-table-column>
        <el-table-column prop="FORMAT_" label="字段格式" align="center">
        </el-table-column>
        <el-table-column prop="TABLE_NAME_" label="数据库表名" align="center">
        </el-table-column>
        <el-table-column prop="KEY_" label="表单别名" align="center">
        </el-table-column>
        <el-table-column prop="DESCRIPTION_" label="建模描述" align="center">
        </el-table-column>
      </el-table>
    </div>
  </el-dialog>
</template>
<script>
import { mapState } from "vuex";
export default {
  name: "FormFieldDialog",
  data() {
    return {
      oriData: [],
      data: [],
      fieldDialogVisible: false,
      loading: false,
      searchText: ""
    };
  },
  methods: {
    // 深拷贝
    deepClone(obj) {
      var objClone = Array.isArray(obj) ? [] : {};
      if (obj && typeof obj === "object") {
        for (let key in obj) {
          if (Object.prototype.hasOwnProperty.call(obj, key)) {
            if (obj[key] && typeof obj[key] === "object") {
              objClone[key] = this.deepClone(obj[key]);
            } else {
              objClone[key] = obj[key];
            }
          }
        }
      }
      return objClone;
    },
    openDialog(row) {
      this.fieldDialogVisible = true;
      this.loading = true;
      this.$http
        .post("${form}/form/form/v1/queryBoFormRelData", {
          key: row.formKey,
          name: row.name,
          moblie: ""
        })
        .then(response => {
          this.loading = false;
          if (response.status == 200 && response.data && response.data.length) {
            this.data = response.data;
            this.oriData = this.deepClone(response.data);
          } else {
            this.data = [];
            this.oriData = [];
            this.$message.warning("查询字段对照接口失败");
          }
        });
    },
    search() {
      if (!this.oriData.length) return;
      if (!this.searchText) {
        this.data = this.deepClone(this.oriData);
      } else {
        let that = this;
        this.data = this.oriData.filter(obj => {
          return (
            obj.DESC_.indexOf(that.searchText) != -1 ||
            obj.NAME_.indexOf(that.searchText) != -1
          );
        });
      }
    }
  }
};
</script>
<style lang="scss" scoped>
.form-field__dialog ::v-deep > .el-dialog > .el-dialog__body {
  padding: 0 20px;
  height: calc(100% - 120px);
}
</style>
